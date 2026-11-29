package main

import (
	"context"
	"fmt"
	"io"

	"github.com/chromedp/chromedp"
)

// run loads the page at url, reads its title and its heading, clicks the
// button, and prints the greeting that the click shows.
func run(ctx context.Context, w io.Writer, url string) error {
	// Navigate loads the page and waits until it has loaded.
	if err := chromedp.Do(ctx, chromedp.Navigate(url)); err != nil {
		return fmt.Errorf("loading the page: %w", err)
	}

	// Run returns the value of an action. Title returns the title of the page.
	title, err := chromedp.Run(ctx, chromedp.Title())
	if err != nil {
		return fmt.Errorf("reading the title: %w", err)
	}
	fmt.Fprintf(w, "title: %s\n", title)

	// Text waits for the element that the selector finds, and returns its
	// text.
	heading, err := chromedp.Run(ctx, chromedp.Text(chromedp.CSS("h1")))
	if err != nil {
		return fmt.Errorf("reading the heading: %w", err)
	}
	fmt.Fprintf(w, "heading: %s\n", heading)

	// Click clicks the element like a person does, with the mouse.
	if err := chromedp.Do(ctx, chromedp.Click(chromedp.CSS("#greet"))); err != nil {
		return fmt.Errorf("clicking the button: %w", err)
	}

	// The click shows the greeting. NodeVisible makes Text wait until the
	// element is visible.
	greeting, err := chromedp.Run(ctx, chromedp.Text(chromedp.CSS("#greeting"), chromedp.NodeVisible))
	if err != nil {
		return fmt.Errorf("reading the greeting: %w", err)
	}
	fmt.Fprintf(w, "greeting: %s\n", greeting)
	return nil
}
