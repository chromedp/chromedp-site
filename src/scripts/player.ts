// The player of the recordings. src/lib/directives.mjs writes a figure for
// each ::recording, with the last frame as its poster and a button. The first
// click loads timeline.json of the recording, which cmd/record writes, and
// shows the player: run.go with the line of the step marked, the page at that
// time, and the protocol messages of the step. Nothing plays before a click.
//
// Keys, when the player has the focus: Space plays and pauses, the right
// arrow goes to the next step, and the left arrow to the step before.

interface Frame {
  t: number;
  file: string;
}
interface Step {
  t: number;
  line: number;
  code: string;
}
interface Message {
  t: number;
  dir: "send" | "recv";
  method: string;
  id?: number;
  line: number;
  text: string;
}
interface Page {
  t: number;
  url: string;
  title: string;
}
interface Timeline {
  title: string;
  file: string;
  source: string;
  width: number;
  height: number;
  duration: number;
  browser: string;
  pages?: Page[];
  frames: Frame[];
  steps: Step[];
  messages: Message[];
  output: string;
}

// The icons of the buttons, in a box of 24 by 24. They take the color of the
// text of the button.
const icons = {
  play: "M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z",
  pause:
    "M7 5h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm7 0h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  prev: "M6 5h2v14H6zM19 6.07v11.86a1 1 0 0 1-1.54.84L9.4 12.84a1 1 0 0 1 0-1.68l8.06-5.93A1 1 0 0 1 19 6.07z",
  next: "M16 5h2v14h-2zM5 6.07v11.86a1 1 0 0 0 1.54.84l8.06-5.93a1 1 0 0 0 0-1.68L6.54 5.23A1 1 0 0 0 5 6.07z",
};

/** icon returns an SVG element with the path of an icon. */
function icon(name: keyof typeof icons): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", icons[name]);
  svg.append(path);
  return svg;
}

/** button makes a button with an icon and a label for screen readers. */
function button(cls: string, name: keyof typeof icons, label: string): HTMLButtonElement {
  const b = el("button", cls);
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.title = label;
  b.append(icon(name));
  return b;
}

// How far ahead, in milliseconds, the player looks for a frame. Chrome sends
// the frame of a step just after the first command of the step, so a frame
// at the time of the step shows the page before the step started.
const frameLead = 100;

// The most messages that the log of a step shows.
const maxLog = 60;

/** el makes an element with a class and optional text. */
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** lastAt returns the index of the last item with a time of at most t, or -1. */
function lastAt(items: { t: number }[], t: number): number {
  let i = -1;
  for (let j = 0; j < items.length && items[j].t <= t; j++) i = j;
  return i;
}

class Player {
  private tl: Timeline;
  private base: string;
  private t = 0;
  private speed = 1;
  private playing = false;
  private last = 0;
  private shownStep = -2;
  private shownCount = -1;

  private root: HTMLDivElement;
  private screen: HTMLImageElement;
  private tabTitle: Element | null = null;
  private address: Element | null = null;
  private code: HTMLDivElement;
  private lines: HTMLSpanElement[] = [];
  private play: HTMLButtonElement;
  private scrub: HTMLInputElement;
  private time: HTMLSpanElement;
  private stepText: HTMLParagraphElement;
  private logSummary: HTMLElement;
  private log: HTMLOListElement;

