import React, { useState, useEffect, useRef, useMemo } from "react";
import { Icon, Sheet, Nutri, Stepper, Chip, Toggle, Meter, FakeQR, FakeBarcode, FoodArt } from "./ui.jsx";
import { STORES, COUPONS, CRITERIA, ESTIMATES, MEALS, RAYONS, PRODUCTS, CATS, allergenLabel, cap, estimateFor } from "./data.js";
import { eur, priceItems, itemInfo, couponUsable, couponStatus, rankProducts, nutriBest, effPrice, ppk, byId, uid, fmtDate, critLabel, initialState } from "./logic.js";

export function Market({ s, up, toast, seg, setSeg, openScanner }) {
  const listP = priceItems(s.list, s.coupons, s.store);
  const cart = s.list.filter((i) => i.done);
  const cartP = priceItems(cart, s.coupons, s.store);
  const remaining = s.tripBudget - cartP.net;
  const [checkout, setCheckout] = useState(false);
  const setBudget = (v) => up((n) => { n.tripBudget = Math.max(1, Math.min(500, v)); n.demo.budget = true; });

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Supermarché</h1>
          <label className="store-pick">
            <Icon n="store" s={16} />
            <select value={s.store} onChange={(e) => up((n) => { n.store = e.target.value; })} aria-label="Magasin">
              {STORES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
        </div>
      </div>

      <section className="budget-card">
        <div className="bc-top">
          <div>
            <div className="lbl">Budget pour cette course</div>
            <div className="bc-edit">
              <button className="round" onClick={() => setBudget(s.tripBudget - 1)} aria-label="Baisser le budget"><Icon n="minus" s={18} /></button>
              <label className="budget-input">
                <input type="number" inputMode="decimal" min="1" value={s.tripBudget} onChange={(e) => { const v = parseFloat(e.target.value); if (v > 0) setBudget(v); }} aria-label="Budget de la course en euros" />
                <span>€</span>
              </label>
              <button className="round" onClick={() => setBudget(s.tripBudget + 1)} aria-label="Augmenter le budget"><Icon n="plus" s={18} /></button>
            </div>
          </div>
          <div className="right">
            <div className="lbl">Budget restant</div>
            <div className={"big " + (remaining < 0 ? "neg" : "")}>{eur(remaining)}</div>
          </div>
        </div>
        <Meter value={cartP.net} max={s.tripBudget} />
        <div className="bc-row"><span>Panier actuel <b>{eur(cartP.net)}</b></span><span>Liste estimée <b>{eur(listP.net)}</b></span></div>
        {s.list.length > 0 && (
          <div className={"status " + (listP.net > s.tripBudget ? "bad" : "good")}>
            <Icon n={listP.net > s.tripBudget ? "alert" : "check"} s={18} />
            {listP.net > s.tripBudget ? `Ta liste dépasse ton budget de ${eur(listP.net - s.tripBudget)}. Regarde les alternatives plus bas.` : `Ta liste respecte ton budget (marge de ${eur(s.tripBudget - listP.net)}).`}
          </div>
        )}
      </section>

      <button className="scan-cta" onClick={() => openScanner()}>
        <span className="scan-ico"><Icon n="scan" s={28} /></span>
        <span><b>Scanner un rayon</b><small>Compare les produits selon tes critères · ou scanne un code-barres</small></span>
        <Icon n="right" />
      </button>

      <div className="seg" role="tablist">
        {[["liste", "Ma liste", "list"], ["criteres", "Mes critères", "sliders"], ["bons", "Mes bons", "ticket"]].map(([k, l, ic]) => (
          <button key={k} role="tab" aria-selected={seg === k} className={seg === k ? "on" : ""} onClick={() => setSeg(k)}><Icon n={ic} s={17} />{l}</button>
        ))}
      </div>

      {seg === "liste" && <ListView s={s} up={up} toast={toast} listP={listP} cartP={cartP} openScanner={openScanner} onCheckout={() => setCheckout(true)} />}
      {seg === "criteres" && <CriteriaEditor s={s} up={up} />}
      {seg === "bons" && <Wallet s={s} up={up} toast={toast} />}

      <Sheet open={checkout} onClose={() => setCheckout(false)} title="Passer en caisse">
        <p className="mute">Les articles cochés sont considérés comme achetés. Ils seront enregistrés dans ton historique.</p>
        <div className="sum">
          {cart.map((it) => <div key={it.id}><span>{it.qty} × {it.productId ? byId[it.productId].brand + " " + byId[it.productId].name : it.name}</span><span>{eur(itemInfo(it).unit * it.qty)}</span></div>)}
          <div><span>Réductions bons étudiants</span><span className="ok">−{eur(cartP.saved)}</span></div>
          <div className="tot"><span>Total payé</span><span>{eur(cartP.net)}</span></div>
        </div>
        <button className="btn full" onClick={() => {
          const prev = structuredClone({ list: s.list, history: s.history });
          up((n) => {
            n.history.push({ id: uid(), date: new Date().toISOString().slice(0, 10), store: n.store, total: cartP.net, saved: cartP.saved, n: cart.reduce((a, i) => a + i.qty, 0) });
            n.list = n.list.filter((i) => !i.done);
          });
          setCheckout(false);
          toast(`Courses enregistrées : ${eur(cartP.net)} payés, ${eur(cartP.saved)} économisés`, () => up((n) => { n.list = prev.list; n.history = prev.history; }));
        }}>Valider mes courses · {eur(cartP.net)}</button>
      </Sheet>
    </div>
  );
}

