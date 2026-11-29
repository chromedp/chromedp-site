package main

import (
	"context"
	"fmt"
	"io"
	"iter"
	"strings"

	"github.com/chromedp/cdproto/fetch"
	"github.com/chromedp/cdproto/network"
	"github.com/chromedp/chromedp"
)

// run loads the page at url while it blocks the tracker of the page and
// answers its API with a greeting of its own, and prints what the page shows.
func run(ctx context.Context, w io.Writer, url string) error {
	// An empty Do starts the browser on ctx. The handler below uses a
	// context that ends before ctx, and the browser must not end with it.
	if err := chromedp.Do(ctx); err != nil {
		return fmt.Errorf("starting the browser: %w", err)
	}

	// Subscribe to the paused requests before Fetch.enable, so that no
	// request is lost.
	handlerCtx, stop := context.WithCancel(ctx)
	defer stop()
	paused := chromedp.Events(handlerCtx, fetch.RequestPaused)

	// The browser pauses each request that matches a pattern, until the
	// program answers it. The page itself matches no pattern.
	if _, err := chromedp.Call(ctx, fetch.Enable, fetch.EnableParams{
		Patterns: []*fetch.RequestPattern{
			{URLPattern: "*/api/*"},
			{URLPattern: "*/tracker.js"},
		},
	}); err != nil {
		return fmt.Errorf("enabling the Fetch domain: %w", err)
	}

	// The handler runs in its own goroutine, because the page waits for its
	// answers while the navigation below waits for the page.
	done := make(chan error, 1)
	go func() { done <- handle(ctx, paused) }()

	if err := chromedp.Do(ctx, chromedp.Navigate(url)); err != nil {
		return fmt.Errorf("loading the page: %w", err)
	}

	// The script of the page sets the title when it has the greeting.
	if _, err := chromedp.Run(ctx, chromedp.Poll[bool](`document.title === "done"`)); err != nil {
		return fmt.Errorf("waiting for the page: %w", err)
	}
	text, err := chromedp.Run(ctx, chromedp.Text(chromedp.CSS("#out")))
	if err != nil {
		return fmt.Errorf("reading the page: %w", err)
	}
	fmt.Fprintf(w, "the page shows:\n%s\n", text)

	stop()
	return <-done
}

// handle answers each paused request: it blocks the tracker, answers the API
// with a greeting, and lets any other request go on.
func handle(ctx context.Context, paused iter.Seq2[fetch.EventRequestPaused, error]) error {
	for ev, err := range paused {
		if err != nil {
			// The subscription ends when run calls stop.
			return nil
		}
		switch {
		case strings.HasSuffix(ev.Request.URL, "/tracker.js"):
			_, err = chromedp.Call(ctx, fetch.FailRequest, fetch.FailRequestParams{
				RequestID:   ev.RequestID,
				ErrorReason: network.ErrorReasonBlockedByClient,
			})
		case strings.Contains(ev.Request.URL, "/api/"):
			_, err = chromedp.Call(ctx, fetch.FulfillRequest, fetch.FulfillRequestParams{
				RequestID:       ev.RequestID,
				ResponseCode:    200,
				ResponseHeaders: []*fetch.HeaderEntry{{Name: "Content-Type", Value: "application/json"}},
				Body:            []byte(`{"text":"Hello from chromedp"}`),
			})
		default:
			_, err = chromedp.Call(ctx, fetch.ContinueRequest, fetch.ContinueRequestParams{RequestID: ev.RequestID})
		}
		if err != nil {
			return fmt.Errorf("answering %s: %w", ev.Request.URL, err)
		}
	}
	return nil
}