  constructor(figure: HTMLElement, tl: Timeline, base: string, colored?: string[]) {
    this.tl = tl;
    this.base = base;

    // not-content keeps the styles of Starlight for Markdown, such as the
    // margin between elements, out of the player.
    this.root = el("div", "cdp-player not-content");
    this.root.tabIndex = 0;
    this.root.setAttribute("role", "group");
    this.root.setAttribute("aria-label", `Recording: ${tl.title}`);

    this.code = el("div", "cdp-player__code");
    this.code.setAttribute("aria-label", tl.file);
    const pre = el("pre", "");
    tl.source
      .replace(/\n$/, "")
      .split("\n")
      .forEach((text, i) => {
        const line = el("span", "cdp-player__line");
        line.dataset.n = String(i + 1);
        // The colored lines come from highlight.json of the build, which is
        // HTML of this site and not of the page that the recording shows.
        if (colored && colored[i] !== undefined) line.innerHTML = colored[i] + "\n";
        else line.textContent = text + "\n";
        this.lines.push(line);
        pre.append(line);
      });
    this.code.append(pre);
    this.screen = el("img", "");
    this.screen.width = tl.width;
    this.screen.height = tl.height;
    this.screen.alt = "";
    // The browser window of the figure holds the screen. The player changes
    // its title and its address as the recording plays.
    const win = figure.querySelector<HTMLElement>(".cdp-win");
    let shot: HTMLElement;
    if (win) {
      win.querySelector(".cdp-win__view")?.replaceChildren(this.screen);
      this.tabTitle = win.querySelector(".cdp-win__title");
      this.address = win.querySelector(".cdp-win__address");
      shot = win;
    } else {
      shot = el("div", "cdp-player__screen");
      shot.append(this.screen);
    }

    const bar = el("div", "cdp-player__bar");
    const prev = button("cdp-player__btn", "prev", "The step before");
    this.play = button("cdp-player__btn cdp-player__play", "play", "Play");
    const next = button("cdp-player__btn", "next", "The next step");
    this.scrub = el("input", "cdp-player__scrub");
    this.scrub.type = "range";
    this.scrub.min = "0";
    this.scrub.max = String(tl.duration);
    this.scrub.step = "10";
    this.scrub.setAttribute("aria-label", "Time of the recording");
    this.time = el("span", "cdp-player__time");
    const speed = el("select", "cdp-player__speed");
    speed.setAttribute("aria-label", "Speed");
    for (const s of [0.25, 0.5, 1, 2]) {
      const o = el("option", "", `${s}×`);
      o.value = String(s);
      o.selected = s === 1;
      speed.append(o);
    }
    bar.append(prev, this.play, next, this.scrub, this.time, speed);

    this.stepText = el("p", "cdp-player__step");
    this.stepText.setAttribute("aria-live", "polite");
    const details = el("details", "cdp-player__log");
    this.logSummary = el("summary", "");
    this.log = el("ol", "");
    details.append(this.logSummary, this.log);

    const note = el("p", "cdp-player__note");
    note.append(
      `A recorded replay of ${tl.browser}. Each step is a line of `,
      el("code", "", tl.file),
      " that sent protocol commands. The recorder adds a short pause before each step, so that you can see it."
    );

    // The page comes first, then the controls and the step, then the code
    // at the full width, so that its lines are not cut.
    this.root.append(shot, bar, this.stepText, this.code, details, note);
    const stage = figure.querySelector(".cdp-rec__stage");
    stage?.replaceWith(this.root);

    // Load the frames now, so that a step shows its frame at once.
    for (const f of tl.frames) new Image().src = base + f.file;

    this.play.addEventListener("click", () => this.toggle());
    prev.addEventListener("click", () => this.step(-1));
    next.addEventListener("click", () => this.step(1));
    this.scrub.addEventListener("input", () => {
      this.pause();
      this.seek(Number(this.scrub.value));
    });
    speed.addEventListener("change", () => {
      this.speed = Number(speed.value);
    });
    this.root.addEventListener("keydown", (ev) => {
      if (ev.target !== this.root) return;
      if (ev.key === " ") this.toggle();
      else if (ev.key === "ArrowRight") this.step(1);
      else if (ev.key === "ArrowLeft") this.step(-1);
      else return;
      ev.preventDefault();
    });
    this.seek(0);
  }

  /** toggle plays or pauses. At the end, play starts again. */
  toggle(): void {
    if (this.playing) {
      this.pause();
      return;
    }
    if (this.t >= this.tl.duration) this.seek(0);
    this.playing = true;
    this.play.replaceChildren(icon("pause"));
    this.play.setAttribute("aria-label", "Pause");
    this.play.title = "Pause";
    this.last = performance.now();
    requestAnimationFrame((now) => this.tick(now));
  }

  pause(): void {
    this.playing = false;
    this.play.replaceChildren(icon("play"));
    this.play.setAttribute("aria-label", "Play");
    this.play.title = "Play";
  }

  private tick(now: number): void {
    if (!this.playing) return;
    const t = this.t + (now - this.last) * this.speed;
    this.last = now;
    if (t >= this.tl.duration) {
      this.seek(this.tl.duration);
      this.pause();
      return;
    }
    this.seek(t);
    requestAnimationFrame((n) => this.tick(n));
  }

  /** step goes to the next step, or to the start of this step or the one before. */
  step(dir: 1 | -1): void {
    this.pause();
    const steps = this.tl.steps;
    const i = lastAt(steps, this.t);
    if (dir === 1) {
      if (i + 1 < steps.length) this.seek(steps[i + 1].t);
      else this.seek(this.tl.duration);
      return;
    }
    if (i >= 0 && this.t - steps[i].t > 300) this.seek(steps[i].t);
    else if (i > 0) this.seek(steps[i - 1].t);
    else this.seek(0);
  }

