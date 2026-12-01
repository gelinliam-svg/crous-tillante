import React, { useState, useEffect, useRef } from "react";
import { Icon, Sheet, FoodArt, Chip, Stepper, Stars, Toggle } from "./ui.jsx";
import { ALLERGIES, SAFETY, allergenLabel } from "./data.js";
import { eur, uid, pickupCode } from "./logic.js";

const REPLIES = [
  "Pas de souci ! Je serai dans le hall de la résidence sur le créneau. Je t'envoie le point de rendez-vous exact juste avant.",
  "Parfait, à tout à l'heure 🙂 Pense à prendre une boîte ou un sac isotherme.",
  "Oui, c'est toujours au frigo depuis la préparation.",
  "Merci à toi, ça m'évite de jeter !",
];

export const postPrice = (p) => (p.price ? eur(p.price) + (p.unitLabel ? "" : " / portion") : "Gratuit");

export function Community({ s, up, toast, confirm, openPost, setOpenPost }) {
  const [filter, setFilter] = useState("tout");
  const [publish, setPublish] = useState(false);
  const [safety, setSafety] = useState(false);
  const [inbox, setInbox] = useState(false);
  const [chat, setChat] = useState(null);
  const all = [...s.myPosts, ...s.posts];
  const list = all.filter((p) => {
    if (filter === "gratuit") return !p.price;
    if (filter === "vege") return (p.tags || []).some((t) => t === "vegetarien" || t === "vegan");
    if (filter === "allerg") return !p.allergens.some((a) => s.profile.allergies.includes(a));
    return true;
  });
  const post = openPost && all.find((p) => p.id === openPost);
  const convIds = Object.keys(s.convos);

  return (
    <div className="page">
      <div className="page-head">
        <div><h1>Communauté</h1><p className="mute sm">Partage tes surplus, récupère ceux des autres</p></div>
        <button className="icon-btn badge-wrap" onClick={() => setInbox(true)} aria-label="Messages"><Icon n="msg" />{convIds.length > 0 && <span className="badge">{convIds.length}</span>}</button>
      </div>

      <button className="safety" onClick={() => setSafety(true)}>
        <Icon n="shield" s={22} />
        <span><b>Consignes de sécurité alimentaire</b><small>Allergènes, chaîne du froid, conservation : à lire avant un échange</small></span>
        <Icon n="right" s={18} />
      </button>

      <div className="chips">
        {[["tout", "Tout"], ["gratuit", "Gratuit"], ["vege", "Végétarien"], ["allerg", "Sans mes allergènes"]].map(([k, l]) => <Chip key={k} on={filter === k} onClick={() => setFilter(k)}>{l}</Chip>)}
      </div>

      <div className="feed">
        {list.map((p) => <PostCard key={p.id} p={p} s={s} onOpen={() => setOpenPost(p.id)} />)}
        {list.length === 0 && <div className="empty"><p>Aucune annonce ne correspond à ce filtre.</p></div>}
      </div>

      <button className="fab" onClick={() => setPublish(true)}><Icon n="plus" s={22} /> Publier une annonce</button>

      {post && <PostSheet p={post} s={s} up={up} toast={toast} confirm={confirm} close={() => setOpenPost(null)} openChat={() => { setChat(post.id); }} />}
      <PublishSheet open={publish} close={() => setPublish(false)} s={s} up={up} toast={toast} />
      <Sheet open={safety} onClose={() => setSafety(false)} title="Sécurité alimentaire"><SafetyList /><button className="btn full" onClick={() => setSafety(false)}>J'ai lu les consignes</button></Sheet>
      <Sheet open={inbox} onClose={() => setInbox(false)} title="Messages">
        {convIds.length === 0 && <p className="mute">Aucune conversation. Réserve un plat ou écris à un étudiant depuis une annonce.</p>}
        {convIds.map((id) => {
          const p = all.find((x) => x.id === id);
          if (!p) return null;
          const last = s.convos[id][s.convos[id].length - 1];
          return <button className="conv" key={id} onClick={() => { setInbox(false); setChat(id); }}><FoodArt kind={p.art} photo={p.photo} className="art thumb" /><span className="grow"><b>{p.who} · {p.dish}</b><span className="mute sm">{last ? (last.me ? "Toi : " : "") + last.t : ""}</span></span><Icon n="right" s={18} /></button>;
        })}
      </Sheet>
      {chat && <Chat p={all.find((x) => x.id === chat)} s={s} up={up} close={() => setChat(null)} />}
    </div>
  );
}

