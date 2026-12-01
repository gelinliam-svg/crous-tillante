import React, { useEffect } from "react";

const I = {
  home: ["M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"],
  cart: ["M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8L21 8H6.2", "c:9,20,1.4", "c:18,20,1.4"],
  leaf: ["M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z", "M2 21c0-3 1.9-5.4 5.1-6"],
  users: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "c:9,7,4", "M22 21v-2a4 4 0 0 0-3-3.9", "M16 3.1a4 4 0 0 1 0 7.8"],
  user: ["c:12,8,4", "M4 21a8 8 0 0 1 16 0"],
  scan: ["M3 7V5a2 2 0 0 1 2-2h2", "M17 3h2a2 2 0 0 1 2 2v2", "M21 17v2a2 2 0 0 1-2 2h-2", "M7 21H5a2 2 0 0 1-2-2v-2", "M7 12h10"],
  barcode: ["M3 5v14", "M6 5v14", "M10 5v14", "M13 5v14", "M17 5v14", "M21 5v14"],
  search: ["c:11,11,7", "m21 21-4.3-4.3"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  check: ["M20 6 9 17l-5-5"],
  x: ["M18 6 6 18", "M6 6l12 12"],
  right: ["m9 18 6-6-6-6"],
  left: ["m15 18-6-6 6-6"],
  pin: ["M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z", "c:12,10,3"],
  clock: ["c:12,12,9", "M12 7v5l3 2"],
  ticket: ["M3 9a3 3 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z", "M14 5v2", "M14 11v2", "M14 17v2"],
  list: ["M8 6h13", "M8 12h13", "M8 18h13", "M3 6h.01", "M3 12h.01", "M3 18h.01"],
  sliders: ["M4 21v-7", "M4 10V3", "M12 21v-9", "M12 8V3", "M20 21v-5", "M20 12V3", "M1 14h6", "M9 8h6", "M17 16h6"],
  trash: ["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6"],
  edit: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"],
  up: ["m18 15-6-6-6 6"],
  down: ["m6 9 6 6 6-6"],
  star: ["m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"],
  shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", "m9 12 2 2 4-4"],
  flag: ["M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z", "M4 22v-7"],
  msg: ["M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"],
  send: ["m22 2-7 20-4-9-9-4Z", "M22 2 11 13"],
  camera: ["M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z", "c:12,13,3.5"],
  map: ["M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z", "M9 4v14", "M15 6v14"],
  wallet: ["M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5"],
  alert: ["M12 9v4", "M12 17h.01", "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"],
  info: ["c:12,12,9", "M12 16v-4", "M12 8h.01"],
  trend: ["M3 17l6-6 4 4 8-8", "M15 7h6v6"],
  store: ["M3 9l1.5-5h15L21 9", "M4 9v11h16V9", "M3 9h18", "M9 20v-6h6v6"],
  refresh: ["M3 12a9 9 0 0 1 15-6.7L21 8", "M21 3v5h-5", "M21 12a9 9 0 0 1-15 6.7L3 16", "M3 21v-5h5"],
  image: ["M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "c:9,9,2", "m21 15-5-5L5 21"],
  qr: ["M3 3h7v7H3z", "M14 3h7v7h-7z", "M3 14h7v7H3z", "M14 14h3v3h-3z", "M18 18h3v3h-3z"],
  chart: ["M3 3v18h18", "M7 16v-5", "M12 16V8", "M17 16v-3"],
  utensils: ["M3 2v7a2 2 0 0 0 2 2 2 2 0 0 0 2-2V2", "M5 11v11", "M19 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3v7"],
  text: ["M4 20 10 4h2l6 16", "M7 14h8"],
  play: ["m6 3 14 9-14 9z"],
  euro: ["M18 7a6 6 0 1 0 0 10", "M4 10h10", "M4 14h10"],
  flash: ["M13 2 3 14h9l-1 8 10-12h-9z"],
};
export function Icon({ n, s = 22, w = 2, style, title }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden={title ? undefined : true} role={title ? "img" : undefined}>
      {title && <title>{title}</title>}
      {(I[n] || []).map((d, i) => {
        if (d.startsWith("c:")) {
          const [cx, cy, r] = d.slice(2).split(",");
          return <circle key={i} cx={cx} cy={cy} r={r} />;
        }
        return <path key={i} d={d} />;
      })}
    </svg>
  );
}

