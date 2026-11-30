// Command highlight colors Go code for the site, with the Go grammar of
// transit and its style onedark (D11). It reads a JSON array of texts from
// standard input, and writes a JSON object to standard output: the colors of
// the style, and the lines of each text as HTML, by the SHA-256 of the text.
// scripts/prepare.mjs runs it before each build, with every Go text of the
// site, and writes src/data/generated/highlight.json.
//
//	echo '["x := 1"]' | go run .
package main

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"html"
	"os"
	"strings"

	"github.com/xo/transit"
	golang "github.com/xo/transit/grammars/go"
	"github.com/xo/transit/styles"
)

// styleName is the style of transit that colors the code.
const styleName = "onedark"

// Output is what the command writes.
type Output struct {
	Style  Colors              `json:"style"`
	Blocks map[string][]string `json:"blocks"`
}

// Colors are the colors of the style that the code of the site uses around
// the colored text.
type Colors struct {
	Name       string `json:"name"`
	Foreground string `json:"foreground"`
	Background string `json:"background"`
}

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, "highlight:", err)
		os.Exit(1)
	}
}

func run() error {
	var texts []string
	if err := json.NewDecoder(os.Stdin).Decode(&texts); err != nil {
		return fmt.Errorf("reading the texts: %w", err)
	}
	h, err := newHighlighter()
	if err != nil {
		return err
	}
	out := Output{
		Style: Colors{
			Name:       h.style.Name,
			Foreground: hexColor(h.style.Default.Fg),
			Background: hexColor(h.style.Background()),
		},
		Blocks: make(map[string][]string, len(texts)),
	}
	for _, text := range texts {
		lines, err := h.lines([]byte(text))
		if err != nil {
			return err
		}
		out.Blocks[Key(text)] = lines
	}
	enc := json.NewEncoder(os.Stdout)
	enc.SetEscapeHTML(false)
	if err := enc.Encode(out); err != nil {
		return fmt.Errorf("writing the output: %w", err)
	}
	return nil
}

// Key returns the key of a text in the output: the SHA-256 of the text, in
// hex. src/lib/highlight.mjs computes the same key.
func Key(text string) string {
	sum := sha256.Sum256([]byte(text))
	return hex.EncodeToString(sum[:])
}

// highlighter holds the parser, the compiled query and the style, which cost
// more to make than to use.
type highlighter struct {
	parser *transit.Parser
	query  *transit.Query
	names  []string
	style  *styles.Style
}

func newHighlighter() (*highlighter, error) {
	parser := transit.NewParser()
	if err := parser.SetLanguage(golang.Language()); err != nil {
		return nil, fmt.Errorf("setting the language: %w", err)
	}
	text, err := golang.Queries.ReadFile("queries/highlights.scm")
	if err != nil {
		return nil, fmt.Errorf("reading the highlight query: %w", err)
	}
	query, err := transit.NewQuery(golang.Language(), string(text))
	if err != nil {
		return nil, fmt.Errorf("compiling the highlight query: %w", err)
	}
	style, ok := styles.Get(styleName)
	if !ok {
		return nil, fmt.Errorf("transit has no style %s", styleName)
	}
	return &highlighter{parser: parser, query: query, names: query.CaptureNames(), style: style}, nil
}

// segment is a part of a text, with the CSS of its color, or "" for the
// default color.
type segment struct {
	text string
	css  string
}

// lines returns the lines of src as HTML. Each colored part is a span with
// the color of its capture. A part that a capture covers gets the color of
// the first capture of its node, as the examples of transit do.
func (h *highlighter) lines(src []byte) ([]string, error) {
	tree, err := h.parser.Parse(context.Background(), src, nil)
	if err != nil {
		return nil, fmt.Errorf("parsing the code: %w", err)
	}
	var segs []segment
	end := 0
	cursor := transit.NewQueryCursor()
	for m, i := range cursor.Captures(context.Background(), h.query, tree.RootNode(), src) {
		n := m.Captures[i].Node
		start := int(n.StartByte())
		if start < end {
			// An earlier capture colored the node.
			continue
		}
		segs = append(segs,
			segment{text: string(src[end:start])},
			segment{text: n.Text(src), css: h.css(h.names[m.Captures[i].Index])},
		)
		end = int(n.EndByte())
	}
	segs = append(segs, segment{text: string(src[end:])})
	return split(segs), nil
}

// css returns the CSS of the color of a capture, or "" when it has the
// default color.
func (h *highlighter) css(capture string) string {
	e := h.style.Lookup(capture)
	var parts []string
	if fg := hexColor(e.Fg); fg != "" && fg != hexColor(h.style.Default.Fg) {
		parts = append(parts, "color:"+fg)
	}
	if e.Bold {
		parts = append(parts, "font-weight:bold")
	}
	if e.Italic {
		parts = append(parts, "font-style:italic")
	}
	return strings.Join(parts, ";")
}

// split returns the segments as lines of HTML. A segment that holds a
// newline, such as a comment of many lines, gives a span on each line.
func split(segs []segment) []string {
	var lines []string
	var b strings.Builder
	for _, s := range segs {
		for j, part := range strings.Split(s.text, "\n") {
			if j > 0 {
				lines = append(lines, b.String())
				b.Reset()
			}
			if part == "" {
				continue
			}
			if s.css == "" {
				b.WriteString(html.EscapeString(part))
			} else {
				fmt.Fprintf(&b, `<span style="%s">%s</span>`, s.css, html.EscapeString(part))
			}
		}
	}
	return append(lines, b.String())
}

// hexColor returns a color as #rrggbb, or "" when it is not set.
func hexColor(c styles.Color) string {
	if !c.IsSet() {
		return ""
	}
	r, g, b := c.RGB()
	return fmt.Sprintf("#%02x%02x%02x", r, g, b)
}
