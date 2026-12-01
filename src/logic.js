import { PRODUCTS, COUPONS, CRITERIA, estimateFor, HISTORY_SEED, OFFERS, POSTS } from "./data.js";

export const eur = (v) => (Math.round(v * 100) / 100).toFixed(2).replace(".", ",") + " €";
export const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const effPrice = (p) => (p.promo ? Math.round(p.price * (1 - p.promo.pct / 100) * 100) / 100 : p.price);
export const ppk = (p) => effPrice(p) / p.kg;
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const fmtDate = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export const weekStart = () => {
  const d = new Date();
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
};
export const uid = () => Math.random().toString(36).slice(2, 9);
export const pickupCode = (prefix) => prefix + "-" + Math.floor(1000 + Math.random() * 9000);

export function initialState() {
  return {
    v: 3,
    onboarded: false,
    largeText: false,
    profile: { prenom: "", etab: "UTBM — Campus de Sevenans", budget: 45, periode: "semaine", personnes: 1, temps: 30, prefs: ["Omnivore"], allergies: [], objectifs: ["Manger équilibré", "Dépenser moins"], enseignes: [] },
    store: "Hyper Belfort Sud",
    tripBudget: 40,
    list: [],
    criteria: CRITERIA.map((c) => ({ id: c.id, on: ["prix", "qp", "nutri", "prot"].includes(c.id) })),
    coupons: [],
    lastScan: null,
    history: HISTORY_SEED,
    offerStock: Object.fromEntries(OFFERS.map((o) => [o.id, o.stock])),
    agRes: [],
    posts: POSTS.map((p) => ({ ...p })),
    myPosts: [],
    comRes: [],
    convos: {},
    reports: [],
    sharedPortions: 0,
    demo: {},
  };
}

// ---------- Prix des articles de la liste ----------
export function itemInfo(it) {
  if (it.productId) {
    const p = byId[it.productId];
    const est = estimateFor(it.name);
    return { unit: effPrice(p), cat: est.cat, product: p, estimated: false };
  }
  const est = estimateFor(it.name);
  return { unit: Math.round(est.p * (it.eco ? 0.75 : 1) * 100) / 100, cat: est.cat, estimated: true, known: est.known };
}

export function couponUsable(c, store) {
  if (c.until < todayISO()) return { ok: false, why: "Bon expiré" };
  if (c.enseigne !== "Toutes" && c.enseigne !== store) return { ok: false, why: "Valable uniquement chez " + c.enseigne };
  return { ok: true };
}

function couponMatchesItem(c, it, cat) {
  if (c.cat) return c.cat === cat;
  if (c.items) return c.items.some((k) => it.name.toLowerCase().includes(k));
  return false;
}

// Calcule le total d'un ensemble d'articles avec les bons actifs
export function priceItems(items, activeIds, store) {
  const active = COUPONS.filter((c) => activeIds.includes(c.id) && couponUsable(c, store).ok);
  let gross = 0, net = 0;
  const disc = {};
  for (const it of items) {
    const inf = itemInfo(it);
    const line = inf.unit * it.qty;
    gross += line;
    let best = null, bestAmt = 0;
    for (const c of active) {
      if (c.type === "seuil" || !couponMatchesItem(c, it, inf.cat)) continue;
      const amt = c.type === "pct" ? (line * c.value) / 100 : Math.min(c.value, line);
      if (amt > bestAmt) { best = c; bestAmt = amt; }
    }
    if (best) disc[best.id] = (disc[best.id] || 0) + bestAmt;
    net += line - bestAmt;
  }
  for (const c of active.filter((c) => c.type === "seuil")) {
    if (net >= c.min) { disc[c.id] = c.value; net -= c.value; }
  }
  const r = (v) => Math.round(v * 100) / 100;
  return { gross: r(gross), net: r(Math.max(0, net)), saved: r(gross - Math.max(0, net)), disc };
}

// Conditions restantes pour un bon (pour l'affichage)
export function couponStatus(c, s) {
  const u = couponUsable(c, s.store);
  if (!u.ok) return u;
  const tot = priceItems(s.list, [], s.store);
  if (c.type === "seuil") {
    const net = priceItems(s.list, s.coupons.filter((x) => x !== c.id), s.store).net;
    return net >= c.min ? { ok: true, why: "Condition remplie" } : { ok: true, pending: true, why: "Encore " + eur(c.min - net) + " pour en profiter" };
  }
  const match = s.list.some((it) => couponMatchesItem(c, it, itemInfo(it).cat));
  return match ? { ok: true, why: "S'applique à ta liste" } : { ok: true, pending: true, why: tot.gross ? "Aucun article concerné dans ta liste" : "S'appliquera dès qu'un article est concerné" };
}