// Illustrations culinaires (pas de photo distante possible dans le prototype)
const BG = { pain: "#F3DCC8", viennoiserie: "#F6E3C6", legumes: "#E3EBD3", sandwich: "#F2E6D6", plat: "#EADFD3", wok: "#F1D9C9", epicerie: "#ECE2D2", lasagnes: "#F3D7C9", quiche: "#F5E7C8", curry: "#F4DFC4", pommes: "#E6EDD7", riz: "#EFE6D8", pates: "#F5E6C8", oeufs: "#EFE5D6", yaourt: "#E9EEF3" };
export function FoodArt({ kind, photo, style, className = "art" }) {
  if (photo) return <div className={className} style={{ ...style, backgroundImage: `url(${photo})`, backgroundSize: "cover", backgroundPosition: "center" }} role="img" aria-label="Photo du plat" />;
  const k = BG[kind] ? kind : "plat";
  return (
    <div className={className} style={{ background: BG[k], ...style }}>
      <svg viewBox="0 0 160 110" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ width: "100%", height: "100%", display: "block" }}>
        <ellipse cx="80" cy="96" rx="58" ry="7" fill="#000" opacity=".07" />
        {ART[k]}
      </svg>
    </div>
  );
}
const plate = <g><ellipse cx="80" cy="66" rx="56" ry="30" fill="#fff" /><ellipse cx="80" cy="64" rx="42" ry="21" fill="#F7F3EC" /></g>;
const ART = {
  pain: <g><g transform="rotate(-18 80 60)"><rect x="22" y="44" width="118" height="26" rx="13" fill="#D79A55" /><rect x="22" y="44" width="118" height="10" rx="5" fill="#E8B676" />{[44, 66, 88, 110].map((x) => <path key={x} d={`M${x} 50q8 4 14 0`} stroke="#A86A2E" strokeWidth="3" fill="none" strokeLinecap="round" />)}</g><ellipse cx="112" cy="74" rx="30" ry="20" fill="#C98544" /><path d="M96 70q16-10 32 0" stroke="#A86A2E" strokeWidth="3" fill="none" strokeLinecap="round" /></g>,
  viennoiserie: <g><path d="M30 74q10-36 44-38 34 2 44 38-12-10-22-12-6 14-22 14t-22-14q-10 2-22 12z" fill="#E0A458" /><path d="M58 50q8 8 16 26M90 50q-8 8-16 26" stroke="#B57630" strokeWidth="3" fill="none" /><rect x="98" y="58" width="44" height="28" rx="6" fill="#D49450" /><rect x="104" y="66" width="32" height="5" rx="2" fill="#5B3420" /><rect x="104" y="75" width="32" height="5" rx="2" fill="#5B3420" /></g>,
  legumes: <g><path d="M24 58h112l-12 34H36z" fill="#B98A57" /><path d="M24 58h112" stroke="#8E6538" strokeWidth="4" /><circle cx="56" cy="48" r="16" fill="#D8432B" /><path d="M52 33q4-4 8 0" stroke="#3F7A2E" strokeWidth="3" fill="none" /><circle cx="86" cy="46" r="14" fill="#8DBA3E" /><path d="M100 54l30-30" stroke="#E98A2A" strokeWidth="10" strokeLinecap="round" /><path d="M130 24l6-8M128 22l2-10" stroke="#3F7A2E" strokeWidth="3" strokeLinecap="round" /><circle cx="112" cy="52" r="10" fill="#F2B632" /></g>,
  sandwich: <g><path d="M28 78 64 30l36 48z" fill="#EBC98F" /><path d="M34 74 64 36l30 38z" fill="#F7E6C4" /><path d="M36 70h56" stroke="#79A53A" strokeWidth="5" /><path d="M40 64h48" stroke="#D8432B" strokeWidth="4" /><rect x="96" y="50" width="46" height="34" rx="8" fill="#fff" stroke="#DDD3C4" /><circle cx="110" cy="64" r="6" fill="#8DBA3E" /><circle cx="124" cy="68" r="5" fill="#D8432B" /><circle cx="118" cy="74" r="4" fill="#F2B632" /></g>,
  plat: <g>{plate}<ellipse cx="66" cy="62" rx="18" ry="11" fill="#F6EFE2" /><ellipse cx="96" cy="60" rx="16" ry="10" fill="#9A5A35" /><circle cx="82" cy="72" r="6" fill="#79A53A" /><circle cx="92" cy="74" r="5" fill="#79A53A" /><circle cx="74" cy="74" r="4" fill="#E98A2A" /></g>,
  wok: <g><path d="M48 38h64l-8 54H56z" fill="#fff" stroke="#DDD3C4" strokeWidth="2" /><path d="M48 38l10-14h44l10 14" fill="#F4ECE0" stroke="#DDD3C4" strokeWidth="2" /><path d="M58 50q10 8 22 0t22 0M58 60q10 8 22 0t22 0" stroke="#E0A458" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="72" cy="72" r="5" fill="#79A53A" /><circle cx="90" cy="74" r="5" fill="#D8432B" /><path d="M112 22l26-14M116 28l26-12" stroke="#8E6538" strokeWidth="3" strokeLinecap="round" /></g>,
  epicerie: <g>{[34, 70, 106].map((x, i) => <g key={x}><rect x={x} y="36" width="28" height="52" rx="6" fill="#fff" opacity=".9" stroke="#D9CDBB" /><rect x={x} y="30" width="28" height="9" rx="3" fill="#8E6538" /><rect x={x + 3} y={58 - i * 6} width="22" height={27 + i * 6} rx="3" fill={["#E0A458", "#B65A3A", "#8DBA3E"][i]} /></g>)}</g>,
  lasagnes: <g><rect x="26" y="40" width="108" height="50" rx="10" fill="#3B3633" /><rect x="32" y="44" width="96" height="40" rx="6" fill="#E9B86A" />{[52, 62, 72].map((y, i) => <rect key={y} x="32" y={y} width="96" height="5" fill={i % 2 ? "#F4E6C9" : "#B9452A"} />)}<path d="M36 46q12 6 22 0t22 0 22 0 22 0" stroke="#C97C2E" strokeWidth="4" fill="none" /><circle cx="60" cy="48" r="3" fill="#5E8B2E" /><circle cx="100" cy="47" r="3" fill="#5E8B2E" /></g>,
  quiche: <g><ellipse cx="80" cy="64" rx="56" ry="28" fill="#D9A35A" /><ellipse cx="80" cy="62" rx="46" ry="21" fill="#F1D27A" />{[[62, 56], [84, 52], [100, 64], [70, 70], [92, 72], [56, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill={i % 2 ? "#D8432B" : "#5E8B2E"} />)}<path d="M80 62l40-12" stroke="#B8833C" strokeWidth="2" /></g>,
  curry: <g><path d="M28 54h104q-6 34-52 36-46-2-52-36z" fill="#fff" stroke="#DDD3C4" strokeWidth="2" /><ellipse cx="80" cy="55" rx="52" ry="12" fill="#E39B2D" />{[[60, 54], [78, 50], [96, 56], [70, 59]].map(([x, y], i) => <rect key={i} x={x} y={y - 4} width="10" height="8" rx="3" fill="#F3D7A6" />)}<circle cx="108" cy="52" r="3" fill="#5E8B2E" /><circle cx="54" cy="57" r="3" fill="#5E8B2E" /></g>,
  pommes: <g><circle cx="58" cy="62" r="20" fill="#C93A2B" /><circle cx="94" cy="60" r="21" fill="#9BBF3E" /><circle cx="76" cy="78" r="18" fill="#D9502E" /><circle cx="116" cy="76" r="15" fill="#C93A2B" />{[[58, 42], [94, 39], [116, 61]].map(([x, y], i) => <g key={i}><path d={`M${x} ${y}v-6`} stroke="#6B4A2B" strokeWidth="3" strokeLinecap="round" /><path d={`M${x} ${y - 4}q8-6 12 0q-8 4-12 0`} fill="#4E8A2E" /></g>)}</g>,
  riz: <g>{plate}<ellipse cx="80" cy="60" rx="30" ry="15" fill="#F6EED9" />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={58 + (i * 37) % 44} cy={52 + (i * 13) % 16} r="2.6" fill={["#79A53A", "#E98A2A", "#F2C14E"][i % 3]} />)}</g>,
  pates: <g>{plate}<path d="M50 62q10-12 20 0t20 0 20 0" stroke="#EBC06A" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M54 70q10-10 20 0t20 0 14-2" stroke="#E5B45A" strokeWidth="7" fill="none" strokeLinecap="round" /><circle cx="70" cy="58" r="5" fill="#C8432B" /><circle cx="92" cy="66" r="5" fill="#C8432B" /><circle cx="82" cy="54" r="3" fill="#5E8B2E" /></g>,
  oeufs: <g><ellipse cx="62" cy="62" rx="16" ry="21" fill="#F6EBDD" /><ellipse cx="94" cy="62" rx="16" ry="21" fill="#E9CBA7" /><ellipse cx="78" cy="78" rx="16" ry="21" fill="#F9F1E6" /><circle cx="118" cy="76" r="15" fill="#fff" /><circle cx="118" cy="76" r="7" fill="#F2B632" /></g>,
  yaourt: <g>{[48, 80, 112].map((x) => <g key={x}><path d={`M${x - 14} 44h28l-4 44h-20z`} fill="#fff" stroke="#D6DEE8" strokeWidth="2" /><rect x={x - 15} y="40" width="30" height="6" rx="2" fill="#C4532F" /></g>)}</g>,
};

