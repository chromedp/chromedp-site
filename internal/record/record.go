// Package record records a tutorial program while it drives Chrome.
//
// cmd/record builds a tutorial with a main.go of its own in place of the
// main.go of the tutorial. That main.go calls [Main] with the handler of the
// local page and the func run of the tutorial. [Main] starts the page and the
// browser, runs the func, and writes the recording: the frames of the
// screencast of the page, the protocol messages, and the line of run.go that
// sent each command. See docs/RECORDING.md.
package record

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/chromedp/cdproto/browser"
	"github.com/chromedp/cdproto/cdp"
	"github.com/chromedp/cdproto/page"
	"github.com/chromedp/cdproto/target"
	"github.com/chromedp/chromedp"
)

// Limits of a recording. cmd/record and the player read the same files, so
// a recording over a limit is an error and not a warning.
const (
	// maxFrameBytes is the most bytes that the frames of a recording can have.
	maxFrameBytes = 4 << 20
	// maxTextLen is the most bytes of a message that the timeline keeps.
	maxTextLen = 300
	// stepPause is the pause before the first command of a line of run.go,
	// so that the screencast shows the page before each step.
	stepPause = 600 * time.Millisecond
	// inputPause is the pause before each command of the Input domain, so
	// that typing shows one key at a time.
	inputPause = 40 * time.Millisecond
	// endPause is the time after run returns, for the last frames.
	endPause = 800 * time.Millisecond
)

// Timeline is the file timeline.json of a recording. The player of the site
// reads it. Each time is in milliseconds from the start of run.
type Timeline struct {
	Title    string    `json:"title"`
	File     string    `json:"file"`
	Source   string    `json:"source"`
	Width    int       `json:"width"`
	Height   int       `json:"height"`
	Duration int64     `json:"duration"`
	Browser  string    `json:"browser"`
	Pages    []Page    `json:"pages"`
	Frames   []Frame   `json:"frames"`
	Steps    []Step    `json:"steps"`
	Messages []Message `json:"messages"`
	Output   string    `json:"output"`
}

// Page is the title and the address of the tab from the time T, as Chrome
// reports them in the event Target.targetInfoChanged. The player shows them
// in the bar of its browser window.
type Page struct {
	T     int64  `json:"t"`
	URL   string `json:"url"`
	Title string `json:"title"`
}

// Frame is one image of the screencast, in the folder frames/.
type Frame struct {
	T    int64  `json:"t"`
	File string `json:"file"`
}

// Step is a line of run.go that sent a command. A step lasts until the next
// one starts.
type Step struct {
	T    int64  `json:"t"`
	Line int    `json:"line"`
	Code string `json:"code"`
}

// Message is a protocol message. Dir is "send" for a command, and "recv" for
// a reply or an event.
type Message struct {
	T      int64  `json:"t"`
	Dir    string `json:"dir"`
	Method string `json:"method"`
	ID     int64  `json:"id,omitempty"`
	Line   int    `json:"line"`
	Text   string `json:"text"`
}

// Main records run, which drives a page that handler serves. It reads its
// settings from the command line, which cmd/record sets, and exits with an
// error when the recording fails.
func Main(handler http.Handler, run func(context.Context, io.Writer, string) error) {
	out := flag.String("out", "", "folder of the recording")
	title := flag.String("title", "", "title of the recording")
	source := flag.String("source", "", "path of run.go, relative to the repository")
	width := flag.Int("width", 960, "width of the page in pixels")
	height := flag.Int("height", 600, "height of the page in pixels")
	fps := flag.Float64("fps", 8, "most frames for each second")
	flag.Parse()
	if *out == "" || *source == "" {
		log.Fatal("record: -out and -source are required")
	}
	r, err := newRecorder(*source, *width, *height, *fps)
	if err != nil {
		log.Fatal(err)
	}
	r.tl.Title = *title
	if err := r.record(handler, run); err != nil {
		log.Fatal(err)
	}
	if err := r.write(*out); err != nil {
		log.Fatal(err)
	}
}

// recorder holds a recording while it is made.
type recorder struct {
	lineRE   *regexp.Regexp
	lines    []string
	interval time.Duration

	mu        sync.Mutex
	recording bool
	start     time.Time
	tl        Timeline
	methods   map[int64]Message
	lastLine  int
	frames    [][]byte
	lastFrame time.Time
	pending   *pendingFrame
}