export function PostCard({ p, s, onOpen, compact }) {
  const conflict = p.allergens.some((a) => s.profile.allergies.includes(a));
  const left = p.portions;
  return (
    <button className={"post" + (compact ? " compact" : "")} onClick={onOpen} aria-label={`${p.dish} proposé par ${p.who}`}>
      <div className="post-img">
        <FoodArt kind={p.art} photo={p.photo} />
        <span className="price-tag">{p.price ? eur(p.price) : "Gratuit"}</span>
        {p.mine && <span className="mine-tag">Ton annonce</span>}
      </div>
      <div className="post-body">
        <b>{p.dish}</b>
        <span className="sm">{left > 0 ? `${left} ${p.unitLabel || (left > 1 ? "portions" : "portion")} disponible${left > 1 ? "s" : ""}` : "Plus de portion disponible"}</span>
        <span className="mute sm who">{p.who}{p.verified && <Icon n="shield" s={13} title="Profil vérifié" />} · <Stars v={p.rating} /> · {p.dist}</span>
        {!compact && <span className="mute sm"><Icon n="clock" s={13} /> {p.slot}</span>}
        {!compact && conflict && <span className="warn-t sm"><Icon n="alert" s={13} /> Contient un de tes allergènes</span>}
      </div>
    </button>
  );
}

function SafetyList() {
  return <ul className="safety-list">{SAFETY.map((x, i) => <li key={i}><Icon n={i === 4 ? "alert" : "check"} s={18} />{x}</li>)}</ul>;
}