// Pseudo QR code déterministe (démonstration uniquement)
export function FakeQR({ text, size = 168 }) {
  const n = 25;
  let h = 2166136261;
  const cells = [];
  for (let i = 0; i < n * n; i++) {
    h ^= text.charCodeAt(i % text.length) + i;
    h = Math.imul(h, 16777619) >>> 0;
    cells.push(h % 3 === 0);
  }
  const finder = (x, y) => (
    <g key={x + "-" + y}>
      <rect x={x} y={y} width="7" height="7" fill="#2A2724" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#2A2724" />
    </g>
  );
  const inFinder = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
  return (
    <svg width={size} height={size} viewBox={`-1 -1 ${n + 2} ${n + 2}`} role="img" aria-label="QR code de démonstration" style={{ background: "#fff", borderRadius: 8 }}>
      {cells.map((c, i) => {
        const x = i % n, y = Math.floor(i / n);
        return c && !inFinder(x, y) ? <rect key={i} x={x} y={y} width="1" height="1" fill="#2A2724" /> : null;
      })}
      {finder(0, 0)}{finder(n - 7, 0)}{finder(0, n - 7)}
    </svg>
  );
}
export function FakeBarcode({ code }) {
  const bars = [];
  let x = 0;
  for (let i = 0; i < code.length * 3; i++) {
    const w = ((code.charCodeAt(i % code.length) + i) % 3) + 1;
    if (i % 2 === 0) bars.push(<rect key={i} x={x} y="0" width={w} height="44" fill="#2A2724" />);
    x += w + 1;
  }
  return (
    <div style={{ textAlign: "center" }}>
      <svg viewBox={`0 0 ${x} 44`} preserveAspectRatio="none" style={{ width: "100%", height: 56, background: "#fff" }} aria-hidden="true">{bars}</svg>
      <div style={{ fontFamily: "monospace", letterSpacing: 3, fontSize: 14 }}>{code}</div>
    </div>
  );
}

