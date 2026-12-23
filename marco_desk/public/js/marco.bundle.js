// Marco beside Desk. MIT licensed.
//
// This script owns the button and the frame around Marco's own page. It tells
// that page which saved record is open and nothing more. Conversations, sign-in
// and approvals stay inside the frame, on Marco's site, out of Desk's reach.

const STORE = "marco_desk";
const VERSION = 1;
const WIDTH = { min: 360, start: 420, max: 720, step: 24 };
/** Beside the page from here up, over it below, and the whole screen on a phone. */
const BESIDE = "(min-width: 1180px)";
const FULL = "(max-width: 767px)";
const READY_TIMEOUT = 15000;
/** Once the frame has loaded, Marco answers at once. Silence means the page was refused. */
const LOADED_TIMEOUT = 4000;

const MARK = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path fill="#ff6828" fill-rule="evenodd" d="M23.263 65.609 C30.626 61.494 37.569 50.965 48.056 50.965 C55.253 50.965 58.888 64.859 66.415 64.859 C71.624 64.859 75.939 61.997 80.159 56.998 A30.96 30.96 0 0 0 50 19.04 A30.96 30.96 0 0 0 23.263 65.609 Z"/></svg>`;

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; }
.root {
	--bg: #ffffff; --text: #14171f; --muted: #5a6475; --line: #dfe4ec; --hover: #f1f4f9; --accent: #2456d6; --on-accent: #ffffff;
	font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--text);
}
.root[data-theme="dark"] {
	--bg: #0d0f14; --text: #eef1f6; --muted: #a3adbd; --line: #2a303b; --hover: #1b202a; --accent: #8ea2ff; --on-accent: #0b0d12;
}
button { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
button:focus-visible, .resize:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[hidden] { display: none !important; }

.launch {
	position: fixed; z-index: 1019; right: max(20px, env(safe-area-inset-right)); bottom: max(20px, env(safe-area-inset-bottom));
	display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px 0 12px;
	border: 1px solid var(--line); border-radius: 999px; background: var(--bg); font-weight: 600;
	box-shadow: 0 2px 6px rgb(15 20 30 / .1), 0 10px 28px -8px rgb(15 20 30 / .28);
	transition: transform 140ms cubic-bezier(.23,1,.32,1), background-color 140ms ease;
}
.launch svg { width: 26px; height: 26px; }
.launch:active { transform: scale(.97); }
@media (hover: hover) and (pointer: fine) { .launch:hover { background: var(--hover); } }

.panel {
	position: fixed; z-index: 1021; inset: 0 0 0 auto; width: min(var(--width), 100vw); height: 100vh; height: 100dvh;
	display: flex; flex-direction: column; background: var(--bg); border-left: 1px solid var(--line);
	padding-right: env(safe-area-inset-right);
}
.panel[data-over="true"] { z-index: 1030; box-shadow: -18px 0 48px -20px rgb(15 20 30 / .38); }
.panel[data-big="true"] { width: min(1080px, calc(100vw - 56px)); }
.panel[data-enter="true"] { transition: transform 220ms cubic-bezier(.32,.72,0,1), opacity 160ms ease; }
@starting-style { .panel[data-enter="true"] { transform: translateX(28px); opacity: 0; } }
iframe { flex: 1; width: 100%; min-height: 0; border: 0; background: var(--bg); color-scheme: normal; }
.resize { position: absolute; z-index: 1; inset: 0 auto 0 -5px; width: 10px; cursor: col-resize; touch-action: none; }
.resize::after {
	content: ""; position: absolute; inset: 0 4px; background: var(--accent); opacity: 0; transition: opacity 120ms ease;
}
.resize:hover::after, .resize:focus-visible::after, .panel[data-dragging="true"] .resize::after { opacity: 1; }
.panel[data-dragging="true"] iframe { pointer-events: none; }
.panel[data-over="true"] .resize, .panel[data-big="true"] .resize { display: none; }

.state { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.bar { display: flex; align-items: center; justify-content: flex-end; min-height: 48px; padding: 0 8px; }
.close { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 10px; background: none; }
.close:hover { background: var(--hover); }
.message { margin: auto; width: 100%; max-width: 320px; padding: 24px 24px 72px; text-align: center; }
.message svg { width: 44px; height: 44px; }
.message h2 { margin: 12px 0 0; font-size: 17px; font-weight: 600; text-wrap: balance; }
.message p { margin: 8px 0 0; color: var(--muted); text-wrap: pretty; overflow-wrap: anywhere; }
.message button {
	margin-top: 20px; min-height: 44px; padding: 0 18px; border: 0; border-radius: 10px;
	background: var(--accent); color: var(--on-accent); font-weight: 600;
}

@media ${FULL} {
	.panel, .panel[data-big="true"] { width: 100vw; border-left: 0; }
	.launch { padding: 0; width: 52px; height: 52px; justify-content: center; }
	.launch span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
	.launch svg { width: 32px; height: 32px; }
}
@media print { .root { display: none; } }
@media (prefers-reduced-motion: reduce) { .launch, .panel[data-enter="true"], .resize::after { transition: none; } }
`;