  /** seek shows the recording at time t. */
  seek(t: number): void {
    const tl = this.tl;
    this.t = Math.max(0, Math.min(t, tl.duration));
    this.scrub.value = String(Math.round(this.t));
    this.time.textContent = `${(this.t / 1000).toFixed(1)} s of ${(tl.duration / 1000).toFixed(1)} s`;

    const f = Math.max(0, lastAt(tl.frames, this.t + frameLead));
    const p = tl.pages ? lastAt(tl.pages, this.t + frameLead) : -1;
    if (p >= 0) {
      const page = tl.pages![p];
      const url = page.url.replace(/^http:\/\//, "").replace(/\/$/, "");
      if (this.tabTitle) this.tabTitle.textContent = page.title || url;
      if (this.address) this.address.textContent = url;
    }
    const src = this.base + tl.frames[f].file;
    if (!this.screen.src.endsWith(src)) this.screen.src = src;

    const i = lastAt(tl.steps, this.t);
    const end = i + 1 < tl.steps.length ? tl.steps[i + 1].t : Infinity;
    const start = i >= 0 ? tl.steps[i].t : -Infinity;
    const msgs = tl.messages.filter((m) => m.t <= this.t && m.t >= start && m.t < end);
    if (i !== this.shownStep) {
      this.shownStep = i;
      this.lines.forEach((l) => l.classList.remove("cdp-player__line--on"));
      if (i >= 0) {
        const s = tl.steps[i];
        const line = this.lines[s.line - 1];
        line?.classList.add("cdp-player__line--on");
        if (line) {
          // Scroll the code, and not the page, to the line.
          const top = line.offsetTop - this.code.clientHeight / 3;
          this.code.scrollTo({ top: Math.max(0, top) });
        }
        this.stepText.textContent = `Step ${i + 1} of ${tl.steps.length}, line ${s.line}: ${s.code}`;
      } else {
        this.stepText.textContent = `${tl.steps.length} steps. Play, or go to the first step.`;
      }
    }
    if (i !== this.shownStep || msgs.length !== this.shownCount) {
      this.shownCount = msgs.length;
      this.renderLog(msgs);
    }
  }

  private renderLog(msgs: Message[]): void {
    this.logSummary.textContent =
      msgs.length === 1
        ? "1 protocol message in this step"
        : `${msgs.length} protocol messages in this step`;
    const shown = msgs.slice(-maxLog);
    this.log.replaceChildren(
      ...shown.map((m) => {
        const li = el("li", `cdp-player__msg cdp-player__msg--${m.dir}`);
        const arrow = el("span", "cdp-player__dir", m.dir === "send" ? "→" : "←");
        arrow.title =
          m.dir === "send" ? "A command that the program sent" : "A reply or an event from Chrome";
        li.append(arrow, el("code", "cdp-player__method", m.method || "(reply)"));
        if (m.text) li.append(" ", el("span", "cdp-player__text", m.text));
        return li;
      })
    );
  }
}

/** start loads the timeline of a figure and replaces its poster with a player. */
async function start(figure: HTMLElement, button: HTMLButtonElement): Promise<void> {
  const base = figure.dataset.src ?? "";
  button.disabled = true;
  try {
    const res = await fetch(base + "timeline.json");
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const tl = (await res.json()) as Timeline;
    const json = figure.querySelector("script.cdp-rec__lines")?.textContent;
    const colored = json ? (JSON.parse(json) as string[]) : undefined;
    const player = new Player(figure, tl, base, colored);
    figure.querySelector<HTMLElement>(".cdp-player")?.focus();
    player.toggle();
  } catch (err) {
    button.disabled = false;
    button.textContent = `The recording did not load (${String(err)}). Try again.`;
  }
}

function init(): void {
  for (const figure of document.querySelectorAll<HTMLElement>("figure.cdp-rec")) {
    const button = figure.querySelector<HTMLButtonElement>(".cdp-rec__start");
    if (!button || figure.dataset.bound) continue;
    // A figure is bound once. A failed load leaves the button for a retry.
    figure.dataset.bound = "true";
    button.addEventListener("click", () => {
      if (!button.disabled) void start(figure, button);
    });
  }
}

init();
document.addEventListener("astro:page-load", init);
