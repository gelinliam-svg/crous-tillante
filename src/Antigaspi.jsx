import React, { useState } from "react";
import { Icon, Sheet, FoodArt, Chip, Toggle, Stepper, FakeQR } from "./ui.jsx";
import { OFFERS, allergenLabel } from "./data.js";
import { eur, stats, uid, pickupCode } from "./logic.js";

const TYPES = ["Boulangerie", "Supermarché", "Restaurant", "Commerce de proximité", "Resto U"];
const DISTS = [[1, "≤ 1 km"], [5, "≤ 5 km"], [10, "≤ 10 km"]];

function compatible(o, profile) {
  const p = profile.prefs;
  if (p.includes("Vegan") && !o.tags.includes("vegan")) return false;
  if (p.includes("Végétarien") && !o.tags.includes("vegetarien") && !o.tags.includes("vegan")) return false;
  if (profile.allergies.some((a) => o.allergens.includes(a))) return false;
  return true;
}

export function Antigaspi({ s, up, toast, confirm }) {
  const st = stats(s);
  const [view, setView] = useState("liste");
  const [maxD, setMaxD] = useState(10);
  const [types, setTypes] = useState([]);
  const [inBudget, setInBudget] = useState(false);
  const [mine, setMine] = useState(false);
  const [open, setOpen] = useState(null);
  const [resOpen, setResOpen] = useState(false);
  const [showCode, setShowCode] = useState(null);
  const [sel, setSel] = useState(null);

  const list = OFFERS.filter((o) => o.dist <= maxD && (!types.length || types.includes(o.type)) && (!inBudget || o.price <= st.remaining) && (!mine || compatible(o, s.profile))).sort((a, b) => a.dist - b.dist);
  const activeRes = s.agRes.filter((r) => r.status === "reservee");

  return (
    <div className="page">
      <div className="page-head">
        <div><h1>Anti-gaspi</h1><p className="mute sm">Invendus du jour près du campus de Sevenans</p></div>
        <button className="pill-btn" onClick={() => setResOpen(true)}><Icon n="ticket" s={18} /> Mes réservations{activeRes.length > 0 && <span className="badge">{activeRes.length}</span>}</button>
      </div>

      <div className="seg">
        <button className={view === "liste" ? "on" : ""} onClick={() => setView("liste")} aria-pressed={view === "liste"}><Icon n="list" s={17} /> Liste</button>
        <button className={view === "carte" ? "on" : ""} onClick={() => setView("carte")} aria-pressed={view === "carte"}><Icon n="map" s={17} /> Carte</button>
      </div>

      <div className="chips">
        {DISTS.map(([d, l]) => <Chip key={d} on={maxD === d} onClick={() => setMaxD(d)}>{l}</Chip>)}
      </div>
      <div className="chips">
        {TYPES.map((t) => <Chip key={t} on={types.includes(t)} onClick={() => setTypes(types.includes(t) ? types.filter((x) => x !== t) : [...types, t])}>{t}</Chip>)}
      </div>
      <div className="filter-rows">
        <div className="row-between"><span>Dans mon budget restant <span className="mute sm">({eur(Math.max(0, st.remaining))})</span></span><Toggle on={inBudget} onChange={setInBudget} label="Dans mon budget restant" /></div>
        <div className="row-between"><span>Compatible avec mon profil <span className="mute sm">(régime, allergies)</span></span><Toggle on={mine} onChange={setMine} label="Compatible avec mon profil" /></div>
      </div>

      {view === "liste" ? (
        <div className="offers">
          {list.map((o) => <OfferCard key={o.id} o={o} stock={s.offerStock[o.id]} onOpen={() => setOpen(o)} />)}
          {list.length === 0 && <div className="empty"><Icon n="search" s={32} /><p>Aucune offre ne correspond à tes filtres.</p><button className="btn alt" onClick={() => { setMaxD(10); setTypes([]); setInBudget(false); setMine(false); }}>Réinitialiser les filtres</button></div>}
        </div>
      ) : (
        <div>
          <div className="map-box">
            <svg viewBox="0 0 320 270" role="img" aria-label="Carte simulée des offres autour du campus">
              <rect width="320" height="270" fill="#EFE7DA" />
              <path d="M0 200 C80 180 150 190 320 120" stroke="#fff" strokeWidth="10" fill="none" />
              <path d="M40 0 C70 90 150 150 200 270" stroke="#fff" strokeWidth="7" fill="none" />
              <path d="M210 0 C200 60 240 120 300 270" stroke="#B9D3E0" strokeWidth="6" fill="none" />
              <text x="296" y="250" fontSize="9" fill="#5E7B88" textAnchor="end">La Savoureuse</text>
              <ellipse cx="258" cy="70" rx="52" ry="38" fill="#E4D8C6" />
              <text x="258" y="30" fontSize="11" fontWeight="700" fill="#6B645C" textAnchor="middle">Belfort</text>
              <text x="206" y="196" fontSize="9" fill="#6B645C">Andelnans</text>
              <text x="222" y="142" fontSize="9" fill="#6B645C">Danjoutin</text>
              <circle cx="100" cy="230" r="34" fill="#C4532F" opacity=".1" />
              <rect x="80" y="244" width="58" height="16" rx="8" fill="#2A2724" />
              <text x="109" y="255" fontSize="9" fill="#fff" textAnchor="middle" fontWeight="700">Campus UTBM</text>
              <circle cx="100" cy="230" r="6" fill="#2A2724" stroke="#fff" strokeWidth="2" />
              {list.map((o) => (
                <g key={o.id} onClick={() => setSel(o)} style={{ cursor: "pointer" }} role="button" aria-label={o.shop} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setSel(o)}>
                  <circle cx={o.x} cy={o.y} r="16" fill="transparent" />
                  <path d={`M${o.x} ${o.y + 2}c-7-8-10-11-10-16a10 10 0 0 1 20 0c0 5-3 8-10 16z`} fill={sel && sel.id === o.id ? "#2A2724" : "#C4532F"} stroke="#fff" strokeWidth="2" />
                  <text x={o.x} y={o.y - 10} fontSize="8.5" fill="#fff" textAnchor="middle" fontWeight="700">{Math.round((1 - o.price / o.before) * 100)}%</text>
                </g>
              ))}
            </svg>
            <span className="map-note">Carte simulée · positions approximatives</span>
          </div>
          {sel ? <OfferCard o={sel} stock={s.offerStock[sel.id]} onOpen={() => setOpen(sel)} /> : <p className="mute center">Touche une épingle pour voir l'offre.</p>}
        </div>
      )}

      <OfferSheet o={open} s={s} st={st} close={() => setOpen(null)} up={up} toast={toast} onReserved={(r) => { setOpen(null); setShowCode(r); }} />

      <Sheet open={resOpen} onClose={() => setResOpen(false)} title="Mes réservations anti-gaspi">
        {s.agRes.length === 0 && <p className="mute">Aucune réservation pour l'instant.</p>}
        {[...s.agRes].reverse().map((r) => {
          const o = OFFERS.find((x) => x.id === r.offerId);
          return (
            <div className="res-item" key={r.id}>
              <FoodArt kind={o.art} className="art thumb" />
              <div className="grow">
                <b>{o.shop}</b>
                <span className="mute sm">{r.qty} panier{r.qty > 1 ? "s" : ""} · {eur(r.price * r.qty)} · {o.slot}</span>
                <span className={"status-tag " + r.status}>{r.status === "reservee" ? "Réservé · code " + r.code : r.status === "recuperee" ? "Récupéré" : "Annulé"}</span>
                {r.status === "reservee" && (
                  <div className="row-gap">
                    <button className="btn sm" onClick={() => setShowCode(r)}>Code</button>
                    <button className="btn sm alt" onClick={() => { up((n) => { n.agRes.find((x) => x.id === r.id).status = "recuperee"; }); toast("Panier récupéré. Merci d'avoir sauvé de la nourriture !"); }}>Récupéré</button>
                    <button className="btn sm ghost danger" onClick={() => confirm({ title: "Annuler la réservation ?", text: `Le panier de ${o.shop} sera remis à disposition des autres étudiants.`, ok: "Annuler la réservation", danger: true, onOk: () => { up((n) => { n.agRes.find((x) => x.id === r.id).status = "annulee"; n.offerStock[o.id] += r.qty; }); toast("Réservation annulée"); } })}>Annuler</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </Sheet>

      <Sheet open={!!showCode} onClose={() => setShowCode(null)} title="Ton code de récupération">
        {showCode && (() => {
          const o = OFFERS.find((x) => x.id === showCode.offerId);
          return (
            <div className="center">
              <div className="okmark"><Icon n="check" s={30} w={3} /></div>
              <b>{o.shop}</b>
              <p className="mute sm">{o.slot} · {o.place}</p>
              <div className="bigcode">{showCode.code}</div>
              <FakeQR text={showCode.code} size={170} />
              <p className="sm">Présente ce code au commerçant. Paiement sur place : <b>{eur(showCode.price * showCode.qty)}</b></p>
              <p className="fine">Réservation simulée : aucun paiement n'est réellement effectué.</p>
              <button className="btn full" onClick={() => setShowCode(null)}>J'ai compris</button>
            </div>
          );
        })()}
      </Sheet>
    </div>
  );
}

export function OfferCard({ o, stock, onOpen, compact }) {
  const pct = Math.round((1 - o.price / o.before) * 100);
  return (
    <button className={"offer" + (compact ? " compact" : "")} onClick={onOpen} aria-label={`${o.shop}, ${o.what}, ${eur(o.price)}`}>
      <div className="offer-img">
        <FoodArt kind={o.art} />
        <span className="off-pct">−{pct}%</span>
        <span className={"stock" + (stock === 0 ? " none" : stock <= 1 ? " low" : "")}>{stock === 0 ? "Épuisé" : stock === 1 ? "Plus qu'1 panier" : stock + " paniers"}</span>
      </div>
      <div className="offer-body">
        <span className="mute sm">{o.type}{o.partner ? " · partenariat envisagé" : ""}</span>
        <b>{o.shop}</b>
        <span className="sm">{o.what}</span>
        <span className="mute sm"><Icon n="clock" s={13} /> {o.slot}</span>
        <div className="offer-foot"><span className="mute sm"><Icon n="pin" s={13} /> {String(o.dist).replace(".", ",")} km</span><span><s className="mute sm">{eur(o.before)}</s> <b className="price">{eur(o.price)}</b></span></div>
      </div>
    </button>
  );
}

export function OfferSheet({ o, s, st, close, up, toast, onReserved }) {
  const [qty, setQty] = useState(1);
  if (!o) return null;
  const stock = s.offerStock[o.id];
  const conflicts = o.allergens.filter((a) => s.profile.allergies.includes(a));
  const over = o.price * qty > st.remaining;
  return (
    <Sheet open onClose={close} title={o.shop}>
      <FoodArt kind={o.art} className="art hero" />
      <div className="row-between"><b className="h3">{o.what}</b><span><s className="mute">{eur(o.before)}</s> <b className="price lg">{eur(o.price)}</b></span></div>
      <div className="facts">
        <div><small>Créneau de retrait</small><b>{o.slot}</b></div>
        <div><small>Distance</small><b>{String(o.dist).replace(".", ",")} km · {o.place}</b></div>
        <div><small>Disponibles</small><b>{stock} panier{stock > 1 ? "s" : ""}</b></div>
        <div><small>Type</small><b>{o.type}</b></div>
      </div>
      <p>{o.info}</p>
      <p className="sm"><b>Allergènes possibles :</b> {o.allergens.length ? o.allergens.map(allergenLabel).join(", ") : "aucun déclaré"}{o.tags.includes("vegetarien") ? " · végétarien" : ""}{o.tags.includes("vegan") ? " · vegan" : ""}</p>
      <p className="fine">Le contenu exact d'un panier dépend des invendus du jour.</p>
      {conflicts.length > 0 && <div className="alert-box"><Icon n="alert" s={18} /> Peut contenir {conflicts.map(allergenLabel).join(", ")}, déclaré dans ton profil.</div>}
      {over && <div className="alert-box soft"><Icon n="info" s={18} /> Cette réservation dépasse ton budget hebdomadaire restant ({eur(Math.max(0, st.remaining))}).</div>}
      {stock > 0 ? (
        <>
          <div className="row-between"><span>Nombre de paniers</span><Stepper v={Math.min(qty, stock)} set={setQty} max={stock} label="Nombre de paniers" /></div>
          <button className="btn full" onClick={() => {
            const q = Math.min(qty, stock);
            const r = { id: uid(), offerId: o.id, qty: q, price: o.price, before: o.before, code: pickupCode("CT"), status: "reservee", at: Date.now() };
            up((n) => { n.agRes.push(r); n.offerStock[o.id] -= q; });
            toast(`Panier réservé chez ${o.shop}`);
            setQty(1);
            onReserved(r);
          }}>Réserver · {eur(o.price * Math.min(qty, stock))}</button>
        </>
      ) : <div className="alert-box soft"><Icon n="info" s={18} /> Plus de panier disponible aujourd'hui.</div>}
    </Sheet>
  );
}