function readStore() {
	try {
		return JSON.parse(window.localStorage.getItem(STORE)) || {};
	} catch {
		return {};
	}
}

/** The saved record on screen, or null for a list, a report, a new document or any other page. */
function openRecord(app) {
	const route = frappe.get_route() || [];
	const frm = window.cur_frm;
	if (route[0] !== "Form" || !frm?.doc || frm.doctype !== route[1]) return null;
	const id = String(frm.doc.name ?? "");
	if (id !== route.slice(2).join("/") || frm.is_new()) return null;
	const title = frm.meta?.title_field ? frm.doc[frm.meta.title_field] : null;
	return {
		app,
		type: frm.doctype,
		id,
		title: String(title || id).slice(0, 200),
		url: window.location.origin + window.location.pathname,
	};
}

class MarcoPanel {
	constructor({ address, workspace, app }) {
		this.address = address;
		this.app = app;
		this.src = `${address}/embed/${encodeURIComponent(workspace)}?site=${encodeURIComponent(window.location.origin)}`;
		this.beside = window.matchMedia(BESIDE);
		this.full = window.matchMedia(FULL);
		this.ready = false;
		this.focusFrame = false;
		this.sent = "";

		const stored = readStore();
		const user = frappe.session.user;
		// Not known to be the same person as last time: start closed, and sign the last one out of the frame.
		const changed = stored.user !== user;
		this.state = {
			user,
			open: !changed && stored.open === true,
			big: false,
			width: clampWidth(Number(stored.width) || WIDTH.start),
			signOut: changed || stored.signOut === true,
		};
		this.store();
		this.build();
		this.listen();
		// Opened before a reload: come back as it was, without motion and without taking the cursor.
		if (this.state.open) this.open({ restore: true });
	}

	store() {
		try {
			const { user, open, width, signOut } = this.state;
			window.localStorage.setItem(STORE, JSON.stringify({ user, open, width, signOut }));
		} catch {
			// Private browsing: the panel still works, it just starts closed next time.
		}
	}

	build() {
		const holder = document.createElement("div");
		holder.id = "marco-desk";
		// A shadow root keeps Desk's styles out of the panel and the panel's out of Desk.
		const shadow = holder.attachShadow({ mode: "open" });
		const keys = frappe.utils.is_mac?.() ?? /Mac/.test(navigator.platform) ? "⌘⇧K" : "Ctrl+Shift+K";
		shadow.innerHTML = `<style>${CSS}</style>
			<div class="root">
				<button type="button" class="launch" aria-expanded="false" aria-controls="panel" aria-keyshortcuts="Control+Shift+K Meta+Shift+K">${MARK}<span></span></button>
				<aside id="panel" class="panel" hidden>
					<div class="resize" role="separator" tabindex="0" aria-orientation="vertical" aria-valuemin="${WIDTH.min}" aria-valuemax="${WIDTH.max}"></div>
					<div class="state" hidden>
						<div class="bar"><button type="button" class="close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
						<div class="message" role="status">${MARK}<h2></h2><p></p><button type="button"></button></div>
					</div>
				</aside>
			</div>`;
		const find = (selector) => shadow.querySelector(selector);
		this.root = find(".root");
		this.launcher = find(".launch");
		this.panel = find(".panel");
		this.resizer = find(".resize");
		this.status = find(".state");
		this.launcher.querySelector("span").textContent = __("Marco");
		this.launcher.title = `${__("Open Marco")} (${keys})`;
		this.launcher.setAttribute("aria-label", __("Open Marco"));
		this.panel.setAttribute("aria-label", __("Marco"));
		this.resizer.setAttribute("aria-label", __("Change the width of the Marco panel"));
		find(".close").setAttribute("aria-label", __("Close Marco"));
		find(".close").addEventListener("click", () => this.close());
		find(".message button").addEventListener("click", () => this.load());
		this.launcher.addEventListener("click", () => this.open());
		document.body.append(holder);
	}