function ListView({ s, up, toast, listP, cartP, openScanner, onCheckout }) {
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [edit, setEdit] = useState(null);
  const [meals, setMeals] = useState(false);
  const sugg = q.trim() ? Object.keys(ESTIMATES).filter((k) => k.includes(q.trim().toLowerCase())).slice(0, 5) : [];

  const add = (name, qty = 1) => {
    const nm = cap(name.trim());
    if (!nm) { setErr("Écris le nom d'un produit avant de l'ajouter."); return; }
    up((n) => {
      const ex = n.list.find((i) => i.name.toLowerCase() === nm.toLowerCase());
      if (ex) ex.qty += qty; else n.list.push({ id: uid(), name: nm, qty, done: false, productId: null, eco: false });
    });
    setQ(""); setErr("");
  };
  const remove = (it) => {
    up((n) => { n.list = n.list.filter((i) => i.id !== it.id); });
    toast(`${it.name} retiré de la liste`, () => up((n) => { n.list.push(it); }));
  };
  const diet = s.profile.prefs;
  const mealList = MEALS.filter((m) => m.min <= Math.max(15, s.profile.temps) && (diet.length === 0 || diet.some((d) => m.diet.includes(d))));
  const exampleList = ["Pâtes", "Poulet", "Tomates", "Œufs", "Yaourts", "Pommes"];

  // Alternatives moins chères
  const alts = [];
  for (const it of s.list) {
    if (it.productId) {
      const p = byId[it.productId];
      const cheaper = PRODUCTS.filter((x) => x.rayon === p.rayon && effPrice(x) < effPrice(p) && !x.allergens.some((a) => s.profile.allergies.includes(a))).sort((a, b) => effPrice(a) - effPrice(b))[0];
      if (cheaper) alts.push({ it, label: `${cheaper.brand} ${cheaper.name}`, gain: (effPrice(p) - effPrice(cheaper)) * it.qty, apply: () => up((n) => { n.list.find((i) => i.id === it.id).productId = cheaper.id; }) });
    } else if (!it.eco && estimateFor(it.name).known) {
      const inf = itemInfo(it);
      alts.push({ it, label: `${it.name} premier prix / marque distributeur`, gain: inf.unit * 0.25 * it.qty, apply: () => up((n) => { n.list.find((i) => i.id === it.id).eco = true; }) });
    }
  }
  alts.sort((a, b) => b.gain - a.gain);
  const tight = listP.net > s.tripBudget || cartP.net > s.tripBudget * 0.85;
  const order = [...s.list].sort((a, b) => a.done - b.done);

  return (
    <div>
      <form className="add-row" onSubmit={(e) => { e.preventDefault(); add(q); }}>
        <div className="field-wrap">
          <Icon n="search" s={18} />
          <input value={q} onChange={(e) => { setQ(e.target.value); setErr(""); }} placeholder="Ajouter un produit (ex. pâtes)" aria-label="Produit à ajouter" aria-invalid={!!err} aria-describedby="add-err" />
        </div>
        <button className="btn" type="submit" aria-label="Ajouter à la liste"><Icon n="plus" /></button>
      </form>
      {err && <p className="err" id="add-err" role="alert"><Icon n="alert" s={16} /> {err}</p>}
      {sugg.length > 0 && <div className="chips">{sugg.map((k) => <Chip key={k} onClick={() => add(k)} icon="plus">{cap(k)}</Chip>)}</div>}

      {s.list.length === 0 ? (
        <div className="empty">
          <Icon n="list" s={36} />
          <p><b>Ta liste est vide.</b><br />Ajoute tes produits un par un, pars d'une idée de repas, ou charge la liste d'exemple.</p>
          <button className="btn alt" onClick={() => exampleList.forEach((x) => add(x))}>Liste d'exemple (6 produits)</button>
        </div>
      ) : (
        <ul className="list" aria-label="Liste de courses">
          {order.map((it) => {
            const inf = itemInfo(it);
            const rayonKey = Object.keys(RAYONS).find((k) => RAYONS[k].listName.toLowerCase() === it.name.toLowerCase());
            return (
              <li key={it.id} className={it.done ? "done" : ""}>
                <button className={"check" + (it.done ? " on" : "")} onClick={() => up((n) => { const x = n.list.find((i) => i.id === it.id); x.done = !x.done; })} aria-label={(it.done ? "Retirer du panier : " : "Mettre dans le panier : ") + it.name} aria-pressed={it.done}>
                  {it.done && <Icon n="check" s={18} w={3} />}
                </button>
                <div className="li-main">
                  <div className="li-name">{it.qty > 1 && <span className="qty">{it.qty}×</span>}{it.name}</div>
                  <div className="li-meta">
                    {inf.product ? <span className="tag green">{inf.product.brand} · {inf.product.size}</span> : <span className="tag">{it.eco ? "Premier prix · estimation" : inf.known ? "Estimation" : "Prix estimé (produit inconnu)"}</span>}
                    {!it.productId && rayonKey && !it.done && <button className="link" onClick={() => openScanner(rayonKey)}><Icon n="scan" s={14} /> Scanner le rayon</button>}
                  </div>
                </div>
                <div className="li-price">{eur(inf.unit * it.qty)}</div>
                <button className="icon-btn sm" onClick={() => setEdit(it)} aria-label={"Modifier " + it.name}><Icon n="edit" s={18} /></button>
              </li>
            );
          })}
        </ul>
      )}

      {s.list.length > 0 && (
        <div className="sum">
          <div><span>Liste complète ({s.list.reduce((a, i) => a + i.qty, 0)} articles)</span><span>{eur(listP.gross)}</span></div>
          <div><span>Bons étudiants appliqués</span><span className="ok">−{eur(listP.saved)}</span></div>
          <div className="tot"><span>Total estimé</span><span>{eur(listP.net)}</span></div>
        </div>
      )}

      {tight && alts.length > 0 && (
        <section className="alt-box">
          <h3><Icon n="alert" s={18} /> Pour rester dans ton budget</h3>
          {alts.slice(0, 3).map((a, i) => (
            <div className="alt" key={i}>
              <div><b>{a.label}</b><div className="mute sm">au lieu de {a.it.productId ? byId[a.it.productId].brand + " " + byId[a.it.productId].name : a.it.name} · −{eur(a.gain)}</div></div>
              <button className="btn sm" onClick={() => { a.apply(); toast(`Alternative appliquée : −${eur(a.gain)}`); }}>Choisir</button>
            </div>
          ))}
        </section>
      )}

      {s.list.some((i) => i.done) && <button className="btn full" style={{ marginTop: 14 }} onClick={onCheckout}><Icon n="cart" s={20} /> Passer en caisse · {eur(cartP.net)}</button>}

      <section className="meals">
        <button className="row-btn" onClick={() => setMeals(!meals)} aria-expanded={meals}>
          <span><Icon n="utensils" s={18} /> Idées de repas en {s.profile.temps >= 90 ? "plus de 45" : s.profile.temps} min max</span><Icon n={meals ? "up" : "down"} s={18} />
        </button>
        {meals && (
          <div className="hscroll">
            {mealList.map((m) => (
              <div className="meal" key={m.id}>
                <FoodArt kind={m.art} className="art sm" />
                <b>{m.name}</b>
                <span className="mute sm"><Icon n="clock" s={13} /> {m.min} min · ≈ {eur(m.cost)}/portion</span>
                <span className="mute sm">{m.items.join(", ")}</span>
                <button className="btn sm alt" onClick={() => { const missing = m.items.filter((x) => !s.list.some((i) => i.name.toLowerCase() === x.toLowerCase())); missing.forEach((x) => add(x)); toast(missing.length ? `${missing.length} ingrédient(s) ajouté(s)` : "Tous les ingrédients sont déjà dans ta liste"); }}>Ajouter les ingrédients</button>
              </div>
            ))}
            {mealList.length === 0 && <p className="mute">Aucune idée ne correspond à ton temps et à tes préférences.</p>}
          </div>
        )}
      </section>

      <EditItem it={edit} close={() => setEdit(null)} up={up} remove={remove} />
    </div>
  );
}

