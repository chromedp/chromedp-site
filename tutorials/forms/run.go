package main

import (
	"context"
	"fmt"
	"io"

	"github.com/chromedp/chromedp"
)

// run fills in the form of the page at url, submits it, and prints the
// answer that the page shows.
func run(ctx context.Context, w io.Writer, url string) error {
	if err := chromedp.Do(ctx, chromedp.Navigate(url)); err != nil {
		return fmt.Errorf("loading the page: %w", err)
	}

	// SendKeys types into a field, one key at a time, as a person does.
	if err := chromedp.Do(ctx, chromedp.SendKeys(chromedp.CSS("#name"), "Ada Lovelace")); err != nil {
		return fmt.Errorf("typing the name: %w", err)
	}
	if err := chromedp.Do(ctx, chromedp.SendKeys(chromedp.CSS("#email"), "ada@example.com")); err != nil {
		return fmt.Errorf("typing the email: %w", err)
	}

	// SetValue sets the value of a field at once. For a select, the value is
	// the value of one of its options.
	if err := chromedp.Do(ctx, chromedp.SetValue(chromedp.CSS("#plan"), "pro")); err != nil {
		return fmt.Errorf("choosing the plan: %w", err)
	}

	// Click checks a checkbox, as a person does.
	if err := chromedp.Do(ctx, chromedp.Click(chromedp.CSS("#terms"))); err != nil {
		return fmt.Errorf("accepting the terms: %w", err)
	}

	// Click the submit button, as a person does. The page then runs its
	// handler of the submit event. Submit calls form.submit() instead, which
	// sends the form and runs no handler.
	if err := chromedp.Do(ctx, chromedp.Click(chromedp.CSS(`button[type="submit"]`))); err != nil {
		return fmt.Errorf("submitting the form: %w", err)
	}

	// The page shows its answer when the form is submitted. NodeVisible
	// makes Text wait until the answer is visible.
	answer, err := chromedp.Run(ctx, chromedp.Text(chromedp.CSS("#answer"), chromedp.NodeVisible))
	if err != nil {
		return fmt.Errorf("reading the answer: %w", err)
	}
	fmt.Fprintf(w, "answer: %s\n", answer)
	return nil
}