// pendingFrame is a frame that came too soon after the last one. It is kept
// if no other frame replaces it.
type pendingFrame struct {
	t    int64
	data []byte
}

func newRecorder(source string, width, height int, fps float64) (*recorder, error) {
	abs, err := filepath.Abs(source)
	if err != nil {
		return nil, fmt.Errorf("record: finding %s: %w", source, err)
	}
	src, err := os.ReadFile(abs)
	if err != nil {
		return nil, fmt.Errorf("record: reading %s: %w", source, err)
	}
	if !(fps > 0) {
		return nil, fmt.Errorf("record: -fps must be more than 0, got %v", fps)
	}
	return &recorder{
		lineRE:   regexp.MustCompile(regexp.QuoteMeta(abs) + `:(\d+)`),
		lines:    strings.Split(string(src), "\n"),
		interval: time.Duration(float64(time.Second) / fps),
		tl: Timeline{
			File:   filepath.ToSlash(source),
			Source: string(src),
			Width:  width,
			Height: height,
		},
		methods: make(map[int64]Message),
	}, nil
}

// record serves the page, starts the browser and the screencast, and runs
// run.
func (r *recorder) record(handler http.Handler, run func(context.Context, io.Writer, string) error) error {
	srv := httptest.NewServer(handler)
	defer srv.Close()

	ctx, cancel := chromedp.NewContext(context.Background(), chromedp.WithDebugf(r.debugf))
	defer cancel()
	// The first call starts the browser, and the browser lives as long as the
	// context of that call. So it uses ctx, with no timeout.
	if err := chromedp.Do(ctx, chromedp.EmulateViewport(int64(r.tl.Width), int64(r.tl.Height))); err != nil {
		return fmt.Errorf("record: starting the browser: %w", err)
	}
	version, err := chromedp.CallBrowser(ctx, browser.GetVersion, cdp.Empty{})
	if err != nil {
		return fmt.Errorf("record: reading the browser version: %w", err)
	}
	r.tl.Browser = version.Product

	// The title and the address of the tab. They are events of the browser,
	// so they are not in the messages of the tab that the timeline shows.
	tab := chromedp.FromContext(ctx).Target.TargetID
	r.tl.Pages = []Page{{URL: "about:blank", Title: "about:blank"}}
	if err := chromedp.ListenBrowser(ctx, func(ev any) {
		if ev, ok := ev.(*target.EventTargetInfoChanged); ok && ev.TargetInfo.TargetID == tab {
			r.page(ev.TargetInfo.URL, ev.TargetInfo.Title)
		}
	}); err != nil {
		return fmt.Errorf("record: listening to the browser: %w", err)
	}

	// The screencast runs until stop. Subscribe before the start, so that no
	// frame is lost.
	sctx, stop := context.WithCancel(ctx)
	defer stop()
	frames := chromedp.Events(sctx, page.ScreencastFrame)
	if _, err := chromedp.Call(ctx, page.StartScreencast, page.StartScreencastParams{
		Format:        page.StartScreencastFormatJpeg,
		Quality:       ptr(int64(70)),
		MaxWidth:      int64(r.tl.Width),
		MaxHeight:     int64(r.tl.Height),
		EveryNthFrame: 1,
	}); err != nil {
		return fmt.Errorf("record: starting the screencast: %w", err)
	}
	done := make(chan struct{})
	go func() {
		defer close(done)
		for ev, err := range frames {
			if err != nil {
				return
			}
			// The browser sends no more frames until it gets the ack.
			if _, err := chromedp.Call(sctx, page.ScreencastFrameAck, page.ScreencastFrameAckParams{SessionID: ev.SessionID}); err != nil {
				return
			}
			r.frame(ev.Data)
			// Chrome sends Target.targetInfoChanged for a new address, and
			// not for a new title, so read the title at each frame.
			if info, err := chromedp.CallBrowser(sctx, target.GetTargetInfo, target.GetTargetInfoParams{TargetID: tab}); err == nil {
				r.page(info.TargetInfo.URL, info.TargetInfo.Title)
			}
		}
	}()

	rctx, rcancel := context.WithTimeout(ctx, 2*time.Minute)
	defer rcancel()
	var out bytes.Buffer
	r.mu.Lock()
	r.recording, r.start = true, time.Now()
	r.mu.Unlock()
	err = run(rctx, &out, srv.URL)
	time.Sleep(endPause)
	r.mu.Lock()
	r.recording = false
	r.tl.Duration = time.Since(r.start).Milliseconds()
	r.mu.Unlock()
	stop()
	<-done
	if err != nil {
		return fmt.Errorf("record: the tutorial failed: %w", err)
	}
	r.flushPending()
	r.tl.Output = out.String()
	return nil
}

