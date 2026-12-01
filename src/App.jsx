import React, { useState, useEffect, useCallback, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Icon, Sheet, Chip, Stepper, Toggle, Meter, FoodArt } from "./ui.jsx";
import { ETABLISSEMENTS, TEMPS, PREFS, ALLERGIES, OBJECTIFS, ENSEIGNES_PREF, COUPONS, OFFERS, RAYONS } from "./data.js";
import { initialState, stats, eur, fmtDate, couponUsable, priceItems, weekStart } from "./logic.js";
import { Market, Scanner } from "./Market.jsx";
import { Antigaspi, OfferCard, OfferSheet } from "./Antigaspi.jsx";
import { Community, PostCard } from "./Community.jsx";

const KEY = "crous-tillante-v3";
function load() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    if (r && r.v === 3) return { ...initialState(), ...r };
  } catch (e) {}
  return initialState();
}

function App() {
  const [s, setS] = useState(load);
  const up = useCallback((f) => setS((prev) => { const n = structuredClone(prev); f(n); return n; }), []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }, [s]);
  const [tab, setTab] = useState("accueil");
  const [seg, setSeg] = useState("liste");
  const [profSeg, setProfSeg] = useState("bord");
  const [scanner, setScanner] = useState(null);
  const [openPost, setOpenPost] = useState(null);
  const [homeOffer, setHomeOffer] = useState(null);
  const [toastS, setToastS] = useState(null);
  const [dlg, setDlg] = useState(null);
  const tRef = useRef();
  const toast = useCallback((msg, undo) => {
    clearTimeout(tRef.current);
    setToastS({ msg, undo, k: Math.random() });
    tRef.current = setTimeout(() => setToastS(null), undo ? 6000 : 3200);
  }, []);
  const go = (t, sub) => {
    setTab(t);
    if (t === "supermarche" && sub) setSeg(sub);
    if (t === "profil" && sub) setProfSeg(sub);
    window.scrollTo(0, 0);
  };

  if (!s.onboarded) return <div className={"app" + (s.largeText ? " lg" : "")}><Onboarding s={s} up={up} /></div>;

  return (
    <div className={"app" + (s.largeText ? " lg" : "")}>
      <main>
        {tab === "accueil" && <Home s={s} up={up} go={go} openScanner={() => setScanner({})} openPost={(id) => { setTab("communaute"); setOpenPost(id); }} openOffer={setHomeOffer} />}
        {tab === "supermarche" && <Market s={s} up={up} toast={toast} seg={seg} setSeg={setSeg} openScanner={(r) => setScanner({ r })} />}
        {tab === "antigaspi" && <Antigaspi s={s} up={up} toast={toast} confirm={setDlg} />}
        {tab === "communaute" && <Community s={s} up={up} toast={toast} confirm={setDlg} openPost={openPost} setOpenPost={setOpenPost} />}
        {tab === "profil" && <Profile s={s} up={up} toast={toast} confirm={setDlg} seg={profSeg} setSeg={setProfSeg} go={go} />}
      </main>

      <nav className="tabbar" aria-label="Navigation principale">
        {[["accueil", "Accueil", "home"], ["supermarche", "Supermarché", "cart"], ["antigaspi", "Anti-gaspi", "leaf"], ["communaute", "Communauté", "users"], ["profil", "Profil", "user"]].map(([k, l, ic]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => go(k)} aria-current={tab === k ? "page" : undefined}>
            <Icon n={ic} s={23} w={tab === k ? 2.4 : 1.9} /><span>{l}</span>
          </button>
        ))}
      </nav>

      {scanner && <Scanner s={s} up={up} toast={toast} initialRayon={scanner.r} close={() => setScanner(null)} onChosen={() => { setScanner(null); setTab("supermarche"); setSeg("liste"); }} />}
      {homeOffer && <OfferSheet o={homeOffer} s={s} st={stats(s)} up={up} toast={toast} close={() => setHomeOffer(null)} onReserved={() => { setHomeOffer(null); go("antigaspi"); }} />}

      {toastS && (
        <div className="toast" role="status" key={toastS.k}>
          <span>{toastS.msg}</span>
          {toastS.undo && <button onClick={() => { toastS.undo(); setToastS(null); }}>Annuler</button>}
        </div>
      )}
      {dlg && (
        <div className="sheet-bg center-dlg" onClick={(e) => e.target === e.currentTarget && setDlg(null)}>
          <div className="dialog" role="alertdialog" aria-modal="true" aria-label={dlg.title}>
            <h2>{dlg.title}</h2>
            <p className="mute">{dlg.text}</p>
            <div className="row-gap">
              <button className="btn alt grow" onClick={() => setDlg(null)} autoFocus>Retour</button>
              <button className={"btn grow" + (dlg.danger ? " danger" : "")} onClick={() => { dlg.onOk(); setDlg(null); }}>{dlg.ok}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------- ONBOARDING
function ProfileFields({ p, set, step }) {
  const tog = (k, v) => set(k, p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v]);
  const show = (n) => step == null || step === n;
  return (
    <>
      {show(1) && <>
        <label className="lab">Prénom<input className="inp" value={p.prenom} onChange={(e) => set("prenom", e.target.value)} placeholder="Ton prénom" autoComplete="given-name" /></label>
        <label className="lab">Établissement<select className="inp" value={p.etab} onChange={(e) => set("etab", e.target.value)}>{ETABLISSEMENTS.map((x) => <option key={x}>{x}</option>)}</select></label>
      </>}
      {show(2) && <>
        <div className="lab">Budget alimentaire</div>
        <div className="grid2">
          <label className="budget-input big"><input type="number" inputMode="decimal" min="1" value={p.budget} onChange={(e) => set("budget", parseFloat(e.target.value) || 0)} aria-label="Montant du budget" /><span>€</span></label>
          <div className="seg mini-seg">{[["semaine", "par semaine"], ["mois", "par mois"]].map(([k, l]) => <button key={k} className={p.periode === k ? "on" : ""} onClick={() => set("periode", k)} aria-pressed={p.periode === k}>{l}</button>)}</div>
        </div>
        <div className="row-between lab"><span>Je cuisine pour</span><span className="row-gap"><Stepper v={p.personnes} set={(v) => set("personnes", v)} max={8} label="Nombre de personnes" /><span className="mute sm">pers.</span></span></div>
        <div className="lab">Temps pour cuisiner un repas</div>
        <div className="chips wrap">{TEMPS.map((t) => <Chip key={t.v} on={p.temps === t.v} onClick={() => set("temps", t.v)}>{t.label}</Chip>)}</div>
      </>}
      {show(3) && <>
        <div className="lab">Préférences alimentaires</div>
        <div className="chips wrap">{PREFS.map((x) => <Chip key={x} on={p.prefs.includes(x)} onClick={() => tog("prefs", x)}>{x}</Chip>)}</div>
        <div className="lab">Allergies et intolérances</div>
        <div className="chips wrap">{ALLERGIES.map((a) => <Chip key={a.id} on={p.allergies.includes(a.id)} onClick={() => tog("allergies", a.id)}>{a.label}</Chip>)}</div>
        <p className="fine">Ces informations servent uniquement à filtrer les produits, offres et plats qui ne te conviennent pas.</p>
      </>}
      {show(4) && <>
        <div className="lab">Objectifs nutritionnels</div>
        <div className="chips wrap">{OBJECTIFS.map((x) => <Chip key={x} on={p.objectifs.includes(x)} onClick={() => tog("objectifs", x)}>{x}</Chip>)}</div>
        <div className="lab">Enseignes où tu fais tes courses</div>
        <div className="chips wrap">{ENSEIGNES_PREF.map((x) => <Chip key={x} on={p.enseignes.includes(x)} onClick={() => tog("enseignes", x)}>{x}</Chip>)}</div>
        <p className="fine">Ces préférences nous aident à prioriser de futurs partenariats. Aucun partenariat n'existe à ce jour.</p>
      </>}
    </>
  );
}

const DEMO_PROFILE = { prenom: "Camille", etab: "UTBM — Campus de Sevenans", budget: 45, periode: "semaine", personnes: 1, temps: 30, prefs: ["Omnivore"], allergies: [], objectifs: ["Manger équilibré", "Plus de protéines", "Dépenser moins"], enseignes: ["Leclerc", "Lidl"] };

function applyObjectives(n) {
  // Les objectifs remontent les critères correspondants
  const boost = { "Plus de protéines": "prot", "Moins de sucre": "ssg", "Prise de masse": "kcal", "Perte de poids": "kcal", "Dépenser moins": "prix", "Manger équilibré": "nutri" };
  const ids = n.profile.objectifs.map((o) => boost[o]).filter(Boolean);
  const front = n.criteria.filter((c) => ids.includes(c.id)).map((c) => ({ ...c, on: true }));
  n.criteria = [...front, ...n.criteria.filter((c) => !ids.includes(c.id))];
}

function Onboarding({ s, up }) {
  const [step, setStep] = useState(0);
  const [p, setP] = useState(s.profile);
  const [err, setErr] = useState("");
  const set = (k, v) => { setP((x) => ({ ...x, [k]: v })); setErr(""); };
  const titles = ["", "Faisons connaissance", "Ton budget et ton temps", "Ce que tu manges", "Tes objectifs"];
  const next = () => {
    if (step === 1 && !p.prenom.trim()) return setErr("Indique ton prénom pour continuer.");
    if (step === 2 && !(p.budget > 0)) return setErr("Ton budget doit être supérieur à 0 €.");
    if (step === 4) return up((n) => { n.profile = { ...p, prenom: p.prenom.trim() }; applyObjectives(n); n.onboarded = true; });
    setStep(step + 1);
  };
  if (step === 0) return (
    <div className="welcome">
      <div className="logo-big"><Logo /></div>
      <div className="welcome-art"><FoodArt kind="pates" className="art w1" /><FoodArt kind="legumes" className="art w2" /><FoodArt kind="pain" className="art w3" /></div>
      <h1>Bien manger avec peu de temps et un petit budget</h1>
      <p className="mute">Fais tes courses plus vite et moins cher, récupère des invendus près du campus et partage tes surplus avec d'autres étudiants.</p>
      <button className="btn full" onClick={() => setStep(1)}>Créer mon profil</button>
      <button className="btn alt full" onClick={() => up((n) => { n.profile = { ...DEMO_PROFILE }; applyObjectives(n); n.onboarded = true; })}>Découvrir avec le profil de démo (Camille)</button>
      <p className="fine center">Prototype universitaire · projet DT20 · UTBM. Données fictives.</p>
    </div>
  );
  return (
    <div className="onb">
      <div className="onb-top">
        <button className="icon-btn" onClick={() => setStep(step - 1)} aria-label="Étape précédente"><Icon n="left" /></button>
        <div className="dots" aria-label={`Étape ${step} sur 4`}>{[1, 2, 3, 4].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
        <span className="mute sm">{step}/4</span>
      </div>
      <h1>{titles[step]}</h1>
      <ProfileFields p={p} set={set} step={step} />
      {err && <p className="err" role="alert"><Icon n="alert" s={16} /> {err}</p>}
      <div className="onb-foot">
        <button className="btn full" onClick={next}>{step === 4 ? "C'est parti" : "Continuer"}</button>
        {step > 2 && step < 4 && <button className="btn ghost full" onClick={() => setStep(step + 1)}>Passer cette étape</button>}
      </div>
    </div>
  );
}

const Logo = () => (
  <span className="logo"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M6 13h20l-2.2 12.2a2 2 0 0 1-2 1.8H10.2a2 2 0 0 1-2-1.8z" fill="#C4532F" /><path d="M11 13c0-4 2.2-7 5-7s5 3 5 7" stroke="#2A2724" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M12 19.5q4 3 8 0" stroke="#FBF8F3" strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>Crous'Tillante</span>
);

// ------------------------------------------------------------------ HOME
function Home({ s, up, go, openScanner, openPost, openOffer }) {
  const st = stats(s);
  const activeCoupons = COUPONS.filter((c) => c.until >= new Date().toISOString().slice(0, 10));
  const hour = new Date().getHours();
  const nearby = [...OFFERS].sort((a, b) => a.dist - b.dist).slice(0, 4);
  const posts = [...s.myPosts, ...s.posts].filter((p) => p.portions > 0).slice(0, 4);
  const listCount = s.list.length;
  return (
    <div className="page">
      <div className="home-head">
        <Logo />
        <button className="avatar" onClick={() => go("profil", "profil")} aria-label="Mon profil">{(s.profile.prenom || "?")[0]}</button>
      </div>
      <h1 className="hello">{hour < 18 ? "Bonjour" : "Bonsoir"} {s.profile.prenom} !</h1>
      <p className="mute">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} · {s.profile.etab}</p>

      <section className="hero-card" onClick={() => go("profil", "bord")} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && go("profil", "bord")}>
        <div className="lbl">Budget restant cette semaine</div>
        <div className="hero-num">{eur(st.remaining)}</div>
        <Meter value={st.spentWeek} max={st.wb} />
        <div className="hero-row">
          <div><small>Dépensé</small><b>{eur(st.spentWeek)}</b></div>
          <div><small>Budget</small><b>{eur(st.wb)}</b></div>
          <div><small>Économisé</small><b>{eur(st.savTotal)}</b></div>
        </div>
      </section>

      <div className="quick">
        <button onClick={() => go("supermarche", "liste")}><Icon n="list" /><b>Ma liste</b><small>{listCount ? `${listCount} produit${listCount > 1 ? "s" : ""}` : "À créer"}</small></button>
        <button onClick={openScanner} className="accent"><Icon n="scan" /><b>Scanner</b><small>un rayon</small></button>
        <button onClick={() => go("supermarche", "bons")}><Icon n="ticket" /><b>Mes bons</b><small>{s.coupons.length} actif{s.coupons.length > 1 ? "s" : ""}</small></button>
      </div>

      <div className="sec-head"><h2>Bons étudiants</h2><button className="link" onClick={() => go("supermarche", "bons")}>Tout voir</button></div>
      <div className="hscroll">
        {activeCoupons.slice(0, 4).map((c) => {
          const on = s.coupons.includes(c.id);
          return (
            <div className={"cp-mini" + (on ? " on" : "")} key={c.id}>
              <b>{c.type === "pct" ? `−${c.value} %` : `−${c.value} €`}</b>
              <span className="sm">{c.title.replace(/^−[\d,]+\s?[%€]\s*/, "").replace(/^(sur|en) (les )?/, "")}</span>
              <span className="mute sm">{c.enseigne === "Toutes" ? "Tous magasins" : c.enseigne}</span>
              <button className={"btn sm" + (on ? " alt" : "")} onClick={() => up((n) => { n.coupons = on ? n.coupons.filter((x) => x !== c.id) : [...n.coupons, c.id]; })}>{on ? "Activé ✓" : "Activer"}</button>
            </div>
          );
        })}
      </div>

      <div className="sec-head"><h2>Anti-gaspi près du campus</h2><button className="link" onClick={() => go("antigaspi")}>Tout voir</button></div>
      <div className="hscroll">{nearby.map((o) => <OfferCard key={o.id} o={o} stock={s.offerStock[o.id]} compact onOpen={() => openOffer(o)} />)}</div>

      <div className="sec-head"><h2>Plats partagés par la communauté</h2><button className="link" onClick={() => go("communaute")}>Tout voir</button></div>
      <div className="hscroll">{posts.map((p) => <PostCard key={p.id} p={p} s={s} compact onOpen={() => openPost(p.id)} />)}</div>
    </div>
  );
}

