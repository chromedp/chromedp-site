package main

import (
	"slices"
	"testing"
)

func TestLines(t *testing.T) {
	h, err := newHighlighter()
	if err != nil {
		t.Fatal(err)
	}
	got, err := h.lines([]byte("x := \"<b>\" /* a\nb */\nreturn"))
	if err != nil {
		t.Fatal(err)
	}
	want := []string{
		`<span style="color:#e06c75">x</span> <span style="color:#56b6c2">:=</span> <span style="color:#98c379">&#34;&lt;b&gt;&#34;</span> <span style="color:#7f848e">/* a</span>`,
		`<span style="color:#7f848e">b */</span>`,
		`<span style="color:#c678dd">return</span>`,
	}
	if !slices.Equal(got, want) {
		t.Errorf("got\n%q\nwant\n%q", got, want)
	}
}

func TestKey(t *testing.T) {
	// src/lib/highlight.test.mjs checks the same key.
	if got, want := Key("x := 1"), "27bdb0baa67b88ff4aeebdb78a76e3d8dd39e5c2d30960f630d88a3feab841e8"; got != want {
		t.Errorf("Key = %s, want %s", got, want)
	}
}
