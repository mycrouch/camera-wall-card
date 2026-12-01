/* Camera Wall Card v1.0.0 — https://github.com/mycrouch/camera-wall-card */
const CWC_VERSION = "1.0.0";
const CWC_ICON = {
  person: "M12 4a4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4",
  vehicle: "M5 11l1.5-4.5h11L19 11m-1.5 5a1.5 1.5 0 0 1-1.5-1.5 1.5 1.5 0 0 1 1.5-1.5 1.5 1.5 0 0 1 1.5 1.5 1.5 1.5 0 0 1-1.5 1.5m-11 0A1.5 1.5 0 0 1 5 14.5 1.5 1.5 0 0 1 6.5 13 1.5 1.5 0 0 1 8 14.5 1.5 1.5 0 0 1 6.5 16M18.92 6c-.2-.58-.76-1-1.42-1h-11c-.66 0-1.22.42-1.42 1L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8z",
  animal: "M8.35 3c1.18-.17 2.43 1.12 2.79 2.9.36 1.77-.29 3.35-1.47 3.53-1.17.18-2.43-1.11-2.8-2.89-.37-1.77.3-3.35 1.48-3.54m7.15 0c1.19.19 1.85 1.77 1.5 3.54-.38 1.78-1.63 3.07-2.81 2.89-1.19-.18-1.84-1.76-1.47-3.53.36-1.78 1.61-3.07 2.78-2.9M3 7.6c1.14-.49 2.69.4 3.5 1.95.76 1.58.5 3.24-.63 3.73s-2.67-.39-3.46-1.96S1.9 8.08 3 7.6m18 0c1.1.48 1.38 2.15.59 3.72s-2.33 2.45-3.46 1.96-1.39-2.15-.63-3.73C18.31 8 19.86 7.11 21 7.6m-1.67 10.78c.04.94-.68 1.98-1.54 2.37-1.79.82-3.91-.88-5.9-.88s-4.13 1.77-5.89.88c-1-.49-1.69-1.79-1.56-2.87.18-1.49 1.97-2.29 3.03-3.38 1.41-1.41 2.41-4.06 4.42-4.06 2 0 3.06 2.61 4.41 4.06 1.11 1.22 2.96 2.25 3.03 3.88",
  flood: "M6 2h12l-1 4H7zm1 6h10l-5 8zM11 18h2v4h-2zm-6.36-3.05 1.41 1.41-1.41 1.41-1.41-1.41zm14.72 0 1.41 1.41-1.41 1.41-1.41-1.41z",
  siren: "M6 6.9 3.87 4.78l1.41-1.41L7.4 5.5zM13 1v3h-2V1zm7.13 3.78L18 6.9l-1.4-1.4 2.12-2.13zM4.5 10.5v2h-3v-2zm15 0h3v2h-3zM6 20h12a2 2 0 0 1 2 2H4a2 2 0 0 1 2-2m6-15a6 6 0 0 1 6 6v8H6v-8a6 6 0 0 1 6-6",
  moon: "M12 2a9.9 9.9 0 0 0-2.62.35A8 8 0 0 1 16 10a8 8 0 0 1-8 8 8 8 0 0 1-5.65-2.35A10 10 0 1 0 12 2",
  off: "M20.84 22.73 18.11 20H3v-1l2-2v-6c0-1.14.25-2.21.71-3.17L1.11 3.27 2.39 2 22.11 21.72zM19 15.8V11c0-3.08-1.64-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68c-.61.14-1.19.36-1.72.65zM12 23a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2",
};
const CWC_TYPES = [["person", "Person", "#e5533d"], ["vehicle", "Vehicle", "#3d7fd9"], ["animal", "Animal", "#f0a400"]];

function cwcAgo(ms) {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60), r = m % 60;
  if (h < 6 && r) return `${h} h ${r} m ago`;
  if (h < 48) return `${h} h ago`;
  return `${Math.floor(h / 24)} d ago`;
}
function cwcHour(d) { const h = d.getHours(); return h === 0 ? "12am" : h === 12 ? "12pm" : h < 12 ? `${h}am` : `${h - 12}pm`; }