function EditItem({ it, close, up, remove }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState(1);
  const [eco, setEco] = useState(false);
  useEffect(() => { if (it) { setName(it.name); setQty(it.qty); setEco(!!it.eco); } }, [it]);
  if (!it) return null;
  const p = it.productId && byId[it.productId];
  return (
    <Sheet open onClose={close} title="Modifier l'article">
      <label className="lab">Nom du produit<input className="inp" value={name} onChange={(e) => setName(e.target.value)} /></label>
      {!name.trim() && <p className="err" role="alert">Le nom ne peut pas être vide.</p>}
      <div className="lab">Quantité <Stepper v={qty} set={setQty} label="Quantité" /></div>
      {p ? (
        <div className="note-box"><b>Produit choisi :</b> {p.brand} {p.name} ({p.size}) · {eur(effPrice(p))}
          <button className="link" onClick={() => { up((n) => { n.list.find((i) => i.id === it.id).productId = null; }); close(); }}>Revenir à une estimation</button></div>
      ) : (
        <div className="row-between"><span>Version premier prix (≈ −25 %)</span><Toggle on={eco} onChange={setEco} label="Version premier prix" /></div>
      )}
      <div className="row-gap">
        <button className="btn danger alt" onClick={() => { remove(it); close(); }}><Icon n="trash" s={18} /> Supprimer</button>
        <button className="btn grow" disabled={!name.trim()} onClick={() => { up((n) => { const x = n.list.find((i) => i.id === it.id); x.name = cap(name.trim()); x.qty = qty; x.eco = eco; }); close(); }}>Enregistrer</button>
      </div>
    </Sheet>
  );
}

