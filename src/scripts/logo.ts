// The animated logo of the home page. The frontmatter of the home page puts
// a figure with the class cdp-logo in the hero, with the still logo in it.
// This script loads lottie-web only on a page that has the figure, and plays
// /logo.json, which scripts/logo-lottie.mjs makes from the logo. A click
// stops the animation, and the next click starts it again. There are no
// controls. A reader who asks the system for less motion gets the still logo.

async function startLogo(el: HTMLElement): Promise<void> {
  if (el.dataset.started) return;
  el.dataset.started = "true";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { default: lottie } = await import("lottie-web/build/player/lottie_light");
  const still = el.innerHTML;
  el.replaceChildren();
  const anim = lottie.loadAnimation({
    container: el,
    renderer: "svg",
    loop: true,
    autoplay: true,
    path: "/logo.json",
    rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
  });
  anim.addEventListener("data_failed", () => {
    anim.destroy();
    el.innerHTML = still;
  });
  el.addEventListener("click", () => {
    if (anim.isPaused) anim.play();
    else anim.pause();
  });
}

function initLogo(): void {
  const el = document.querySelector<HTMLElement>(".cdp-logo");
  if (el) void startLogo(el);
}

initLogo();
document.addEventListener("astro:page-load", initLogo);
