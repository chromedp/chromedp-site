package main

import (
	"bytes"
	"context"
	"fmt"
	"image"
	_ "image/png"
	"io"
	"os"
	"path/filepath"

	"github.com/chromedp/chromedp"
)

// run takes a screenshot of the card of the page at url and of the whole
// page, prints the page to a PDF file, and writes the three files to a folder
// in the temporary directory.
func run(ctx context.Context, w io.Writer, url string) error {
	dir := filepath.Join(os.TempDir(), "chromedp-screenshots")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return fmt.Errorf("making the folder: %w", err)
	}

	// A fixed size of the viewport gives screenshots of a fixed size.
	if err := chromedp.Do(ctx,
		chromedp.EmulateViewport(960, 600),
		chromedp.Navigate(url),
	); err != nil {
		return fmt.Errorf("loading the page: %w", err)
	}

	// Screenshot takes a PNG image of one element.
	card, err := chromedp.Run(ctx, chromedp.Screenshot(chromedp.CSS("#card")))
	if err != nil {
		return fmt.Errorf("taking the screenshot of the card: %w", err)
	}
	size, err := save(dir, "card.png", card)
	if err != nil {
		return err
	}
	fmt.Fprintf(w, "card.png: %d by %d pixels\n", size.X, size.Y)

	// FullScreenshot takes an image of the whole page, also the part below
	// the viewport. A quality of 100 gives a PNG image, and less gives JPEG.
	full, err := chromedp.Run(ctx, chromedp.FullScreenshot(100))
	if err != nil {
		return fmt.Errorf("taking the screenshot of the page: %w", err)
	}
	size, err = save(dir, "page.png", full)
	if err != nil {
		return err
	}
	fmt.Fprintf(w, "page.png: %d pixels wide, and taller than the viewport: %t\n", size.X, size.Y > 600)

	// PrintToPDF prints the page as the print dialog of Chrome does.
	pdf, err := chromedp.Run(ctx, chromedp.PrintToPDF())
	if err != nil {
		return fmt.Errorf("printing the page: %w", err)
	}
	if _, err := save(dir, "page.pdf", pdf); err != nil {
		return err
	}
	fmt.Fprintf(w, "page.pdf: a PDF file: %t\n", bytes.HasPrefix(pdf, []byte("%PDF-")))
	fmt.Fprintf(w, "the files are in %s\n", filepath.Base(dir))
	return nil
}

// save writes buf to the file name in dir. For an image, it returns its size
// in pixels.
func save(dir, name string, buf []byte) (image.Point, error) {
	if err := os.WriteFile(filepath.Join(dir, name), buf, 0o644); err != nil {
		return image.Point{}, fmt.Errorf("writing %s: %w", name, err)
	}
	if filepath.Ext(name) != ".png" {
		return image.Point{}, nil
	}
	cfg, _, err := image.DecodeConfig(bytes.NewReader(buf))
	if err != nil {
		return image.Point{}, fmt.Errorf("reading %s: %w", name, err)
	}
	return image.Pt(cfg.Width, cfg.Height), nil
}