export function CriteriaEditor({ s, up, compact }) {
  const move = (i, d) => up((n) => { const a = n.criteria; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; n.demo.criteria = true; });
  const activeOrder = s.criteria.filter((c) => c.on).map((c) => c.id);
  return (
    <div>
      {!compact && <p className="mute">Active les critères qui comptent pour toi et classe-les par importance. Le scanner s'en sert pour te recommander un produit. Rien n'est imposé.</p>}
      <ol className="crit">
        {s.criteria.map((c, i) => {
          const rank = activeOrder.indexOf(c.id);
          return (
            <li key={c.id} className={c.on ? "on" : ""}>
              <span className="rank" aria-hidden="true">{c.on ? rank + 1 : "–"}</span>
              <span className="cl">{critLabel(c.id)}</span>
              <button className="icon-btn sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={"Monter " + critLabel(c.id)}><Icon n="up" s={18} /></button>
              <button className="icon-btn sm" onClick={() => move(i, 1)} disabled={i === s.criteria.length - 1} aria-label={"Descendre " + critLabel(c.id)}><Icon n="down" s={18} /></button>
              <Toggle on={c.on} label={critLabel(c.id)} onChange={(v) => up((n) => { n.criteria[i].on = v; n.demo.criteria = true; })} />
            </li>
          );
        })}
      </ol>
      {!compact && <button className="btn alt full" onClick={() => up((n) => { n.criteria = initialState().criteria; })}><Icon n="refresh" s={18} /> Rétablir les critères par défaut</button>}
    </div>
  );
}

function Wallet({ s, up, toast }) {
  const [ens, setEns] = useState("Toutes");
  const [cat, setCat] = useState("Toutes");
  const [show, setShow] = useState(null);
  const cats = ["Toutes", ...new Set(COUPONS.map((c) => c.categorie))];
  const list = COUPONS.filter((c) => (ens === "Toutes" || c.enseigne === ens || c.enseigne === "Toutes") && (cat === "Toutes" || c.categorie === cat));
  const listP = priceItems(s.list, s.coupons, s.store);
  const histSaved = s.history.reduce((a, h) => a + h.saved, 0);
  return (
    <div>
      <div className="kpis two">
        <div><small>Économies grâce aux bons</small><b>{eur(histSaved + listP.saved)}</b><span className="mute sm">dont {eur(listP.saved)} sur ta liste actuelle</span></div>
        <div><small>Bons actifs</small><b>{s.coupons.length}</b><span className="mute sm">sur {COUPONS.length} disponibles</span></div>
      </div>
      <div className="lbl">Enseigne</div>
      <div className="chips">{["Toutes", ...STORES].map((x) => <Chip key={x} on={ens === x} onClick={() => setEns(x)}>{x === "Toutes" ? "Toutes" : x}</Chip>)}</div>
      <div className="lbl">Catégorie</div>
      <div className="chips">{cats.map((x) => <Chip key={x} on={cat === x} onClick={() => setCat(x)}>{x}</Chip>)}</div>
      {list.map((c) => {
        const on = s.coupons.includes(c.id);
        const u = couponUsable(c, s.store);
        const st = couponStatus(c, s);
        const expired = u.why === "Bon expiré";
        return (
          <article className={"coupon" + (on ? " on" : "") + (expired ? " off" : "")} key={c.id}>
            <div className="cp-left"><Icon n="ticket" s={22} /><b>{c.type === "pct" ? `−${c.value}%` : `−${c.value}€`}</b></div>
            <div className="cp-main">
              <b>{c.title}</b>
              <span className="mute sm">{c.enseigne === "Toutes" ? "Tous les magasins participants" : c.enseigne} · {expired ? "expiré le " : "jusqu'au "}{fmtDate(c.until)}</span>
              <span className="mute sm">{c.cond}</span>
              {on && <span className={"sm " + (u.ok && !st.pending ? "ok" : "warn-t")}><Icon n={u.ok && !st.pending ? "check" : "info"} s={14} /> {u.ok ? st.why : u.why}</span>}
              <div className="row-gap">
                {!expired && <button className={"btn sm" + (on ? " alt" : "")} onClick={() => { up((n) => { n.coupons = on ? n.coupons.filter((x) => x !== c.id) : [...n.coupons, c.id]; }); toast(on ? "Bon désactivé" : "Bon activé : il s'applique automatiquement à ton panier", on ? null : () => up((n) => { n.coupons = n.coupons.filter((x) => x !== c.id); })); }}>{on ? "Désactiver" : "Activer"}</button>}
                {on && <button className="btn sm ghost" onClick={() => setShow(c)}><Icon n="qr" s={16} /> Présenter en caisse</button>}
                {expired && <span className="tag">Expiré</span>}
              </div>
            </div>
          </article>
        );
      })}
      <p className="fine">Enseignes et bons fictifs pour le prototype. Des partenariats avec des enseignes comme Leclerc, Carrefour, Lidl, Aldi ou Intermarché sont envisagés mais n'existent pas à ce jour.</p>
      <Sheet open={!!show} onClose={() => setShow(null)} title="Présenter en caisse">
        {show && <div className="center">
          <b>{show.title}</b>
          <p className="mute sm">{show.enseigne === "Toutes" ? "Tous les magasins participants" : show.enseigne} · valable jusqu'au {fmtDate(show.until)}</p>
          <FakeQR text={show.id + (s.profile.prenom || "")} size={190} />
          <div style={{ margin: "16px 0", width: "100%" }}><FakeBarcode code={"29" + (show.id.charCodeAt(1) * 7919 + 1234567890).toString().slice(0, 11)} /></div>
          <p className="fine">Code de démonstration : il n'est pas lisible par une vraie caisse.</p>
        </div>}
      </Sheet>
    </div>
  );
}