// page keeps the title and the address of the tab when one of them changed.
func (r *recorder) page(url, title string) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if !r.recording {
		return
	}
	last := r.tl.Pages[len(r.tl.Pages)-1]
	if last.URL == url && last.Title == title {
		return
	}
	r.tl.Pages = append(r.tl.Pages, Page{T: r.now(), URL: url, Title: title})
}

// now returns the time since the start of run, in milliseconds. r.mu must be
// held.
func (r *recorder) now() int64 {
	return time.Since(r.start).Milliseconds()
}

// frame keeps a frame of the screencast. It drops a frame that is the same as
// the last one, and keeps at most one frame for each interval.
func (r *recorder) frame(data []byte) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if !r.recording {
		return
	}
	if n := len(r.frames); n > 0 && bytes.Equal(r.frames[n-1], data) {
		return
	}
	t := r.now()
	if len(r.frames) > 0 && time.Since(r.lastFrame) < r.interval {
		r.pending = &pendingFrame{t: t, data: data}
		return
	}
	r.pending = nil
	r.keep(t, data)
}

// keep adds a frame to the timeline. r.mu must be held.
func (r *recorder) keep(t int64, data []byte) {
	r.frames = append(r.frames, data)
	r.lastFrame = time.Now()
	r.tl.Frames = append(r.tl.Frames, Frame{T: t, File: fmt.Sprintf("frames/%04d.jpg", len(r.frames))})
}

// flushPending keeps the last frame that came too soon, because it is the
// last state of the page.
func (r *recorder) flushPending() {
	r.mu.Lock()
	defer r.mu.Unlock()
	if p := r.pending; p != nil {
		r.pending = nil
		if n := len(r.frames); n == 0 || !bytes.Equal(r.frames[n-1], p.data) {
			r.keep(p.t, p.data)
		}
	}
}

// wire is the part of a protocol message that the timeline reads.
type wire struct {
	ID        int64           `json:"id"`
	SessionID string          `json:"sessionId"`
	Method    string          `json:"method"`
	Params    json.RawMessage `json:"params"`
	Result    json.RawMessage `json:"result"`
	Error     json.RawMessage `json:"error"`
}

