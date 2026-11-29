// Package tutorials_test runs each tutorial program as a reader runs it, with
// go run, and compares its output with the file expected.txt of the
// tutorial. It needs Chrome, so it runs only when CHROMEDP_SITE_BROWSER_TEST
// is set. See CONTRIBUTING.md.
package tutorials_test

import (
	"os"
	"os/exec"
	"path/filepath"
	"testing"
)

func TestTutorials(t *testing.T) {
	if os.Getenv("CHROMEDP_SITE_BROWSER_TEST") == "" {
		t.Skip("set CHROMEDP_SITE_BROWSER_TEST=1 to run the tutorials in Chrome")
	}
	dirs, err := filepath.Glob(filepath.Join("*", "main.go"))
	if err != nil {
		t.Fatal(err)
	}
	if len(dirs) == 0 {
		t.Fatal("no tutorial")
	}
	for _, mainGo := range dirs {
		dir := filepath.Dir(mainGo)
		t.Run(dir, func(t *testing.T) {
			t.Parallel()
			want, err := os.ReadFile(filepath.Join(dir, "expected.txt"))
			if err != nil {
				t.Fatalf("the tutorial has no expected.txt: %v", err)
			}
			out, err := exec.Command("go", "run", "./"+dir).CombinedOutput()
			if err != nil {
				t.Fatalf("go run ./%s: %v\n%s", dir, err, out)
			}
			if string(out) != string(want) {
				t.Errorf("the output is not expected.txt:\n--- want\n%s--- got\n%s", want, out)
			}
		})
	}
}