class CameraWallCard extends HTMLElement {
  static getConfigElement() { return document.createElement("camera-wall-card-editor"); }
  static getStubConfig(hass) {
    const cams = Object.keys(hass.states).filter(e => e.startsWith("camera.")).slice(0, 4);
    return { title: "Cameras", cameras: cams.map(c => ({ camera: c })) };
  }
  setConfig(config) {
    if (!Array.isArray(config.cameras) || !config.cameras.length) throw new Error("cameras is required");
    this._config = { hours: 24, refresh: 10, hero: "latest", siren_seconds: 30, hold_ms: 1000, ...config };
    this._built = false;
    this._lastKey = null;
    this._events = null;
    if (this._hass) this.hass = this._hass;
  }
  getCardSize() { return 14; }
  getGridOptions() { return { columns: "full", rows: "auto", min_columns: 6 }; }
  connectedCallback() {
    clearInterval(this._timer);
    this._timer = setInterval(() => { this._snap(); this._tick(); }, Math.max(3, (this._config && this._config.refresh) || 10) * 1000);
    if (this._built) { this._snap(); this._fetch(); }
  }
  disconnectedCallback() { clearInterval(this._timer); }

  _st(id) { return id && this._hass ? this._hass.states[id] : undefined; }
  _on(id) { const s = this._st(id); return !!s && s.state === "on"; }
  _cams() { return this._config.cameras.filter(c => c && c.camera); }
  _name(c) { const s = this._st(c.camera); return c.name || (s && s.attributes.friendly_name) || c.camera; }
  _call(domain, service, data) { this._hass.callService(domain, service, data); }
  _more(id) {
    if (!id) return;
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId: id };
    this.dispatchEvent(ev);
  }
  _nav(path) {
    if (!path) return;
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { bubbles: true, composed: true }));
  }
  _ic(k, style = "") { return `<svg viewBox="0 0 24 24"${style ? ` style="${style}"` : ""}><path fill="currentColor" d="${CWC_ICON[k]}"/></svg>`; }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (!this._built) { this._build(); this._built = true; this._snap(); this._fetch(); }
    const n = this._config.nvr || {};
    const ids = [n.record, n.push, n.storage, n.firmware];
    this._cams().forEach(c => ids.push(c.camera, c.person, c.vehicle, c.animal, c.floodlight, c.day_night, c.siren));
    const key = JSON.stringify(ids.map(id => { const s = this._st(id); return s ? s.state : null; }));
    if (key !== this._lastKey) { this._lastKey = key; this._live(); this._render(); }
    if (Date.now() - (this._fetchedAt || 0) > 5 * 60 * 1000) this._fetch();
  }

  // record live "on" transitions so ticks and last-seen update without refetching
  _live() {
    if (!this._events) return;
    this._prev = this._prev || {};
    this._cams().forEach((c, i) => CWC_TYPES.forEach(([t]) => {
      const id = c[t]; if (!id) return;
      const on = this._on(id);
      if (on && this._prev[id] === false) {
        const s = this._st(id);
        this._events[i].push({ t, ms: new Date(s.last_changed).getTime() });
      }
      this._prev[id] = on;
    }));
  }

  async _fetch() {
    this._fetchedAt = Date.now();
    const cams = this._cams();
    const ids = [];
    cams.forEach(c => CWC_TYPES.forEach(([t]) => { if (c[t]) ids.push(c[t]); }));
    if (!ids.length) { this._events = cams.map(() => []); this._render(); return; }
    const start = new Date(Date.now() - this._config.hours * 3600000);
    try {
      const r = await this._hass.callWS({ type: "history/history_during_period", start_time: start.toISOString(), entity_ids: ids,
        minimal_response: true, no_attributes: true, significant_changes_only: false });
      const ev = cams.map(() => []);
      cams.forEach((c, i) => CWC_TYPES.forEach(([t]) => {
        const rows = c[t] && r[c[t]] || [];
        let prev = null;
        rows.forEach((row, k) => {
          const s = row.s, ms = (row.lu || row.lc) * 1000;
          // the first row is the state at the window start, not a detection unless it changed
          if (s === "on" && prev !== "on" && !(k === 0 && ms <= start.getTime() + 1000)) ev[i].push({ t, ms });
          prev = s;
        });
      }));
      this._events = ev;
      this._prev = {};
      cams.forEach(c => CWC_TYPES.forEach(([t]) => { if (c[t]) this._prev[c[t]] = this._on(c[t]); }));
    } catch (e) { this._events = this._events || cams.map(() => []); }
    this._render();
  }

  _build() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      :host{display:block}
      ha-card{display:block;container-type:inline-size;padding:14px 16px 16px;color:var(--primary-text-color,#212121)}
      button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
      .head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
      .t{font-size:16px}
      .chips{display:flex;gap:6px;flex-wrap:wrap}
      .chip{font-size:11.5px;padding:4px 10px;border-radius:999px;background:rgba(127,127,127,.08);color:var(--secondary-text-color,#555);display:flex;align-items:center;gap:5px;white-space:nowrap}
      .chip.ok{background:rgba(46,157,91,.12);color:#1f7a45}.chip.red{background:rgba(229,83,61,.12);color:#b8392a}.chip.warn{background:rgba(240,164,0,.15);color:#8a5a00}
      .chip i{width:7px;height:7px;border-radius:50%;background:currentColor;display:inline-block}
      .chip svg{width:14px;height:14px}
      .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px;grid-auto-flow:dense}
      .tile{position:relative;border-radius:12px;overflow:hidden;aspect-ratio:16/9;background:#1c1f24;touch-action:manipulation}
      .tile.hero{grid-column:span 2;grid-row:span 2;aspect-ratio:auto;min-height:100%}
      .tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
      .tile .offl{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.6);font-size:12px}
      .tile.alert{box-shadow:inset 0 0 0 3px #e5533d}
      .ov{position:absolute;left:0;right:0;bottom:0;padding:22px 10px 8px;background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff;display:flex;justify-content:space-between;align-items:flex-end;gap:6px}
      .ov .n{font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ov .s{font-size:11px;opacity:.85;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .ov>div:first-child{min-width:0}
      .top{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;align-items:center;pointer-events:none}
      .rec{font-size:10px;color:#fff;background:rgba(0,0,0,.45);border-radius:999px;padding:2px 7px;display:flex;align-items:center;gap:4px}
      .rec i{width:6px;height:6px;border-radius:50%;background:#e5533d}
      .rec i.no{background:#9aa0a6}
      .det{display:flex;gap:4px}
      .det span{width:22px;height:22px;border-radius:50%;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.45)}
      .det span.on{color:#fff}
      .det span.on.person{background:#e5533d}.det span.on.vehicle{background:#3d7fd9}.det span.on.animal{background:#f0a400}
      .det svg{width:14px;height:14px}
      .btns{display:flex;gap:5px;flex:none}
      .btns button{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.18);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;color:#fff;position:relative;touch-action:none}
      .btns button.amber{background:#f0a400}
      .btns button.red{background:#e5533d}
      .btns svg{width:16px;height:16px}
      .btns svg.ring{position:absolute;inset:-3px;width:36px;height:36px;pointer-events:none}
      .btns svg.ring circle{transition:stroke-dashoffset 0s}
      .btns button.holding svg.ring circle{transition:stroke-dashoffset var(--hold,1000ms) linear;stroke-dashoffset:0!important}
      .nvr{display:grid;grid-template-columns:1fr 1fr;gap:8px;grid-column:span 2;order:999}
      .nb{background:rgba(127,127,127,.06);border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;justify-content:center;min-width:0}
      .nb.tog{flex-direction:row;justify-content:space-between;align-items:center;gap:8px}
      .nb .k{font-size:11.5px;color:var(--secondary-text-color,#727272)}.nb .v{font-size:15px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .nb .tr{height:5px;border-radius:3px;background:rgba(127,127,127,.15);margin-top:6px;overflow:hidden}.nb .tr b{display:block;height:100%;background:#8e44ad}
      .sw{width:32px;height:18px;border-radius:9px;background:#c9cdd2;position:relative;flex:none;transition:background .2s}
      .sw::after{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .2s}
      .sw.on{background:#2e9d5b}.sw.on::after{left:16px}
      .sec{font-size:12px;color:var(--secondary-text-color,#727272);margin:16px 2px 8px;display:flex;justify-content:space-between}
      .tl,.axis{display:grid;grid-template-columns:92px minmax(0,1fr) 130px;gap:10px;align-items:center;padding:4px 2px;font-size:12.5px;width:100%}
      .axis{font-size:10.5px;color:var(--secondary-text-color,#999);padding:0 2px}
      .axis .ax{position:relative;height:13px}.axis .ax span{position:absolute;transform:translateX(-50%);white-space:nowrap}
      .tl .bar{position:relative;height:18px;border-radius:5px;background:rgba(127,127,127,.08);overflow:hidden}
      .tl .bar b{position:absolute;top:3px;bottom:3px;width:2px;border-radius:1px}
      .tl .cnt{display:flex;gap:8px;justify-content:flex-end;color:var(--secondary-text-color,#555);font-size:11.5px}
      .tl .cnt span{display:flex;align-items:center;gap:3px}
      .tl .cnt svg{width:13px;height:13px}
      .tl .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .ov .s .ss{display:none}
      [hidden]{display:none!important}
      @container (max-width:700px){
        .grid{grid-template-columns:1fr 1fr}
        .tile.hero{grid-column:span 2;grid-row:auto;aspect-ratio:16/9}
        .tl,.axis{grid-template-columns:72px minmax(0,1fr) 54px}
        .tl .cnt span:nth-child(n+2){display:none}
        .ov .s .sl{display:none}.ov .s .ss{display:inline}.btns button{width:28px;height:28px}
      }
    </style>
    <ha-card>
      <div class="head"><span class="t" id="title"></span><div class="chips" id="chips"></div></div>
      <div class="grid" id="grid"></div>
      <div class="sec"><span id="hl"></span><span id="hr">tap a row for history</span></div>
      <div class="axis"><span></span><div class="ax" id="ax"></div><span></span></div>
      <div id="tls"></div>
    </ha-card>`;
    this._root = root;
    const $ = (id) => root.getElementById(id);
    this._$ = $;
    const c = this._config;
    $("title").textContent = c.title || "Cameras";
    $("hl").textContent = `Last ${c.hours} hours`;

    const grid = $("grid");
    this._tiles = this._cams().map((cam, i) => {
      const el = document.createElement("div");
      el.className = "tile";
      el.innerHTML = `<img alt=""><div class="offl" hidden>Offline</div>
        <div class="top"><span class="rec"><i></i>REC<span class="dn"></span></span><span class="det">${CWC_TYPES.filter(([t]) => cam[t]).map(([t]) => `<span class="${t}">${this._ic(t)}</span>`).join("")}</span></div>
        <div class="ov"><div><div class="n"></div><div class="s"><span class="sl"></span><span class="ss"></span></div></div><div class="btns">
          ${cam.floodlight ? `<button class="fl" title="Floodlight">${this._ic("flood")}</button>` : ""}
          ${cam.siren ? `<button class="sr" title="Hold to sound siren" style="--hold:${c.hold_ms}ms"><svg class="ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="none" stroke="#e5533d" stroke-width="3" stroke-dasharray="101" stroke-dashoffset="101" transform="rotate(-90 18 18)" stroke-linecap="round"/></svg>${this._ic("siren")}</button>` : ""}
        </div></div>`;
      const img = el.querySelector("img");
      img.addEventListener("error", () => { img.hidden = true; el.querySelector(".offl").hidden = false; });
      img.addEventListener("load", () => { img.hidden = false; el.querySelector(".offl").hidden = true; });
      // tap = live view, hold = settings page
      let ht = null, held = false;
      el.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".btns")) return;
        held = false;
        ht = setTimeout(() => { held = true; ht = null; if (cam.settings_path) this._nav(cam.settings_path); else this._more(cam.camera); }, 600);
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach(ev => el.addEventListener(ev, () => { clearTimeout(ht); ht = null; }));
      el.addEventListener("click", (e) => { if (e.target.closest(".btns") || held) return; this._more(cam.camera); });
      const fl = el.querySelector(".fl");
      if (fl) fl.addEventListener("click", (e) => { e.stopPropagation(); this._call("light", "toggle", { entity_id: cam.floodlight }); });
      const sr = el.querySelector(".sr");
      if (sr) {
        let t = null;
        const cancel = () => { clearTimeout(t); t = null; sr.classList.remove("holding"); };
        sr.addEventListener("pointerdown", (e) => {
          e.preventDefault(); e.stopPropagation();
          sr.classList.add("holding");
          t = setTimeout(() => {
            t = null; sr.classList.remove("holding");
            const s = this._st(cam.siren);
            if (s && s.state === "on") this._call("siren", "turn_off", { entity_id: cam.siren });
            else this._call("siren", "turn_on", { entity_id: cam.siren, duration: c.siren_seconds });
          }, c.hold_ms);
        });
        ["pointerup", "pointerleave", "pointercancel"].forEach(ev => sr.addEventListener(ev, cancel));
        sr.addEventListener("click", (e) => e.stopPropagation());
        sr.addEventListener("contextmenu", (e) => e.preventDefault());
      }
      grid.appendChild(el);
      return el;
    });

    // recorder block sits in the grid so it fills the gap beside the last tiles
    const n = c.nvr || {};
    const nb = [];
    if (n.storage) nb.push(`<button class="nb" data-more="${n.storage}"><div class="k">Disk</div><div class="v" id="disk"></div><div class="tr"><b id="diskb"></b></div></button>`);
    if (n.record) nb.push(`<button class="nb tog" data-tog="${n.record}"><div style="min-width:0"><div class="k">Record</div><div class="v" id="recv"></div></div><span class="sw" id="recs"></span></button>`);
    if (n.push) nb.push(`<button class="nb tog" data-tog="${n.push}"><div style="min-width:0"><div class="k">Push alerts</div><div class="v" id="pushv"></div></div><span class="sw" id="pushs"></span></button>`);
    if (n.firmware) nb.push(`<button class="nb" data-more="${n.firmware}"><div class="k">Firmware</div><div class="v" id="fw"></div></button>`);
    if (nb.length) {
      const box = document.createElement("div");
      box.className = "nvr";
      box.innerHTML = nb.join("");
      box.querySelectorAll("[data-more]").forEach(b => b.addEventListener("click", () => this._more(b.dataset.more)));
      box.querySelectorAll("[data-tog]").forEach(b => b.addEventListener("click", () => this._call("switch", "toggle", { entity_id: b.dataset.tog })));
      grid.appendChild(box);
    }

    // timelines
    const tls = $("tls");
    this._rows = this._cams().map(cam => {
      const r = document.createElement("button");
      r.className = "tl";
      r.innerHTML = `<span class="nm"></span><span class="bar"></span><span class="cnt"></span>`;
      r.querySelector(".nm").textContent = this._name(cam);
      r.addEventListener("click", () => { if (cam.clips_path) this._nav(cam.clips_path); else this._more(cam.person || cam.camera); });
      tls.appendChild(r);
      return r;
    });
    if (this._cams().some(cam => cam.clips_path)) $("hr").textContent = "tap a row for clips";
  }

  _snap() {
    if (!this._tiles || !this._hass) return;
    this._cams().forEach((cam, i) => {
      const el = this._tiles[i], s = this._st(cam.camera), img = el.querySelector("img");
      if (!s || s.state === "unavailable" || !s.attributes.entity_picture) { img.hidden = true; el.querySelector(".offl").hidden = false; return; }
      const url = s.attributes.entity_picture;
      // pre-load so the tile never flashes blank between frames
      const pre = new Image();
      pre.onload = () => { img.src = pre.src; };
      pre.onerror = () => { img.hidden = true; el.querySelector(".offl").hidden = false; };
      pre.src = url.startsWith("data:") ? url : `${url}${url.includes("?") ? "&" : "?"}t=${Date.now()}`;
    });
  }
  _tick() { if (this._root) this._render(true); }

  _lastFor(i) {
    const ev = (this._events && this._events[i]) || [];
    let best = null;
    ev.forEach(e => { if (!best || e.ms > best.ms) best = e; });
    return best;
  }

  _render(timeOnly) {
    if (!this._root) return;
    const $ = this._$, c = this._config, cams = this._cams();
    const now = Date.now(), span = c.hours * 3600000, start = now - span;

    // which camera is the hero
    let hero = 0;
    if (c.hero && c.hero !== "latest") {
      const k = cams.findIndex(cam => cam.camera === c.hero || cam.name === c.hero);
      if (k >= 0) hero = k;
    } else {
      const liveP = cams.findIndex(cam => this._on(cam.person));
      if (liveP >= 0) hero = liveP;
      else {
        let bestMs = -1;
        cams.forEach((cam, i) => { const l = this._lastFor(i); if (l && l.ms > bestMs) { bestMs = l.ms; hero = i; } });
      }
    }

    const people = [];
    let online = 0;
    cams.forEach((cam, i) => {
      const el = this._tiles[i], s = this._st(cam.camera);
      const up = !!s && s.state !== "unavailable";
      if (up) online++;
      el.classList.toggle("hero", i === hero);
      el.style.order = i === hero ? -1 : i;
      const liveTypes = CWC_TYPES.filter(([t]) => this._on(cam[t]));
      el.classList.toggle("alert", this._on(cam.person));
      if (this._on(cam.person)) people.push(this._name(cam));
      if (!timeOnly) {
        el.querySelectorAll(".det span").forEach(sp => sp.classList.toggle("on", this._on(cam[sp.className.split(" ")[0]])));
        const rec = this._st(cam.record);
        el.querySelector(".rec").hidden = !cam.record && !(c.nvr && c.nvr.record);
        el.querySelector(".rec i").classList.toggle("no", rec ? rec.state !== "on" : (c.nvr && c.nvr.record ? !this._on(c.nvr.record) : false));
        const dn = this._st(cam.day_night);
        el.querySelector(".dn").innerHTML = dn && dn.state === "night" ? this._ic("moon", "width:11px;height:11px") : "";
        const fl = el.querySelector(".fl");
        if (fl) fl.classList.toggle("amber", this._on(cam.floodlight));
        const sr = el.querySelector(".sr");
        if (sr) sr.classList.toggle("red", this._on(cam.siren));
      }
      el.querySelector(".n").textContent = `${this._name(cam)}${liveTypes.length ? ` · ${liveTypes[0][1]} now` : ""}`;
      const last = this._lastFor(i);
      const lbl = last ? CWC_TYPES.find(x => x[0] === last.t)[1] : "";
      el.querySelector(".sl").textContent = !up ? "Offline" : last ? `${lbl} · ${cwcAgo(last.ms)}` : this._events ? "No detections" : "";
      el.querySelector(".ss").textContent = !up ? "Offline" : last ? `${lbl} ${cwcAgo(last.ms).replace(" min ago", "m").replace(" h ago", "h").replace(" d ago", "d").replace(/ h (\d+) m ago/, "h")}` : this._events ? "Quiet" : "";
    });

    // header chips
    const ch = [];
    if (people.length) ch.push(`<span class="chip red">${this._ic("person")}Person at ${people.slice(0, 2).join(", ")}${people.length > 2 ? ` +${people.length - 2}` : ""}</span>`);
    ch.push(`<span class="chip ${online === cams.length ? "ok" : "warn"}"><i></i>${online} of ${cams.length} online</span>`);
    const n = c.nvr || {};
    if (n.record) ch.push(`<span class="chip ${this._on(n.record) ? "ok" : "red"}"><i></i>${this._on(n.record) ? "Recording" : "Not recording"}</span>`);
    const sirens = cams.map(cam => cam.siren).filter(Boolean);
    if (sirens.length) {
      const anyOn = sirens.some(id => this._on(id));
      ch.push(`<button class="chip ${anyOn ? "red" : ""}" id="sirensoff">${this._ic(anyOn ? "siren" : "off")}${anyOn ? "Silence sirens" : "All sirens off"}</button>`);
    }
    const chips = $("chips");
    const html = ch.join("");
    if (html !== this._chipsHtml) {
      this._chipsHtml = html;
      chips.innerHTML = html;
      const so = chips.querySelector("#sirensoff");
      if (so) so.addEventListener("click", () => this._call("siren", "turn_off", { entity_id: sirens }));
    }

    // recorder
    const root = this._root;
    const g = (id) => root.getElementById(id);
    if (n.storage && g("disk")) {
      const v = parseFloat((this._st(n.storage) || {}).state);
      g("disk").textContent = isNaN(v) ? "—" : `${v.toFixed(1)}%${v >= 95 ? " · overwriting" : ""}`;
      g("diskb").style.width = `${isNaN(v) ? 0 : Math.min(100, v)}%`;
    }
    if (n.record && g("recv")) { const on = this._on(n.record); g("recv").textContent = on ? "On" : "Off"; g("recs").classList.toggle("on", on); }
    if (n.push && g("pushv")) { const on = this._on(n.push); g("pushv").textContent = on ? "On" : "Off"; g("pushs").classList.toggle("on", on); }
    if (n.firmware && g("fw")) { const s = this._st(n.firmware); g("fw").textContent = !s ? "—" : s.state === "on" ? "Update available" : "Up to date"; }

    // axis
    const ax = $("ax");
    const marks = [];
    const step = c.hours <= 24 ? 6 : 24;
    const first = new Date(start); first.setMinutes(0, 0, 0); first.setHours(first.getHours() + 1);
    for (let d = new Date(first); d.getTime() < now - 3600000; d.setHours(d.getHours() + 1)) {
      if (d.getHours() % step === 1 % step || (step === 24 && d.getHours() === 0)) marks.push([(d.getTime() - start) / span * 100, step === 24 ? d.toLocaleDateString(undefined, { weekday: "short" }) : cwcHour(d)]);
    }
    marks.push([100, "now"]);
    ax.innerHTML = marks.map(([p, l]) => `<span style="left:${Math.min(97, Math.max(3, p)).toFixed(1)}%">${l}</span>`).join("");

    // timelines
    cams.forEach((cam, i) => {
      const row = this._rows[i];
      const ev = ((this._events && this._events[i]) || []).filter(e => e.ms >= start);
      const order = { vehicle: 0, animal: 1, person: 2 };
      row.querySelector(".bar").innerHTML = ev.slice().sort((a, b) => order[a.t] - order[b.t])
        .map(e => `<b style="left:${((e.ms - start) / span * 100).toFixed(2)}%;background:${CWC_TYPES.find(x => x[0] === e.t)[2]}"></b>`).join("");
      row.querySelector(".cnt").innerHTML = CWC_TYPES.filter(([t]) => cam[t] && (t === "person" || ev.some(e => e.t === t)))
        .map(([t]) => `<span>${this._ic(t)}${this._events ? ev.filter(e => e.t === t).length : "…"}</span>`).join("");
    });
  }
}

const CWC_LABELS = { title: "Title", hours: "Timeline hours", refresh: "Snapshot refresh (s)", hero: "Big tile (latest or camera entity)", siren_seconds: "Siren seconds", hold_ms: "Siren hold (ms)",
  name: "Name", camera: "Camera", person: "Person sensor", vehicle: "Vehicle sensor", animal: "Animal sensor", floodlight: "Floodlight", siren: "Siren", record: "Record switch", day_night: "Day/night sensor", settings_path: "Hold opens (path)", clips_path: "Timeline opens (path)",
  storage: "Disk usage sensor", push: "Push alerts switch", firmware: "Firmware update" };
const CWC_CAM_SCHEMA = [
  { name: "", type: "grid", schema: [{ name: "name", selector: { text: {} } }, { name: "camera", selector: { entity: { domain: "camera" } } },
    { name: "person", selector: { entity: { domain: "binary_sensor" } } }, { name: "vehicle", selector: { entity: { domain: "binary_sensor" } } },
    { name: "animal", selector: { entity: { domain: "binary_sensor" } } }, { name: "floodlight", selector: { entity: { domain: "light" } } },
    { name: "siren", selector: { entity: { domain: "siren" } } }, { name: "record", selector: { entity: { domain: "switch" } } },
    { name: "day_night", selector: { entity: { domain: "sensor" } } }, { name: "settings_path", selector: { text: {} } }, { name: "clips_path", selector: { text: {} } }] },
];

class CameraWallCardEditor extends HTMLElement {
  setConfig(config) {
    const norm = JSON.stringify({ ...config, type: undefined });
    if (norm === this._norm) return;
    this._norm = norm;
    this._config = { ...config };
    this._render();
  }
  set hass(hass) { this._hass = hass; (this._forms || []).forEach(f => (f.hass = hass)); }
  _emit() {
    const out = { ...this._config, type: this._config.type || "custom:camera-wall-card" };
    this._norm = JSON.stringify({ ...out, type: undefined });
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
  }
  _clean(o) { const n = { ...o }; Object.keys(n).forEach(k => { if (n[k] === "" || n[k] == null) delete n[k]; }); return n; }
  _form(schema, data, cb) {
    const f = document.createElement("ha-form");
    f.computeLabel = (s) => CWC_LABELS[s.name] || s.name;
    f.schema = schema; f.data = data; f.hass = this._hass;
    f.addEventListener("value-changed", (e) => cb(this._clean(e.detail.value)));
    this._forms.push(f);
    return f;
  }
  _box(title, body, ctl) {
    const box = document.createElement("details");
    box.style.cssText = "border:1px solid var(--divider-color);border-radius:12px;padding:8px 12px;margin-top:10px";
    const s = document.createElement("summary");
    s.style.cssText = "cursor:pointer;display:flex;justify-content:space-between;align-items:center";
    const t = document.createElement("span"); t.textContent = title; s.appendChild(t);
    if (ctl) s.appendChild(ctl);
    box.appendChild(s); box.appendChild(body);
    return box;
  }
  _render() {
    this.innerHTML = ""; this._forms = [];
    this.appendChild(this._form([{ name: "title", selector: { text: {} } }, { name: "", type: "grid", schema: [
      { name: "hours", selector: { number: { mode: "box", min: 1, max: 168 } } }, { name: "refresh", selector: { number: { mode: "box", min: 3, max: 120 } } },
      { name: "hero", selector: { text: {} } }, { name: "siren_seconds", selector: { number: { mode: "box", min: 5, max: 300 } } }] }],
      { hours: 24, refresh: 10, hero: "latest", siren_seconds: 30, ...this._config }, (v) => { this._config = { ...this._config, ...v }; this._emit(); }));
    this.appendChild(this._box("Recorder", this._form([{ name: "", type: "grid", schema: [
      { name: "storage", selector: { entity: { domain: "sensor" } } }, { name: "record", selector: { entity: { domain: "switch" } } },
      { name: "push", selector: { entity: { domain: "switch" } } }, { name: "firmware", selector: { entity: { domain: "update" } } }] }],
      this._config.nvr || {}, (v) => { this._config.nvr = v; this._emit(); })));
    (this._config.cameras || []).forEach((cam, i) => {
      const ctl = document.createElement("span");
      const mk = (t, fn) => { const b = document.createElement("mwc-button"); b.textContent = t; b.addEventListener("click", (e) => { e.preventDefault(); fn(); }); ctl.appendChild(b); };
      if (i > 0) mk("↑", () => { const a = [...this._config.cameras]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; this._config.cameras = a; this._emit(); this._render(); });
      mk("Remove", () => { this._config.cameras = this._config.cameras.filter((_, j) => j !== i); this._emit(); this._render(); });
      this.appendChild(this._box(cam.name || cam.camera || "New camera", this._form(CWC_CAM_SCHEMA, cam, (v) => { this._config.cameras = this._config.cameras.map((x, j) => (j === i ? v : x)); this._emit(); }), ctl));
    });
    const add = document.createElement("mwc-button");
    add.textContent = "Add camera"; add.style.marginTop = "8px";
    add.addEventListener("click", () => { this._config.cameras = [...(this._config.cameras || []), {}]; this._emit(); this._render(); });
    this.appendChild(add);
  }
}

if (!customElements.get("camera-wall-card")) customElements.define("camera-wall-card", CameraWallCard);
if (!customElements.get("camera-wall-card-editor")) customElements.define("camera-wall-card-editor", CameraWallCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.find(c => c.type === "camera-wall-card")) {
  window.customCards.push({
    type: "camera-wall-card",
    name: "Camera Wall Card",
    description: "All your cameras as live tiles with AI detections, floodlights and sirens, a 24-hour detection timeline and recorder status.",
    preview: false,
    documentationURL: "https://github.com/mycrouch/camera-wall-card",
  });
}
console.info(`%c CAMERA-WALL-CARD %c v${CWC_VERSION} `, "background:#2b2f35;color:#fff", "background:#8e44ad;color:#fff");