// debugf receives each protocol message from chromedp, as "-> %s" for a
// command and "<- %s" for a reply or an event. It runs on the goroutine that
// writes or reads the connection. While it writes a command, the goroutine of
// run waits for the reply, so its stack names the line of run.go.
func (r *recorder) debugf(format string, args ...any) {
	if len(args) != 1 {
		return
	}
	var b []byte
	switch v := args[0].(type) {
	case []byte:
		b = v
	case string:
		b = []byte(v)
	default:
		return
	}
	// The screencast is the work of the recorder, and its frames are large.
	if bytes.Contains(b, []byte("creencast")) {
		return
	}
	send := strings.HasPrefix(format, "->")
	r.mu.Lock()
	if !r.recording {
		r.mu.Unlock()
		return
	}
	r.mu.Unlock()

	var w wire
	if err := json.Unmarshal(b, &w); err != nil {
		return
	}
	// The timeline shows the messages of the tab. A message with no session
	// is one of the browser, such as the reads of the title above.
	if w.SessionID == "" {
		return
	}
	line := 0
	if send {
		line = r.callerLine()
	}

	r.mu.Lock()
	newStep := false
	if send {
		if line == 0 {
			line = r.lastLine
		}
		if line != 0 && line != r.lastLine {
			newStep = true
			r.lastLine = line
		}
	}
	r.mu.Unlock()

	// The pause makes the step visible in the screencast. It delays only
	// this command, and the browser goes on with what it does.
	switch {
	case newStep:
		time.Sleep(stepPause)
	case send && strings.HasPrefix(w.Method, "Input."):
		time.Sleep(inputPause)
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	t := r.now()
	m := Message{T: t, ID: w.ID, Method: w.Method}
	switch {
	case send:
		m.Dir, m.Line, m.Text = "send", line, clip(w.Params)
		r.methods[w.ID] = m
		if newStep {
			r.tl.Steps = append(r.tl.Steps, Step{T: t, Line: line, Code: r.code(line)})
		}
	case w.ID != 0:
		cmd := r.methods[w.ID]
		m.Dir, m.Method, m.Line = "recv", cmd.Method, cmd.Line
		m.Text = clip(w.Result)
		if len(w.Error) > 0 {
			m.Text = "error " + clip(w.Error)
		}
	default:
		m.Dir, m.Line, m.Text = "recv", r.lastLine, clip(w.Params)
	}
	r.tl.Messages = append(r.tl.Messages, m)
}

// callerLine returns the line of run.go in the stack of the goroutine that
// waits for a command, or 0 when no goroutine is in run.go. It prefers a
// goroutine in a call of chromedp, because a tutorial can also have a
// goroutine that waits for events.
func (r *recorder) callerLine() int {
	buf := make([]byte, 1<<20)
	buf = buf[:runtime.Stack(buf, true)]
	best := 0
	for g := range strings.SplitSeq(string(buf), "\n\n") {
		m := r.lineRE.FindStringSubmatch(g)
		if m == nil {
			continue
		}
		line, err := strconv.Atoi(m[1])
		if err != nil {
			continue
		}
		if strings.Contains(g, ").Call(") {
			return line
		}
		if best == 0 {
			best = line
		}
	}
	return best
}

// code returns the line of run.go with the number, without its indent.
func (r *recorder) code(line int) string {
	if line < 1 || line > len(r.lines) {
		return ""
	}
	return strings.TrimSpace(r.lines[line-1])
}

// clip returns the JSON of a message as text of at most maxTextLen bytes.
func clip(raw json.RawMessage) string {
	if len(raw) == 0 || string(raw) == "{}" {
		return ""
	}
	var buf bytes.Buffer
	if err := json.Compact(&buf, raw); err != nil {
		return ""
	}
	s := buf.String()
	if len(s) > maxTextLen {
		s = s[:maxTextLen] + "…"
	}
	return s
}

// write writes the frames, the poster, which is the last frame, and
// timeline.json to dir. It removes what an earlier recording left in dir.
func (r *recorder) write(dir string) error {
	total := 0
	for _, f := range r.frames {
		total += len(f)
	}
	switch {
	case len(r.frames) == 0:
		return errors.New("record: the screencast sent no frame")
	case total > maxFrameBytes:
		return fmt.Errorf("record: the frames have %d bytes, more than the limit of %d. Lower -fps, or shorten the tutorial", total, maxFrameBytes)
	case len(r.tl.Steps) == 0:
		return errors.New("record: no line of the tutorial sent a command")
	}
	if err := os.RemoveAll(dir); err != nil {
		return fmt.Errorf("record: removing %s: %w", dir, err)
	}
	if err := os.MkdirAll(filepath.Join(dir, "frames"), 0o755); err != nil {
		return fmt.Errorf("record: making %s: %w", dir, err)
	}
	for i, f := range r.frames {
		if err := os.WriteFile(filepath.Join(dir, r.tl.Frames[i].File), f, 0o644); err != nil {
			return fmt.Errorf("record: writing a frame: %w", err)
		}
	}
	if err := os.WriteFile(filepath.Join(dir, "poster.jpg"), r.frames[len(r.frames)-1], 0o644); err != nil {
		return fmt.Errorf("record: writing the poster: %w", err)
	}
	buf, err := json.MarshalIndent(r.tl, "", "  ")
	if err != nil {
		return fmt.Errorf("record: encoding the timeline: %w", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "timeline.json"), append(buf, '\n'), 0o644); err != nil {
		return fmt.Errorf("record: writing the timeline: %w", err)
	}
	return nil
}

// ptr returns a pointer to a copy of v, for an optional field of a command.
func ptr[T any](v T) *T { return &v }