function PostSheet({ p, s, up, toast, confirm, close, openChat }) {
  const [qty, setQty] = useState(1);
  const [report, setReport] = useState(false);
  const [why, setWhy] = useState("");
  const [rate, setRate] = useState(0);
  const res = s.comRes.find((r) => r.postId === p.id && r.status !== "annulee");
  const conflicts = p.allergens.filter((a) => s.profile.allergies.includes(a));
  const reported = s.reports.includes(p.id);

  const reserve = () => {
    const q = Math.min(qty, p.portions);
    const r = { id: uid(), postId: p.id, dish: p.dish, who: p.who, qty: q, price: p.price, value: p.value, status: "demandee", code: pickupCode("PT"), at: Date.now() };
    up((n) => {
      n.comRes.push(r);
      const tgt = n.posts.find((x) => x.id === p.id);
      if (tgt) tgt.portions -= q;
      n.convos[p.id] = [...(n.convos[p.id] || []), { me: true, t: `Bonjour ${p.who}, j'ai réservé ${q} ${q > 1 ? "portions" : "portion"} de « ${p.dish} ». Je passe sur ton créneau (${p.slot.split("· ")[1] || p.slot}).` }];
    });
    toast(`Réservation envoyée à ${p.who}`);
    setTimeout(() => up((n) => {
      const x = n.comRes.find((y) => y.id === r.id);
      if (x && x.status === "demandee") x.status = "confirmee";
      n.convos[p.id] = [...(n.convos[p.id] || []), { me: false, t: REPLIES[0] }];
    }), 1600);
  };

  return (
    <Sheet open onClose={close} title={p.dish} full>
      <FoodArt kind={p.art} photo={p.photo} className="art hero" />
      <div className="author">
        <span className="avatar">{p.who[0]}</span>
        <div className="grow"><b>{p.who}</b> {p.verified ? <span className="tag green"><Icon n="shield" s={12} /> {p.mine ? "Toi" : "Vérifié"}</span> : <span className="tag">Non vérifié</span>}<div className="mute sm">{p.kind} · <Stars v={p.rating} n={p.nRatings} /></div></div>
        <span className="price lg">{p.price ? eur(p.price) : "Gratuit"}</span>
      </div>
      {reported && <div className="alert-box soft"><Icon n="flag" s={18} /> Tu as signalé cette annonce. Elle est en cours d'examen par la modération.</div>}
      <div className="facts">
        <div><small>Disponible</small><b>{p.portions} {p.unitLabel || (p.portions > 1 ? "portions" : "portion")}</b></div>
        <div><small>Distance</small><b>{p.dist}</b><span className="mute sm">{p.zone}</span></div>
        <div><small>Préparé</small><b>{p.prep}</b></div>
        <div><small>Créneau de retrait</small><b>{p.slot}</b></div>
        <div className="wide"><small>Conservation</small><b>{p.cons}</b></div>
      </div>
      <p className="fine"><Icon n="pin" s={13} /> L'adresse exacte n'est jamais affichée publiquement. Le lieu de rendez-vous est donné en message privé après réservation.</p>
      <h3 className="h3">Ingrédients</h3>
      <p>{p.ingr}</p>
      <h3 className="h3">Allergènes déclarés</h3>
      <div className="chips wrap">{p.allergens.length ? p.allergens.map((a) => <span key={a} className={"tag" + (conflicts.includes(a) ? " terra" : "")}>{allergenLabel(a)}</span>) : <span className="tag">Aucun allergène majeur déclaré</span>}</div>
      {conflicts.length > 0 && <div className="alert-box"><Icon n="alert" s={18} /> Ce plat contient {conflicts.map(allergenLabel).join(", ")}, que tu as déclaré dans ton profil.</div>}
      <div className="alert-box soft"><Icon n="shield" s={18} /> Informations déclarées par l'auteur, non vérifiées par Crous'Tillante. Vérifie l'aspect, l'odeur et la conservation avant de consommer.</div>

      {p.mine ? (
        <div className="mine-box">
          <b>Ton annonce</b>
          <p className="mute sm">Quand quelqu'un récupère une portion, indique-le ici pour mettre à jour ton tableau de bord.</p>
          <div className="row-gap">
            <button className="btn grow" disabled={p.portions <= 0} onClick={() => { up((n) => { const x = n.myPosts.find((y) => y.id === p.id); x.portions -= 1; x.given = (x.given || 0) + 1; n.sharedPortions += 1; }); toast("Merci ! Une portion partagée de plus", () => up((n) => { const x = n.myPosts.find((y) => y.id === p.id); x.portions += 1; x.given -= 1; n.sharedPortions -= 1; })); }}>Une portion a été récupérée</button>
            <button className="btn alt danger" onClick={() => confirm({ title: "Retirer l'annonce ?", text: "Elle disparaîtra du fil communautaire.", ok: "Retirer", danger: true, onOk: () => { up((n) => { n.myPosts = n.myPosts.filter((y) => y.id !== p.id); }); close(); toast("Annonce retirée"); } })}><Icon n="trash" s={18} /></button>
          </div>
        </div>
      ) : res ? (
        <div className="mine-box">
          <b>Ta réservation · {res.qty} {res.qty > 1 ? "portions" : "portion"}</b>
          <ol className="steps">
            <li className="done">Demande envoyée</li>
            <li className={res.status !== "demandee" ? "done" : "now"}>{res.status === "demandee" ? `En attente de ${p.who}…` : `Confirmée par ${p.who}`}</li>
            <li className={res.status === "recuperee" ? "done" : res.status === "confirmee" ? "now" : ""}>Récupération · code {res.code}</li>
            <li className={res.rated ? "done" : res.status === "recuperee" ? "now" : ""}>Évaluation</li>
          </ol>
          {res.status === "recuperee" && !res.rated && (
            <div className="rate">
              <span>Comment s'est passé l'échange ?</span>
              <div className="row-gap" role="radiogroup" aria-label="Note">
                {[1, 2, 3, 4, 5].map((v) => <button key={v} className="star-btn" role="radio" aria-checked={rate === v} aria-label={v + " étoile" + (v > 1 ? "s" : "")} onClick={() => setRate(v)}><Icon n="star" s={28} style={{ fill: v <= rate ? "#E0A43A" : "none", stroke: "#E0A43A" }} /></button>)}
              </div>
              <button className="btn" disabled={!rate} onClick={() => { up((n) => { n.comRes.find((x) => x.id === res.id).rated = rate; }); toast("Merci pour ton évaluation !"); }}>Envoyer mon avis</button>
            </div>
          )}
          <div className="row-gap">
            <button className="btn alt grow" onClick={openChat}><Icon n="msg" s={18} /> Conversation</button>
            {res.status === "confirmee" && <button className="btn grow" onClick={() => { up((n) => { n.comRes.find((x) => x.id === res.id).status = "recuperee"; }); toast("Récupération confirmée. Bon appétit !"); }}>J'ai récupéré le plat</button>}
          </div>
          {res.status !== "recuperee" && <button className="link danger" onClick={() => confirm({ title: "Annuler ta réservation ?", text: `${p.who} sera prévenu·e et la portion redeviendra disponible.`, ok: "Annuler la réservation", danger: true, onOk: () => { up((n) => { n.comRes.find((x) => x.id === res.id).status = "annulee"; const t = n.posts.find((x) => x.id === p.id); if (t) t.portions += res.qty; }); toast("Réservation annulée"); } })}>Annuler la réservation</button>}
        </div>
      ) : (
        <div className="mine-box">
          {p.portions > 0 ? <>
            <div className="row-between"><span>Portions à réserver</span><Stepper v={Math.min(qty, p.portions)} set={setQty} max={p.portions} label="Portions" /></div>
            <div className="row-gap">
              <button className="btn alt" onClick={openChat} aria-label={"Écrire à " + p.who}><Icon n="msg" s={18} /></button>
              <button className="btn grow" onClick={reserve}>Réserver{p.price ? " · " + eur(p.price * Math.min(qty, p.portions)) : " gratuitement"}</button>
            </div>
          </> : <p className="mute">Toutes les portions ont été réservées.</p>}
        </div>
      )}
      {!p.mine && !reported && <button className="link danger center-block" onClick={() => setReport(true)}><Icon n="flag" s={14} /> Signaler cette annonce</button>}

      <Sheet open={report} onClose={() => setReport(false)} title="Signaler l'annonce">
        <p className="mute">Ton signalement est anonyme. L'équipe de modération examinera l'annonce.</p>
        {["Plat douteux ou mal conservé", "Allergènes non déclarés", "Comportement inapproprié", "Annonce commerciale ou frauduleuse", "Autre raison"].map((r) => (
          <label className="radio" key={r}><input type="radio" name="why" checked={why === r} onChange={() => setWhy(r)} /> {r}</label>
        ))}
        <button className="btn full" disabled={!why} onClick={() => { up((n) => { n.reports.push(p.id); }); setReport(false); toast("Signalement envoyé. Merci de ta vigilance."); }}>Envoyer le signalement</button>
      </Sheet>
    </Sheet>
  );
}

function Chat({ p, s, up, close }) {
  const [t, setT] = useState("");
  const end = useRef(null);
  const msgs = s.convos[p.id] || [];
  useEffect(() => { end.current && end.current.scrollIntoView({ block: "end" }); }, [msgs.length]);
  const send = (e) => {
    e.preventDefault();
    const v = t.trim();
    if (!v) return;
    up((n) => { n.convos[p.id] = [...(n.convos[p.id] || []), { me: true, t: v }]; });
    setT("");
    setTimeout(() => up((n) => { n.convos[p.id] = [...n.convos[p.id], { me: false, t: REPLIES[1 + (n.convos[p.id].length % 3)] }]; }), 1300);
  };
  return (
    <Sheet open onClose={close} title={`${p.who} · ${p.dish}`} full>
      <p className="fine center">Messagerie simulée. Ne partage pas d'informations personnelles sensibles.</p>
      <div className="msgs" aria-live="polite">
        {msgs.length === 0 && <p className="mute center">Écris ton premier message à {p.who}.</p>}
        {msgs.map((m, i) => <div key={i} className={"bubble" + (m.me ? " me" : "")}>{m.t}</div>)}
        <div ref={end} />
      </div>
      <form className="msg-in" onSubmit={send}>
        <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Ton message…" aria-label="Message" />
        <button className="btn" type="submit" aria-label="Envoyer" disabled={!t.trim()}><Icon n="send" s={18} /></button>
      </form>
    </Sheet>
  );
}

function resize(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 520 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

const EMPTY = { photo: null, art: "plat", dish: "", ingr: "", allergens: [], none: false, portions: 2, date: new Date().toISOString().slice(0, 10), time: "19:00", cons: "Réfrigérateur (0–4 °C), à consommer sous 48 h", day: "Aujourd'hui", from: "18:00", to: "20:00", paid: false, price: 1, ok: false };
function PublishSheet({ open, close, s, up, toast }) {
  const [f, setF] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const submit = () => {
    const e = {};
    if (!f.dish.trim()) e.dish = "Indique le nom du plat.";
    if (!f.ingr.trim()) e.ingr = "Liste les ingrédients principaux.";
    if (!f.allergens.length && !f.none) e.all = "Sélectionne les allergènes présents, ou « Aucun allergène majeur ».";
    if (f.from >= f.to) e.slot = "L'heure de fin doit être après l'heure de début.";
    if (!f.ok) e.ok = "Merci de confirmer les consignes de sécurité.";
    setErrs(e);
    if (Object.keys(e).length) return;
    const d = new Date(f.date + "T12:00:00");
    const today = new Date().toISOString().slice(0, 10);
    const p = {
      id: "me-" + uid(), mine: true, who: s.profile.prenom || "Toi", verified: true, kind: "Étudiant·e · " + s.profile.etab.split(" — ")[0], rating: 5, nRatings: 0,
      dish: f.dish.trim(), art: f.art, photo: f.photo, portions: f.portions, dist: "≈ 0 m", zone: "Ton quartier (approximatif)", price: f.paid ? f.price : 0,
      ingr: f.ingr.trim(), allergens: f.none ? [] : f.allergens, prep: (f.date === today ? "Aujourd'hui" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })) + " · " + f.time,
      cons: f.cons, slot: `${f.day} · ${f.from} – ${f.to}`, value: 3.5, tags: [],
    };
    up((n) => { n.myPosts.unshift(p); n.demo.published = true; });
    toast("Annonce publiée dans le fil communautaire");
    setF(EMPTY); setErrs({});
    close();
  };
  return (
    <Sheet open={open} onClose={close} title="Publier une annonce" full>
      <div className="photo-pick">
        <FoodArt kind={f.art} photo={f.photo} className="art hero" />
        <label className="btn alt sm"><Icon n="camera" s={16} /> {f.photo ? "Changer la photo" : "Ajouter une photo"}
          <input type="file" accept="image/*" hidden onChange={async (e) => { const file = e.target.files[0]; if (!file) return; try { set("photo", await resize(file)); } catch { toast("Impossible de lire cette image. Essaie un autre fichier."); } }} />
        </label>
        {f.photo && <button className="link" onClick={() => set("photo", null)}>Retirer la photo</button>}
        {!f.photo && <div className="chips">{[["plat", "Plat"], ["lasagnes", "Gratin"], ["quiche", "Tarte"], ["curry", "Curry"], ["pates", "Pâtes"], ["pommes", "Fruits"], ["pain", "Pain"]].map(([k, l]) => <Chip key={k} on={f.art === k} onClick={() => set("art", k)}>{l}</Chip>)}</div>}
      </div>
      <label className="lab">Nom du plat *<input className="inp" value={f.dish} onChange={(e) => set("dish", e.target.value)} placeholder="Ex. Lasagnes maison" aria-invalid={!!errs.dish} /></label>
      {errs.dish && <p className="err" role="alert">{errs.dish}</p>}
      <label className="lab">Ingrédients *<textarea className="inp" rows="2" value={f.ingr} onChange={(e) => set("ingr", e.target.value)} placeholder="Ex. pâtes, bœuf, tomates, béchamel" aria-invalid={!!errs.ingr} /></label>
      {errs.ingr && <p className="err" role="alert">{errs.ingr}</p>}
      <div className="lab">Allergènes présents *</div>
      <div className="chips wrap">
        <Chip on={f.none} onClick={() => setF((x) => ({ ...x, none: !x.none, allergens: [] }))}>Aucun allergène majeur</Chip>
        {ALLERGIES.map((a) => <Chip key={a.id} on={f.allergens.includes(a.id)} onClick={() => setF((x) => ({ ...x, none: false, allergens: x.allergens.includes(a.id) ? x.allergens.filter((y) => y !== a.id) : [...x.allergens, a.id] }))}>{a.label}</Chip>)}
      </div>
      {errs.all && <p className="err" role="alert">{errs.all}</p>}
      <div className="row-between lab"><span>Nombre de portions</span><Stepper v={f.portions} set={(v) => set("portions", v)} max={20} label="Portions" /></div>
      <div className="grid2">
        <label className="lab">Préparé le<input className="inp" type="date" value={f.date} onChange={(e) => set("date", e.target.value)} /></label>
        <label className="lab">à<input className="inp" type="time" value={f.time} onChange={(e) => set("time", e.target.value)} /></label>
      </div>
      <label className="lab">Conservation
        <select className="inp" value={f.cons} onChange={(e) => set("cons", e.target.value)}>
          <option>Réfrigérateur (0–4 °C), à consommer sous 48 h</option>
          <option>Réfrigérateur (0–4 °C), à consommer sous 24 h</option>
          <option>Congélateur (−18 °C)</option>
          <option>Température ambiante (fruits, pain, biscuits)</option>
        </select>
      </label>
      <div className="lab">Créneau de récupération</div>
      <div className="grid3">
        <select className="inp" value={f.day} onChange={(e) => set("day", e.target.value)} aria-label="Jour"><option>Aujourd'hui</option><option>Demain</option></select>
        <input className="inp" type="time" value={f.from} onChange={(e) => set("from", e.target.value)} aria-label="De" />
        <input className="inp" type="time" value={f.to} onChange={(e) => set("to", e.target.value)} aria-label="À" />
      </div>
      {errs.slot && <p className="err" role="alert">{errs.slot}</p>}
      <div className="row-between lab"><span>Demander une participation</span><Toggle on={f.paid} onChange={(v) => set("paid", v)} label="Demander une participation" /></div>
      {f.paid ? <div className="row-between"><span className="mute sm">Participation symbolique par portion (5 € max.)</span><div className="stepper"><button onClick={() => set("price", Math.max(0.5, f.price - 0.5))} aria-label="Diminuer"><Icon n="minus" s={18} /></button><span>{eur(f.price)}</span><button onClick={() => set("price", Math.min(5, f.price + 0.5))} aria-label="Augmenter"><Icon n="plus" s={18} /></button></div></div> : <p className="mute sm">Ton plat sera proposé gratuitement (don).</p>}
      <label className="check-line"><input type="checkbox" checked={f.ok} onChange={(e) => set("ok", e.target.checked)} /> <span>J'ai déclaré honnêtement les ingrédients et allergènes, et je respecte la chaîne du froid et les <b>consignes de sécurité alimentaire</b>.</span></label>
      {errs.ok && <p className="err" role="alert">{errs.ok}</p>}
      <p className="fine">Ton adresse exacte ne sera pas publiée : seul un quartier approximatif est affiché.</p>
      <button className="btn full" onClick={submit}>Publier l'annonce</button>
    </Sheet>
  );
}
