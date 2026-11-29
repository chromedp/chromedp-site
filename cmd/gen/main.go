// Command gen writes src/data/generated/examples.json, the table of the
// programs of chromedp/examples that the directive ::examples shows. It reads
// the module at the version of src/data/examples-version, and takes the first
// sentence of the doc comment of each main.go, after "demonstrating how to".
// Run it in the repository root after a new release of the examples:
//
//	go run ./cmd/gen
package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"go/parser"
	"go/token"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
)

const (
	module      = "github.com/chromedp/examples"
	versionFile = "src/data/examples-version"
	outFile     = "src/data/generated/examples.json"
	marker      = "demonstrating how to "
)

// Examples is the file examples.json.
type Examples struct {
	Version  string    `json:"version"`
	Programs []Program `json:"programs"`
}

// Program is one program of chromedp/examples.
type Program struct {
	Name    string `json:"name"`
	Summary string `json:"summary"`
	URL     string `json:"url"`
}

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, "gen:", err)
		os.Exit(1)
	}
}

func run() error {
	buf, err := os.ReadFile(versionFile)
	if err != nil {
		return fmt.Errorf("reading %s: %w", versionFile, err)
	}
	version := strings.TrimSpace(string(buf))
	dir, err := download(version)
	if err != nil {
		return err
	}
	files, err := filepath.Glob(filepath.Join(dir, "*", "main.go"))
	if err != nil {
		return fmt.Errorf("listing the programs: %w", err)
	}
	ex := Examples{Version: version}
	for _, file := range files {
		p, err := program(file, version)
		if err != nil {
			return err
		}
		ex.Programs = append(ex.Programs, p)
	}
	if len(ex.Programs) == 0 {
		return fmt.Errorf("%s@%s has no program", module, version)
	}
	sort.Slice(ex.Programs, func(i, j int) bool { return ex.Programs[i].Name < ex.Programs[j].Name })
	out, err := json.MarshalIndent(ex, "", "    ")
	if err != nil {
		return fmt.Errorf("encoding %s: %w", outFile, err)
	}
	if err := os.WriteFile(outFile, append(out, '\n'), 0o644); err != nil {
		return fmt.Errorf("writing %s: %w", outFile, err)
	}
	fmt.Fprintf(os.Stderr, "wrote %s: %d programs of %s@%s\n", outFile, len(ex.Programs), module, version)
	return nil
}

// download downloads the module at version to the module cache, and returns
// its folder.
func download(version string) (string, error) {
	var stdout, stderr bytes.Buffer
	cmd := exec.Command("go", "mod", "download", "-json", module+"@"+version)
	cmd.Stdout, cmd.Stderr = &stdout, &stderr
	if err := cmd.Run(); err != nil {
		return "", fmt.Errorf("downloading %s@%s: %w\n%s%s", module, version, err, stdout.String(), stderr.String())
	}
	var info struct {
		Dir   string
		Error string
	}
	if err := json.Unmarshal(stdout.Bytes(), &info); err != nil {
		return "", fmt.Errorf("reading the answer of go mod download: %w", err)
	}
	if info.Error != "" || info.Dir == "" {
		return "", fmt.Errorf("downloading %s@%s: %s", module, version, info.Error)
	}
	return info.Dir, nil
}

// program reads the doc comment of the main.go of a program.
func program(file, version string) (Program, error) {
	name := filepath.Base(filepath.Dir(file))
	f, err := parser.ParseFile(token.NewFileSet(), file, nil, parser.ParseComments|parser.PackageClauseOnly)
	if err != nil {
		return Program{}, fmt.Errorf("parsing %s/main.go: %w", name, err)
	}
	if f.Doc == nil {
		return Program{}, fmt.Errorf("%s/main.go has no doc comment", name)
	}
	doc := strings.Join(strings.Fields(f.Doc.Text()), " ")
	i := strings.Index(doc, marker)
	if i < 0 {
		return Program{}, errors.New(name + `/main.go: the doc comment has no "` + strings.TrimSpace(marker) + `"`)
	}
	summary := doc[i+len(marker):]
	if j := strings.Index(summary, ". "); j >= 0 {
		summary = summary[:j]
	}
	summary = strings.TrimSuffix(summary, ".")
	if summary != "" {
		summary = strings.ToUpper(summary[:1]) + summary[1:]
	}
	return Program{
		Name:    name,
		Summary: summary,
		URL:     fmt.Sprintf("https://github.com/chromedp/examples/tree/%s/%s", version, name),
	}, nil
}