// ---------------------------------------------------------------- PROFIL
function Profile({ s, up, toast, confirm, seg, setSeg, go }) {
  return (
    <div className="page">
      <div className="page-head"><div><h1>{s.profile.prenom || "Mon profil"}</h1><p className="mute sm">{s.profile.etab}</p></div><span className="avatar lg">{(s.profile.prenom || "?")[0]}</span></div>
      <div className="seg">
        {[["bord", "Tableau de bord", "chart"], ["profil", "Mon profil", "user"], ["demo", "Démo jury", "play"]].map(([k, l, ic]) => <button key={k} className={seg === k ? "on" : ""} onClick={() => setSeg(k)} aria-pressed={seg === k}><Icon n={ic} s={16} />{l}</button>)}
      </div>
      {seg === "bord" && <Dashboard s={s} go={go} />}
      {seg === "profil" && <ProfileEdit s={s} up={up} toast={toast} confirm={confirm} go={go} />}
      {seg === "demo" && <Demo s={s} up={up} go={go} confirm={confirm} toast={toast} />}
    </div>
  );
}

function weekOf(iso) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

function Dashboard({ s, go }) {
  const st = stats(s);
  const ws = weekStart();
  const byWeek = {};
  for (const h of s.history) { const w = weekOf(h.date); if (w < ws) byWeek[w] = (byWeek[w] || 0) + h.total; }
  const weeks = Object.keys(byWeek).sort().slice(-4).map((w) => ({ l: fmtDate(w), v: byWeek[w] }));
  weeks.push({ l: "Cette sem.", v: st.spentWeek, cur: true });
  const mx = Math.max(st.wb, ...weeks.map((w) => w.v)) * 1.1;
  const sav = [["Bons étudiants", st.savCoupons, "#C4532F"], ["Paniers anti-gaspi", st.savAg, "#2F7D4F"], ["Plats de la communauté", st.savCom, "#D9A35A"]];
  const savMax = Math.max(1, ...sav.map((x) => x[1]));
  const allPosts = [...s.myPosts, ...s.posts];
  return (
    <div>
      <div className="kpis">
        <div><small>Dépensé cette semaine</small><b>{eur(st.spentWeek)}</b></div>
        <div><small>Budget restant</small><b className={st.remaining < 0 ? "neg" : ""}>{eur(st.remaining)}</b></div>
        <div><small>Économies totales</small><b className="ok">{eur(st.savTotal)}</b></div>
      </div>

      <section className="card">
        <h3 className="h3">Dépenses alimentaires par semaine</h3>
        <div className="bars" role="img" aria-label="Graphique des dépenses hebdomadaires">
          <div className="budget-line" style={{ bottom: (st.wb / mx) * 100 + "%" }}><span>Budget {eur(st.wb)}</span></div>
          {weeks.map((w, i) => (
            <div className="bar-col" key={i}>
              <span className="bar-val">{Math.round(w.v)} €</span>
              <div className={"bar" + (w.cur ? " cur" : "") + (w.v > st.wb ? " over" : "")} style={{ height: (w.v / mx) * 100 + "%" }} />
              <span className="bar-l">{w.l}</span>
            </div>
          ))}
        </div>
        <p className="mute sm">Cette semaine : courses {eur(st.tripSpent + st.cartNet)}{st.cartNet > 0 ? " (dont panier en cours " + eur(st.cartNet) + ")" : ""} · anti-gaspi {eur(st.agSpent)} · communauté {eur(st.comSpent)}</p>
      </section>

      <section className="card">
        <h3 className="h3">D'où viennent tes économies</h3>
        {sav.map(([l, v, c]) => (
          <div className="hbar" key={l}><span>{l}</span><div><i style={{ width: (v / savMax) * 100 + "%", background: c }} /></div><b>{eur(v)}</b></div>
        ))}
      </section>

      <div className="kpis two">
        <div><small>Portions récupérées</small><b>{st.portionsGot}</b><span className="mute sm">{st.portionsReserved - st.portionsGot > 0 ? `+ ${st.portionsReserved - st.portionsGot} réservée(s)` : "via la communauté"}</span></div>
        <div><small>Portions partagées</small><b>{s.sharedPortions}</b><span className="mute sm">{s.myPosts.length} annonce{s.myPosts.length > 1 ? "s" : ""} publiée{s.myPosts.length > 1 ? "s" : ""}</span></div>
      </div>

      <section className="card">
        <h3 className="h3">Réservations</h3>
        {s.agRes.length + s.comRes.length === 0 && <p className="mute sm">Aucune réservation. <button className="link" onClick={() => go("antigaspi")}>Voir les paniers anti-gaspi</button></p>}
        {s.agRes.map((r) => { const o = OFFERS.find((x) => x.id === r.offerId); return <div className="line" key={r.id}><Icon n="leaf" s={18} /><span className="grow">{o.shop}<span className="mute sm"> · {o.slot}</span></span><span className={"status-tag " + r.status}>{r.status === "reservee" ? r.code : r.status === "recuperee" ? "Récupéré" : "Annulé"}</span></div>; })}
        {s.comRes.map((r) => <div className="line" key={r.id}><Icon n="users" s={18} /><span className="grow">{r.dish}<span className="mute sm"> · {r.who} · {r.qty} portion{r.qty > 1 ? "s" : ""}</span></span><span className={"status-tag " + r.status}>{{ demandee: "En attente", confirmee: "Confirmée", recuperee: "Récupérée", annulee: "Annulée" }[r.status]}</span></div>)}
      </section>

      <section className="card">
        <h3 className="h3">Historique des courses</h3>
        {[...s.history].reverse().map((h) => <div className="line" key={h.id}><Icon n="cart" s={18} /><span className="grow">{fmtDate(h.date)} · {h.store}<span className="mute sm"> · {h.n} articles</span></span><span className="t-right"><b>{eur(h.total)}</b><span className="ok sm">−{eur(h.saved)}</span></span></div>)}
      </section>

      <section className="card">
        <h3 className="h3">Mes annonces publiées</h3>
        {s.myPosts.length === 0 ? <p className="mute sm">Tu n'as encore rien partagé. <button className="link" onClick={() => go("communaute")}>Publier une annonce</button></p> :
          s.myPosts.map((p) => <div className="line" key={p.id}><Icon n="utensils" s={18} /><span className="grow">{p.dish}<span className="mute sm"> · {p.portions} restante{p.portions > 1 ? "s" : ""}, {p.given || 0} donnée{(p.given || 0) > 1 ? "s" : ""}</span></span><span className="tag">{p.price ? eur(p.price) : "Gratuit"}</span></div>)}
      </section>
    </div>
  );
}