// ---------- Scoring des produits selon les critères ----------
function quality(p) {
  return "EDCBA".indexOf(p.nutri) + (p.bio ? 1 : 0) + (p.local ? 1 : 0) + p.originScore - p.additifs * 0.5 + 2;
}
function metric(p, id, ctx) {
  switch (id) {
    case "prix": return -ppk(p);
    case "qp": return quality(p) / ppk(p);
    case "nutri": return "EDCBA".indexOf(p.nutri);
    case "kcal": return ctx.gain ? p.kcal : -p.kcal;
    case "prot": return p.prot;
    case "ssg": return -(p.sucre + p.sel * 10 + p.mg);
    case "origine": return p.originScore;
    case "local": return p.local ? 1 : 0;
    case "bio": return p.bio ? 1 : 0;
    case "dlc": return p.dlc;
    case "conservation": return p.cons;
    case "compo": return -(p.nIngr + p.additifs * 2);
    case "promo": return p.promo ? 1 : 0;
    default: return 0;
  }
}
const REASON = {
  prix: (p) => `Prix au kilo le plus bas (${eur(ppk(p))}/kg)`,
  qp: () => "Excellent rapport qualité-prix",
  nutri: (p) => `Nutri-Score ${p.nutri}`,
  kcal: (p, ctx) => (ctx.gain ? `Apport énergétique élevé (${p.kcal} kcal/100 g)` : `Apport calorique modéré (${p.kcal} kcal/100 g)`),
  prot: (p) => `Riche en protéines (${String(p.prot).replace(".", ",")} g/100 g)`,
  ssg: () => "Peu de sucre, de sel et de matières grasses",
  origine: (p) => `Origine : ${p.origin}`,
  local: (p) => `Produit local (${p.origin.split("· ")[1] || p.origin})`,
  bio: () => "Issu de l'agriculture biologique",
  dlc: (p) => `Date limite éloignée (${p.dlc > 60 ? Math.round(p.dlc / 30) + " mois" : p.dlc + " jours"})`,
  conservation: (p) => `Se conserve ${p.cons} jours après ouverture`,
  compo: (p) => `Composition courte (${p.nIngr} ingrédient${p.nIngr > 1 ? "s" : ""}${p.additifs ? "" : ", sans additif"})`,
  promo: (p) => `En promotion (${p.promo.label})`,
};
export const critLabel = (id) => CRITERIA.find((c) => c.id === id).label;

export function rankProducts(products, s, remaining) {
  const active = s.criteria.filter((c) => c.on);
  const ctx = { gain: s.profile.objectifs.includes("Prise de masse") };
  const vegan = s.profile.prefs.includes("Vegan");
  const allergies = s.profile.allergies;
  const norms = {};
  for (const c of active) {
    const vals = products.map((p) => metric(p, c.id, ctx));
    const mn = Math.min(...vals), mx = Math.max(...vals);
    norms[c.id] = Object.fromEntries(products.map((p, i) => [p.id, mx === mn ? 0.5 : (vals[i] - mn) / (mx - mn)]));
  }
  const W = active.map((c, i) => ({ id: c.id, w: active.length - i }));
  const sumW = W.reduce((a, b) => a + b.w, 0) || 1;
  return products
    .map((p) => {
      const warn = [];
      const conflicts = p.allergens.filter((a) => allergies.includes(a));
      if (conflicts.length) warn.push("Contient un allergène de ton profil");
      if (vegan && !p.vegan) warn.push("Non compatible avec une alimentation vegan");
      const overBudget = effPrice(p) > remaining;
      if (overBudget) warn.push("Dépasse ton budget restant");
      let score = active.length ? (W.reduce((a, { id, w }) => a + w * norms[id][p.id], 0) / sumW) * 100 : 50;
      if (overBudget) score -= 25;
      const excluded = conflicts.length > 0 || (vegan && !p.vegan);
      const reasons = W.filter(({ id }) => norms[id][p.id] >= 0.75 && !(id === "promo" && !p.promo) && !(id === "local" && !p.local) && !(id === "bio" && !p.bio))
        .slice(0, 3)
        .map(({ id }) => REASON[id](p, ctx));
      if (!overBudget) reasons.push(`Rentre dans ton budget restant (${eur(remaining)})`);
      return { p, score: Math.round(score), warn, excluded, reasons };
    })
    .sort((a, b) => (a.excluded - b.excluded) || b.score - a.score);
}

export function nutriBest(products) {
  return [...products].sort((a, b) => "EDCBA".indexOf(b.nutri) - "EDCBA".indexOf(a.nutri) || (a.sucre + a.sel * 10 + a.mg) - (b.sucre + b.sel * 10 + b.mg) || b.prot - a.prot)[0];
}

// ---------- Statistiques globales (accueil + tableau de bord) ----------
export function weeklyBudget(profile) {
  return profile.periode === "mois" ? Math.round((profile.budget / 4.33) * 100) / 100 : profile.budget;
}
export function stats(s) {
  const ws = weekStart();
  const cart = s.list.filter((i) => i.done);
  const cartP = priceItems(cart, s.coupons, s.store);
  const tripsWeek = s.history.filter((h) => h.date >= ws);
  const agActive = s.agRes.filter((r) => r.status !== "annulee");
  const comActive = s.comRes.filter((r) => r.status !== "annulee");
  const agSpent = agActive.reduce((a, r) => a + r.price * r.qty, 0);
  const comSpent = comActive.reduce((a, r) => a + r.price * r.qty, 0);
  const tripSpent = tripsWeek.reduce((a, h) => a + h.total, 0);
  const spentWeek = tripSpent + cartP.net + agSpent + comSpent;
  const wb = weeklyBudget(s.profile);
  const savCoupons = s.history.reduce((a, h) => a + h.saved, 0) + cartP.saved;
  const savAg = agActive.reduce((a, r) => a + (r.before - r.price) * r.qty, 0);
  const savCom = comActive.reduce((a, r) => a + Math.max(0, r.value - r.price) * r.qty, 0);
  const portionsGot = comActive.filter((r) => r.status === "recuperee").reduce((a, r) => a + r.qty, 0);
  const portionsReserved = comActive.reduce((a, r) => a + r.qty, 0);
  return {
    wb, spentWeek, remaining: wb - spentWeek, tripSpent, cartNet: cartP.net, cartSaved: cartP.saved, agSpent, comSpent,
    savCoupons, savAg, savCom, savTotal: savCoupons + savAg + savCom, portionsGot, portionsReserved,
  };
}