export function Sheet({ open, onClose, title, children, full }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"sheet" + (full ? " full" : "")} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer"><Icon n="x" /></button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export const Nutri = ({ v, big }) => (
  <span className={"nutri n" + v + (big ? " big" : "")} title={"Nutri-Score " + v} aria-label={"Nutri-Score " + v}>{v}</span>
);
export const Stars = ({ v, n }) => (
  <span className="stars" aria-label={`Note ${v} sur 5${n ? `, ${n} avis` : ""}`}>
    <Icon n="star" s={14} style={{ fill: "#E0A43A", stroke: "#E0A43A" }} /> {String(v).replace(".", ",")}{n != null && <span className="mute"> ({n})</span>}
  </span>
);
export function Stepper({ v, set, min = 1, max = 99, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button onClick={() => set(Math.max(min, v - 1))} aria-label="Diminuer" disabled={v <= min}><Icon n="minus" s={18} /></button>
      <span aria-live="polite">{v}</span>
      <button onClick={() => set(Math.min(max, v + 1))} aria-label="Augmenter" disabled={v >= max}><Icon n="plus" s={18} /></button>
    </div>
  );
}
export function Chip({ on, onClick, children, icon }) {
  return (
    <button className={"chip" + (on ? " on" : "")} onClick={onClick} aria-pressed={!!on}>
      {on && <Icon n="check" s={16} />}{icon && !on && <Icon n={icon} s={16} />}{children}
    </button>
  );
}
export function Toggle({ on, onChange, label }) {
  return (
    <button className={"toggle" + (on ? " on" : "")} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}><i /></button>
  );
}
export function Meter({ value, max, warn }) {
  const r = max > 0 ? value / max : 0;
  return (
    <div className={"meter" + (r > 1 ? " over" : r > 0.85 || warn ? " warn" : "")} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value * 100) / 100}>
      <i style={{ width: Math.min(100, r * 100) + "%" }} />
    </div>
  );
}