function ProfileEdit({ s, up, toast, confirm, go }) {
  const [edit, setEdit] = useState(false);
  const [p, setP] = useState(s.profile);
  const [err, setErr] = useState("");
  const pr = s.profile;
  const rows = [
    ["Établissement", pr.etab],
    ["Budget alimentaire", `${eur(pr.budget)} par ${pr.periode}`],
    ["Je cuisine pour", `${pr.personnes} personne${pr.personnes > 1 ? "s" : ""}`],
    ["Temps disponible", TEMPS.find((t) => t.v === pr.temps)?.label],
    ["Préférences", pr.prefs.join(", ") || "Aucune"],
    ["Allergies", pr.allergies.map((a) => ALLERGIES.find((x) => x.id === a).label).join(", ") || "Aucune"],
    ["Objectifs", pr.objectifs.join(", ") || "Aucun"],
    ["Enseignes préférées", pr.enseignes.join(", ") || "Aucune"],
  ];
  return (
    <div>
      <section className="card">
        {rows.map(([k, v]) => <div className="kv" key={k}><span className="mute sm">{k}</span><span>{v}</span></div>)}
        <button className="btn full" onClick={() => { setP(s.profile); setEdit(true); }}><Icon n="edit" s={18} /> Modifier mon profil</button>
      </section>
      <section className="card">
        <button className="row-btn" onClick={() => go("supermarche", "criteres")}><span><Icon n="sliders" s={18} /> Mes critères de sélection</span><Icon n="right" s={18} /></button>
        <div className="row-between"><span><Icon n="text" s={18} /> Texte agrandi</span><Toggle on={s.largeText} onChange={(v) => up((n) => { n.largeText = v; })} label="Texte agrandi" /></div>
      </section>
      <section className="card">
        <h3 className="h3">Confidentialité</h3>
        <p className="mute sm">Tes données restent sur ce téléphone (stockage local du navigateur). Ton adresse n'est jamais partagée publiquement.</p>
        <button className="btn alt danger full" onClick={() => confirm({ title: "Effacer toutes mes données ?", text: "Profil, liste, réservations et annonces seront supprimés de cet appareil.", ok: "Tout effacer", danger: true, onOk: () => up((n) => { Object.assign(n, initialState()); }) })}>Effacer mes données</button>
      </section>
      <Sheet open={edit} onClose={() => setEdit(false)} title="Modifier mon profil" full>
        <ProfileFields p={p} set={(k, v) => { setP((x) => ({ ...x, [k]: v })); setErr(""); }} />
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn full" onClick={() => {
          if (!p.prenom.trim()) return setErr("Le prénom ne peut pas être vide.");
          if (!(p.budget > 0)) return setErr("Le budget doit être supérieur à 0 €.");
          up((n) => { n.profile = { ...p, prenom: p.prenom.trim() }; });
          setEdit(false); toast("Profil mis à jour : tes recommandations sont adaptées");
        }}>Enregistrer</button>
      </Sheet>
    </div>
  );
}

