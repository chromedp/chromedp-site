package main

import (
	"context"
	"fmt"
	"io"

	"github.com/chromedp/chromedp"
)

// run loads the page at url, clicks its button, and prints each message of
// the console of the page, until the page logs "done".
func run(ctx context.Context, w io.Writer, url string) error {
	// Console subscribes to the console of the page and returns an iterator.
	// Subscribe before the page loads, so that no message is lost.
	messages := chromedp.Console(ctx)

	if err := chromedp.Do(ctx, chromedp.Navigate(url)); err != nil {
		return fmt.Errorf("loading the page: %w", err)
	}

	// The button logs three messages, and then throws an error.
	if err := chromedp.Do(ctx, chromedp.Click(chromedp.CSS("#run"))); err != nil {
		return fmt.Errorf("clicking the button: %w", err)
	}

	// The loop reads the messages in the order that the page made them. A
	// break ends the subscription.
	for m, err := range messages {
		if err != nil {
			return fmt.Errorf("reading the console: %w", err)
		}
		fmt.Fprintf(w, "%s: %s\n", m.Type, m.Text)
		if m.Text == "done" {
			break
		}
	}
	return nil
}