	listen() {
		window.addEventListener("message", (event) => this.receive(event));
		window.addEventListener("online", () => { if (this.failed) this.load(); });
		window.addEventListener("keydown", (event) => {
			if ((event.ctrlKey || event.metaKey) && event.shiftKey && !event.altKey && event.key.toLowerCase() === "k") {
				event.preventDefault();
				if (this.state.open) this.close();
				else this.open({ keyboard: true });
			}
		}, true);
		this.panel.addEventListener("keydown", (event) => { if (event.key === "Escape") this.close(); });
		this.beside.addEventListener("change", () => this.layout());
		this.full.addEventListener("change", () => this.shown());

		// Desk is one page: watch its route and its forms rather than page loads.
		const changed = () => { clearTimeout(this.contextTimer); this.contextTimer = setTimeout(() => this.context(), 60); };
		frappe.router.on("change", changed);
		$(document).on("form-load form-refresh form-rename page-change", changed);
		new MutationObserver(changed).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
		this.context();
		this.resizing();
	}

	theme() {
		return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
	}

	/** Sends the open record and theme, and only when either changed. */
	context() {
		const theme = this.theme();
		this.root.dataset.theme = theme;
		if (!this.ready) return;
		const message = { type: "context", record: openRecord(this.app), theme };
		const key = JSON.stringify(message);
		if (key === this.sent) return;
		this.sent = key;
		this.send(message);
	}

	send(message) {
		this.frame?.contentWindow?.postMessage({ marco: VERSION, ...message }, this.address);
	}

	receive(event) {
		if (!this.frame || event.source !== this.frame.contentWindow || event.origin !== this.address) return;
		const data = event.data;
		if (!data || typeof data !== "object" || data.marco !== VERSION) return;
		if (data.type === "ready") {
			clearTimeout(this.timer);
			this.ready = true;
			this.failed = false;
			this.sent = "";
			this.status.hidden = true;
			this.frame.hidden = false;
			if (this.state.signOut) this.send({ type: "sign-out" });
			this.context();
			this.shown();
		} else if (data.type === "signed-out") {
			this.state.signOut = false;
			this.store();
		} else if (data.type === "close") {
			this.close();
		} else if (data.type === "toggle-size") {
			this.state.big = !this.state.big;
			this.layout();
			this.shown();
		}
	}

	shown() {
		if (!this.ready) return;
		const focus = this.state.open && this.focusFrame;
		this.focusFrame = false;
		if (focus) this.frame.focus({ preventScroll: true });
		this.send({ type: "shown", shown: this.state.open, expanded: this.state.big, expandable: !this.full.matches, focus });
	}

	/** Marco's page loads the first time the panel opens, never before. */
	load() {
		this.frame?.remove();
		this.ready = false;
		this.failed = false;
		clearTimeout(this.timer);
		if (!navigator.onLine) return this.fail(__("You’re offline"), __("I’ll open when your connection is back."));
		this.say(__("Opening Marco…"), "", null);
		const frame = document.createElement("iframe");
		frame.src = this.src;
		frame.title = __("Marco");
		frame.allow = "microphone; clipboard-write";
		frame.referrerPolicy = "no-referrer";
		frame.hidden = true;
		this.frame = frame;
		this.panel.append(frame);
		// A page that refuses this site fails silently in the browser, so waiting is the only signal.
		this.wait(READY_TIMEOUT);
		frame.addEventListener("load", () => { if (frame === this.frame && !this.ready) this.wait(LOADED_TIMEOUT); });
	}