// ------------------------------------------------------------------ SCANNER
export function Scanner({ s, up, toast, close, initialRayon, onChosen }) {
  const firstRayon = initialRayon || (() => {
    const it = s.list.find((i) => !i.done && !i.productId && Object.values(RAYONS).some((r) => r.listName.toLowerCase() === i.name.toLowerCase()));
    return it ? Object.keys(RAYONS).find((k) => RAYONS[k].listName.toLowerCase() === it.name.toLowerCase()) : "pates";
  })();
  const [rayon, setRayon] = useState(firstRayon);
  const [mode, setMode] = useState("rayon");
  const [phase, setPhase] = useState("aim");
  const [found, setFound] = useState(0);
  const [product, setProduct] = useState(null);
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState("");
  const [critOpen, setCritOpen] = useState(false);
  const prods = PRODUCTS.filter((p) => p.rayon === rayon);
  const cartNet = priceItems(s.list.filter((i) => i.done), s.coupons, s.store).net;
  const remaining = s.tripBudget - cartNet;

  useEffect(() => {
    if (phase !== "analyzing") return;
    if (found < prods.length) { const t = setTimeout(() => setFound(found + 1), 480); return () => clearTimeout(t); }
    const t = setTimeout(() => { setPhase("results"); up((n) => { n.lastScan = rayon; }); }, 800);
    return () => clearTimeout(t);
  }, [phase, found]);

  const shoot = () => {
    if (mode === "rayon") { setFound(0); setPhase("analyzing"); }
    else { const p = prods[Math.floor(Math.random() * prods.length)]; setProduct(p); setPhase("product"); up((n) => { n.lastScan = rayon; }); }
  };
  const lookup = () => {
    const c = code.replace(/\s/g, "");
    if (!/^\d{8,13}$/.test(c)) { setCodeErr("Un code-barres contient 8 à 13 chiffres. Vérifie ta saisie."); return; }
    const p = PRODUCTS.find((x) => x.barcode === c);
    if (!p) { setCodeErr("Produit introuvable dans la base de démonstration. Essaie un des codes proposés."); return; }
    setProduct(p); setRayon(p.rayon); setPhase("product"); setCodeErr("");
  };

  const choose = (p) => {
    const listName = RAYONS[p.rayon].listName;
    let prev;
    up((n) => {
      prev = structuredClone(n.list);
      let it = n.list.find((i) => i.name.toLowerCase() === listName.toLowerCase() && !i.productId) || n.list.find((i) => i.name.toLowerCase() === listName.toLowerCase());
      if (!it) { it = { id: uid(), name: listName, qty: 1, done: false, eco: false }; n.list.push(it); }
      it.productId = p.id; it.done = true;
    });
    const rest = remaining - effPrice(p);
    toast(`${p.brand} ${p.name} ajouté au panier · budget restant ${eur(rest)}`, () => up((n) => { n.list = prev; }));
    onChosen();
  };

  const ranked = useMemo(() => rankProducts(prods, s, remaining), [rayon, s.criteria, s.profile, remaining]);

  // ---------- vues
  if (phase === "results") return Results();
  if (phase === "product") return ProductView();

  return (
    <div className="scanner" role="dialog" aria-modal="true" aria-label="Scanner">
      <div className="sc-top">
        <button className="icon-btn dark" onClick={close} aria-label="Fermer le scanner"><Icon n="x" /></button>
        <div className="sc-mode" role="tablist">
          <button role="tab" aria-selected={mode === "rayon"} className={mode === "rayon" ? "on" : ""} onClick={() => { setMode("rayon"); setPhase("aim"); }}>Rayon</button>
          <button role="tab" aria-selected={mode === "code"} className={mode === "code" ? "on" : ""} onClick={() => { setMode("code"); setPhase("aim"); }}>Code-barres</button>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div className="sc-sim"><Icon n="info" s={14} /> Simulation : la caméra et la reconnaissance ne sont pas connectées</div>
      <div className="chips dark">{Object.entries(RAYONS).map(([k, r]) => <Chip key={k} on={rayon === k} onClick={() => { setRayon(k); setPhase("aim"); setFound(0); }}>Rayon {r.label.toLowerCase()}</Chip>)}</div>

      <div className="viewfinder">
        <div className="shelf-scene">
          {[0, 1].map((row) => (
            <div className="shelf-row" key={row}>
              {prods.map((p, i) => (
                <div className={"pack" + (mode === "rayon" && phase === "analyzing" && i < found ? " rec" : "")} key={p.id + row} style={{ background: p.color, color: p.ink, height: 66 + ((i * 7 + row * 5) % 22) }}>
                  <b>{p.brand.split(" ").slice(-1)[0]}</b><span>{p.name.split(" ")[0]}</span>
                  {row === 0 && mode === "rayon" && phase === "analyzing" && i < found && <em style={{ marginBottom: (i % 2) * 18 }}>{p.brand.split(" ").slice(-1)[0]} · {eur(effPrice(p)).replace(" €", "€")}</em>}
                </div>
              ))}
              <div className="shelf-edge">{row === 0 && prods.map((p) => <span className="ptag" key={p.id}>{eur(effPrice(p)).replace(" €", "€")}</span>)}</div>
            </div>
          ))}
        </div>
        {mode === "code" && <div className="bc-frame"><i /></div>}
        <span className="corner tl" /><span className="corner tr" /><span className="corner bl" /><span className="corner br" />
        {phase === "analyzing" && <div className="scanline" />}
      </div>

      <div className="sc-hint" aria-live="polite">
        {mode === "rayon"
          ? phase === "analyzing"
            ? found < prods.length ? `Reconnaissance ${found}/${prods.length} · lecture des marques, prix et quantités…` : "Récupération des informations nutritionnelles…"
            : `Cadre tout le rayon ${RAYONS[rayon].label.toLowerCase()} puis appuie sur le déclencheur`
          : "Place le code-barres dans le cadre"}
      </div>

      {mode === "code" && phase === "aim" && (
        <form className="code-in" onSubmit={(e) => { e.preventDefault(); lookup(); }}>
          <input inputMode="numeric" placeholder="Ou saisis le code (13 chiffres)" value={code} onChange={(e) => { setCode(e.target.value); setCodeErr(""); }} aria-label="Code-barres" />
          <button className="btn sm" type="submit">Rechercher</button>
          {codeErr && <p className="err light" role="alert">{codeErr}</p>}
          <p className="fine light">Codes de démo : {prods.slice(0, 2).map((p) => <button type="button" key={p.id} className="link light" onClick={() => setCode(p.barcode)}>{p.barcode}</button>)}</p>
        </form>
      )}

      <div className="sc-bottom">
        <label className="icon-btn dark" aria-label="Importer une photo">
          <Icon n="image" />
          <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { if (e.target.files[0]) { toast("Photo reçue : analyse simulée du rayon " + RAYONS[rayon].label.toLowerCase()); shoot(); } }} />
        </label>
        <button className="shutter" onClick={shoot} disabled={phase === "analyzing"} aria-label={mode === "rayon" ? "Scanner le rayon" : "Lire le code-barres"}><i /></button>
        <span style={{ width: 44 }} />
      </div>
    </div>
  );

  function Results() {
    const ok = ranked.filter((r) => !r.excluded);
    const rec = ok[0];
    const cheapest = [...ok].sort((a, b) => ppk(a.p) - ppk(b.p))[0];
    const nb = ok.find((r) => r.p.id === nutriBest(ok.map((x) => x.p)).id);
    const maxPpk = Math.max(...prods.map(ppk));
    const others = ok.filter((r) => r !== rec && r !== cheapest && r !== nb);
    const excluded = ranked.filter((r) => r.excluded);
    const activeCrit = s.criteria.filter((c) => c.on);
    return (
      <div className="scanner light" role="dialog" aria-modal="true" aria-label="Comparaison des produits">
        <div className="res-head">
          <button className="icon-btn" onClick={() => setPhase("aim")} aria-label="Revenir au scanner"><Icon n="left" /></button>
          <div><h2>Rayon {RAYONS[rayon].label.toLowerCase()}</h2><span className="mute sm">{prods.length} produits reconnus · données de démonstration</span></div>
          <button className="icon-btn" onClick={close} aria-label="Fermer"><Icon n="x" /></button>
        </div>
        <div className="res-body">
          <div className="crit-line">
            <span className="mute sm">Classé selon :</span>
            {activeCrit.length ? activeCrit.slice(0, 4).map((c, i) => <span className="tag" key={c.id}>{i + 1}. {critLabel(c.id)}</span>) : <span className="tag">aucun critère actif</span>}
            <button className="link" onClick={() => setCritOpen(true)}><Icon n="sliders" s={14} /> Modifier</button>
          </div>
          <div className="mini-budget"><span>Budget restant pour cette course</span><b>{eur(remaining)}</b></div>

          {rec ? (
            <article className="rec">
              <div className="rec-badge"><Icon n="star" s={14} style={{ fill: "#fff" }} /> Recommandé pour toi</div>
              <ProdRow p={rec.p} score={rec.score} />
              <ul className="reasons">{rec.reasons.map((r, i) => <li key={i}><Icon n="check" s={16} />{r}</li>)}</ul>
              {rec.warn.map((w, i) => <p className="warn-t sm" key={i}><Icon n="alert" s={14} /> {w}</p>)}
              <p className="saving"><Icon n="trend" s={16} /> {ppk(rec.p) < maxPpk ? `Économie potentielle : ${eur((maxPpk - ppk(rec.p)) * rec.p.kg)} par rapport au produit le plus cher au kilo, à quantité égale.` : "C'est le plus cher au kilo, mais le mieux classé selon tes critères."}</p>
              <div className="row-gap">
                <button className="btn grow" onClick={() => choose(rec.p)}>Choisir ce produit · {eur(effPrice(rec.p))}</button>
                <button className="btn alt" onClick={() => { setProduct(rec.p); setPhase("product"); }} aria-label="Voir la fiche produit"><Icon n="info" /></button>
              </div>
            </article>
          ) : <div className="empty">Aucun produit compatible avec ton profil dans ce rayon.</div>}

          <div className="duo">
            {cheapest && Mini({ key: "c", title: "Le moins cher", icon: "euro", r: cheapest, why: `${eur(ppk(cheapest.p))}/kg${cheapest !== rec && rec ? ` · −${eur(Math.max(0, effPrice(rec.p) - effPrice(cheapest.p)))} vs recommandé` : ""}` })}
            {nb && Mini({ key: "n", title: "Meilleur profil nutritionnel", icon: "leaf", r: nb, why: `Nutri-Score ${nb.p.nutri} · ${String(nb.p.sucre).replace(".", ",")} g sucres · ${String(nb.p.prot).replace(".", ",")} g prot.` })}
          </div>

          {others.length > 0 && <h3 className="h3">Autres alternatives</h3>}
          {others.map((r) => (
            <div className="other" key={r.p.id}>
              <ProdRow p={r.p} score={r.score} small />
              {r.reasons[0] && <p className="mute sm">{r.reasons[0]}</p>}
              {r.warn.map((w, i) => <p className="warn-t sm" key={i}><Icon n="alert" s={14} /> {w}</p>)}
              <div className="row-gap"><button className="btn sm alt" onClick={() => choose(r.p)}>Choisir</button><button className="btn sm ghost" onClick={() => { setProduct(r.p); setPhase("product"); }}>Fiche produit</button></div>
            </div>
          ))}
          {excluded.length > 0 && <>
            <h3 className="h3">Écartés selon ton profil</h3>
            {excluded.map((r) => <div className="other off" key={r.p.id}><ProdRow p={r.p} small /><p className="warn-t sm"><Icon n="alert" s={14} /> {r.warn[0]}{r.p.allergens.length ? ` (${r.p.allergens.map(allergenLabel).join(", ")})` : ""}</p></div>)}
          </>}
          <p className="fine">Prix, compositions et marques fictifs. Dans une version réelle, ces données proviendraient des enseignes partenaires et de bases ouvertes comme Open Food Facts.</p>
        </div>
        <Sheet open={critOpen} onClose={() => setCritOpen(false)} title="Mes critères"><CriteriaEditor s={s} up={up} compact /><button className="btn full" onClick={() => setCritOpen(false)}>Voir le nouveau classement</button></Sheet>
      </div>
    );
  }

  function Mini({ key, title, icon, r, why }) {
    return (
      <div className="mini" key={key}>
        <span className="mini-t"><Icon n={icon} s={15} /> {title}</span>
        <div className="pack sm" style={{ background: r.p.color, color: r.p.ink }}><b>{r.p.brand}</b></div>
        <b className="sm">{r.p.name}</b>
        <span className="price">{eur(effPrice(r.p))}</span>
        <span className="mute sm">{why}</span>
        <button className="btn sm alt" onClick={() => choose(r.p)}>Choisir</button>
      </div>
    );
  }

  function ProductView() {
    const p = product;
    const r = ranked.find((x) => x.p.id === p.id) || rankProducts(PRODUCTS.filter((x) => x.rayon === p.rayon), s, remaining).find((x) => x.p.id === p.id);
    const best = ranked.find((x) => !x.excluded);
    const conflicts = p.allergens.filter((a) => s.profile.allergies.includes(a));
    return (
      <div className="scanner light" role="dialog" aria-modal="true" aria-label="Fiche produit">
        <div className="res-head">
          <button className="icon-btn" onClick={() => setPhase(mode === "rayon" ? "results" : "aim")} aria-label="Retour"><Icon n="left" /></button>
          <div><h2>Fiche produit</h2><span className="mute sm">Code {p.barcode}</span></div>
          <button className="icon-btn" onClick={close} aria-label="Fermer"><Icon n="x" /></button>
        </div>
        <div className="res-body">
          <ProdRow p={p} score={r && r.score} />
          {conflicts.length > 0 && <div className="alert-box"><Icon n="alert" s={18} /> Contient : {conflicts.map(allergenLabel).join(", ")} (déclaré dans ton profil)</div>}
          <div className="facts">
            <div><small>Prix au kilo</small><b>{eur(ppk(p))}</b></div>
            {p.unit && <div><small>Prix par {p.unit.l}</small><b>{eur(effPrice(p) / p.unit.n)}</b></div>}
            <div><small>Origine</small><b>{p.origin}</b></div>
            <div><small>À consommer avant</small><b>{p.dlc > 60 ? Math.round(p.dlc / 30) + " mois" : p.dlc + " jours"}</b></div>
            <div><small>Après ouverture</small><b>{p.cons} jour{p.cons > 1 ? "s" : ""}</b></div>
            <div><small>Labels</small><b>{[p.bio && "Bio", p.local && "Local"].filter(Boolean).join(", ") || "—"}</b></div>
          </div>
          <h3 className="h3">Valeurs nutritionnelles (100 g)</h3>
          <table className="nut"><tbody>
            {[["Énergie", p.kcal + " kcal"], ["Protéines", p.prot + " g"], ["Sucres", p.sucre + " g", p.sucre > 10], ["Matières grasses", p.mg + " g", p.mg > 10], ["Sel", p.sel + " g", p.sel > 1]].map(([k, v, hi]) => <tr key={k}><td>{k}</td><td className={hi ? "warn-t" : ""}>{String(v).replace(".", ",")}</td></tr>)}
          </tbody></table>
          <h3 className="h3">Composition</h3>
          <p>{p.ingr}</p>
          <p className="sm"><b>Allergènes :</b> {p.allergens.length ? p.allergens.map(allergenLabel).join(", ") : "aucun allergène majeur déclaré"}{p.additifs ? ` · ${p.additifs} additif(s)` : ""}</p>
          {r && r.reasons.length > 0 && <><h3 className="h3">Selon tes critères</h3><ul className="reasons">{r.reasons.map((x, i) => <li key={i}><Icon n="check" s={16} />{x}</li>)}</ul></>}
          {best && best.p.id !== p.id && (
            <div className="note-box">
              <b>Mieux classé pour toi dans ce rayon :</b> {best.p.brand} {best.p.name} · {eur(effPrice(best.p))}
              <button className="link" onClick={() => setProduct(best.p)}>Voir ce produit</button>
            </div>
          )}
          <button className="btn full" onClick={() => choose(p)}>Ajouter au panier · {eur(effPrice(p))}</button>
        </div>
      </div>
    );
  }
}

function ProdRow({ p, score, small }) {
  return (
    <div className={"prod" + (small ? " small" : "")}>
      <div className="pack" style={{ background: p.color, color: p.ink }}><b>{p.brand}</b><span>{p.size}</span></div>
      <div className="prod-main">
        <b>{p.brand} · {p.name}</b>
        <span className="mute sm">{p.size} · {eur(ppk(p))}/kg</span>
        <div className="row-gap sm-gap"><Nutri v={p.nutri} />{p.bio && <span className="tag green">Bio</span>}{p.local && <span className="tag green">Local</span>}{p.promo && <span className="tag terra">{p.promo.label}</span>}</div>
      </div>
      <div className="prod-right">
        {p.promo && <s className="mute sm">{eur(p.price)}</s>}
        <b className="price">{eur(effPrice(p))}</b>
        {score != null && <span className="score" aria-label={`Score ${score} sur 100`}>{Math.max(0, score)}<small>/100</small></span>}
      </div>
    </div>
  );
}
