// The copy button of the code blocks of Go, which src/lib/highlight.mjs
// writes with the colors of transit. Expressive Code has its own button for
// the other code blocks.

function bindCopyButtons(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>(".cdp-code__copy")) {
    if (button.dataset.bound) continue;
    button.dataset.bound = "true";
    button.addEventListener("click", async () => {
      const code = button.parentElement?.querySelector("code")?.textContent ?? "";
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = "Copied";
      } catch {
        button.textContent = "Select the code to copy it";
      }
      setTimeout(() => (button.textContent = "Copy"), 2000);
    });
  }
}

bindCopyButtons();
document.addEventListener("astro:page-load", bindCopyButtons);