	wait(ms) {
		clearTimeout(this.timer);
		this.timer = setTimeout(() => this.fail(
			__("I can’t open here"),
			__("Check your connection. If it keeps happening, ask your admin to add {0} under Work apps in Marco settings.", [window.location.origin])
		), ms);
	}

	fail(title, text) {
		this.failed = true;
		this.say(title, text, __("Try again"));
	}

	say(title, text, action) {
		if (this.frame) this.frame.hidden = true;
		this.status.hidden = false;
		const button = this.status.querySelector(".message button");
		this.status.querySelector("h2").textContent = title;
		this.status.querySelector("p").textContent = text;
		button.textContent = action || "";
		button.hidden = !action;
	}

	open({ restore = false, keyboard = false } = {}) {
		this.state.open = true;
		this.store();
		this.focusFrame = !restore;
		// Motion explains where the panel came from after a click. A shortcut or a reload needs none.
		this.panel.dataset.enter = String(!restore && !keyboard);
		this.panel.hidden = false;
		this.launcher.hidden = true;
		this.launcher.setAttribute("aria-expanded", "true");
		this.layout();
		if (!this.frame || this.failed) this.load();
		else this.shown();
		if (!restore && !this.ready) this.status.querySelector(".close").focus({ preventScroll: true });
	}

	close() {
		this.state.open = false;
		this.state.big = false;
		this.store();
		this.panel.hidden = true;
		this.launcher.hidden = false;
		this.launcher.setAttribute("aria-expanded", "false");
		this.layout();
		this.shown();
		this.launcher.focus({ preventScroll: true });
	}

	layout() {
		const { open, big, width } = this.state;
		const beside = open && !big && this.beside.matches;
		this.panel.style.setProperty("--width", `${width}px`);
		this.panel.dataset.over = String(open && !beside);
		this.panel.dataset.big = String(big);
		this.resizer.setAttribute("aria-valuenow", String(width));
		// Desk keeps its own scrolling and simply gets a narrower page.
		document.body.style.marginRight = beside ? `${width}px` : "";
	}

	resize(width) {
		this.state.width = clampWidth(width);
		this.layout();
	}

	resizing() {
		const grip = this.resizer;
		grip.addEventListener("pointerdown", (event) => {
			if (event.button !== 0) return;
			event.preventDefault();
			grip.setPointerCapture(event.pointerId);
			this.panel.dataset.dragging = "true";
			const move = (moved) => this.resize(window.innerWidth - moved.clientX);
			const stop = () => {
				grip.removeEventListener("pointermove", move);
				grip.removeEventListener("pointerup", stop);
				grip.removeEventListener("pointercancel", stop);
				delete this.panel.dataset.dragging;
				this.settle();
			};
			grip.addEventListener("pointermove", move);
			grip.addEventListener("pointerup", stop);
			grip.addEventListener("pointercancel", stop);
		});
		grip.addEventListener("dblclick", () => { this.resize(WIDTH.start); this.settle(); });
		grip.addEventListener("keydown", (event) => {
			const width = {
				ArrowLeft: this.state.width + WIDTH.step, ArrowRight: this.state.width - WIDTH.step,
				Home: WIDTH.min, End: WIDTH.max,
			}[event.key];
			if (width === undefined) return;
			event.preventDefault();
			this.resize(width);
			this.settle();
		});
	}

	/** Grids and charts in Desk measure themselves on window resize. */
	settle() {
		this.store();
		window.dispatchEvent(new Event("resize"));
	}
}

function clampWidth(width) {
	return Math.round(Math.min(WIDTH.max, Math.max(WIDTH.min, width)));
}

// Desk loads this script on every page. The button appears only where an admin turned it on.
$(document).on("app_ready", () => {
	if (frappe.boot?.marco && frappe.session.user !== "Guest" && !window.marco_desk) {
		window.marco_desk = new MarcoPanel(frappe.boot.marco);
	}
});