function Demo({ s, up, go, confirm, toast }) {
  const lasagne = s.comRes.some((r) => r.postId === "p1" && r.status !== "annulee");
  const steps = [
    ["Fixer un budget de course de 30 €", s.tripBudget === 30 && !!s.demo.budget, "Dans Supermarché, saisis 30 € comme budget de course.", () => go("supermarche", "liste")],
    ["Créer sa liste de courses", s.list.length >= 3 || s.history.length > 4, "Charge la liste d'exemple ou ajoute pâtes, poulet, tomates…", () => go("supermarche", "liste")],
    ["Choisir ses critères", !!s.demo.criteria, "Active « Produits locaux » et monte « Prix le plus bas ».", () => go("supermarche", "criteres")],
    ["Scanner un rayon", !!s.lastScan, "Bouton « Scanner un rayon » → rayon pâtes → déclencheur.", () => go("supermarche", "liste")],
    ["Comparer et choisir un produit", s.list.some((i) => i.productId) || s.history.length > 4, "Sur l'écran de comparaison, « Choisir ce produit ».", () => go("supermarche", "liste")],
    ["Activer un bon étudiant", s.coupons.length > 0, "Onglet « Mes bons » → −15 % sur les produits frais.", () => go("supermarche", "bons")],
    ["Réserver un panier anti-gaspi", s.agRes.some((r) => r.status !== "annulee"), "Boulangerie de Sevenans, à 800 m du campus.", () => go("antigaspi")],
    ["Réserver une portion de lasagnes", lasagne, "Communauté → Lasagnes maison de Lucas → Réserver.", () => go("communaute")],
    ["Consulter le tableau de bord", false, "Dépenses et économies se mettent à jour à chaque action.", () => go("profil", "bord")],
  ];
  const done = steps.filter((x) => x[1]).length;
  return (
    <div>
      <section className="card">
        <h3 className="h3">Scénario de démonstration</h3>
        <p className="mute sm">Un étudiant dispose de 30 € pour ses courses. Suis les étapes : elles se cochent automatiquement. {done}/{steps.length - 1} réalisées.</p>
        <ol className="demo-steps">
          {steps.map(([t, ok, hint, fn], i) => (
            <li key={i} className={ok ? "done" : ""}>
              <span className="dnum">{ok ? <Icon n="check" s={16} w={3} /> : i + 1}</span>
              <div className="grow"><b>{t}</b><span className="mute sm">{hint}</span></div>
              <button className="btn sm alt" onClick={fn}>Aller</button>
            </li>
          ))}
        </ol>
      </section>
      <section className="card">
        <h3 className="h3">Préparer la présentation</h3>
        <button className="btn alt full" onClick={() => confirm({ title: "Réinitialiser la démo ?", text: "Le profil de Camille est rechargé et toutes les actions (liste, bons, réservations, annonces) sont effacées.", ok: "Réinitialiser", danger: true, onOk: () => { up((n) => { Object.assign(n, initialState(), { onboarded: true, profile: { ...DEMO_PROFILE } }); applyObjectives(n); }); toast("Démo réinitialisée"); go("accueil"); } })}><Icon n="refresh" s={18} /> Réinitialiser la démo</button>
        <p className="fine">Toutes les données (commerces, prix, bons, utilisateurs) sont fictives. La reconnaissance visuelle, les paiements et la messagerie sont simulés.</p>
      </section>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
