// Données de démonstration — toutes fictives, contextualisées Belfort / campus de Sevenans.

export const ETABLISSEMENTS = [
  "UTBM — Campus de Sevenans",
  "UTBM — Site de Belfort",
  "UTBM — Site de Montbéliard",
  "IUT Nord Franche-Comté — Belfort",
  "Autre établissement",
];
export const TEMPS = [
  { v: 15, label: "Moins de 15 min" },
  { v: 30, label: "15 à 30 min" },
  { v: 45, label: "30 à 45 min" },
  { v: 90, label: "Plus de 45 min" },
];
export const PREFS = ["Omnivore", "Végétarien", "Vegan", "Pescétarien", "Sans porc", "Halal"];
export const ALLERGIES = [
  { id: "gluten", label: "Gluten" },
  { id: "lait", label: "Lactose" },
  { id: "oeuf", label: "Œufs" },
  { id: "arachide", label: "Arachides" },
  { id: "fruits-coque", label: "Fruits à coque" },
  { id: "soja", label: "Soja" },
  { id: "poisson", label: "Poisson" },
  { id: "crustaces", label: "Crustacés" },
  { id: "sesame", label: "Sésame" },
  { id: "celeri", label: "Céleri" },
  { id: "moutarde", label: "Moutarde" },
];
export const allergenLabel = (id) => (ALLERGIES.find((a) => a.id === id) || { label: id }).label;
export const OBJECTIFS = ["Manger équilibré", "Plus de protéines", "Moins de sucre", "Prise de masse", "Perte de poids", "Dépenser moins"];
export const ENSEIGNES_PREF = ["Leclerc", "Carrefour", "Lidl", "Aldi", "Intermarché", "Super U", "Auchan", "Commerces de quartier"];

// Magasins fictifs du prototype
export const STORES = ["Hyper Belfort Sud", "Proxi Techn'hom", "Épicerie du Campus"];

export const CATS = {
  "fruits-legumes": "Fruits & légumes",
  frais: "Produits frais",
  epicerie: "Épicerie",
  boulangerie: "Boulangerie",
  autre: "Autres",
};

// Estimations de prix pour les articles génériques de la liste
export const ESTIMATES = {
  "pâtes": { p: 1.2, cat: "epicerie", rayon: "pates" },
  poulet: { p: 5.5, cat: "frais" },
  tomates: { p: 2.5, cat: "fruits-legumes" },
  "œufs": { p: 2.9, cat: "frais", rayon: "oeufs" },
  yaourts: { p: 2.1, cat: "frais", rayon: "yaourts" },
  pommes: { p: 2.8, cat: "fruits-legumes" },
  riz: { p: 1.5, cat: "epicerie" },
  lait: { p: 1.05, cat: "frais" },
  thon: { p: 3.2, cat: "epicerie" },
  pain: { p: 1.2, cat: "boulangerie" },
  bananes: { p: 1.9, cat: "fruits-legumes" },
  carottes: { p: 1.3, cat: "fruits-legumes" },
  oignons: { p: 1.4, cat: "fruits-legumes" },
  courgettes: { p: 2.2, cat: "fruits-legumes" },
  salade: { p: 1.1, cat: "fruits-legumes" },
  fromage: { p: 2.4, cat: "frais" },
  beurre: { p: 2.3, cat: "frais" },
  "crème": { p: 1.2, cat: "frais" },
  jambon: { p: 2.2, cat: "frais" },
  lentilles: { p: 1.4, cat: "epicerie" },
  "pois chiches": { p: 1.1, cat: "epicerie" },
  "coulis de tomate": { p: 1.1, cat: "epicerie" },
  farine: { p: 0.9, cat: "epicerie" },
  "lait de coco": { p: 1.6, cat: "epicerie" },
  "épices curry": { p: 1.3, cat: "epicerie" },
};
export const estimateFor = (name) => {
  const k = name.trim().toLowerCase();
  if (ESTIMATES[k]) return { ...ESTIMATES[k], known: true };
  const hit = Object.keys(ESTIMATES).find((e) => k.includes(e) || e.includes(k));
  return hit ? { ...ESTIMATES[hit], known: true } : { p: 2, cat: "autre", known: false };
};
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Rayons scannables
export const RAYONS = {
  pates: { label: "Pâtes", listName: "Pâtes", cat: "epicerie" },
  yaourts: { label: "Yaourts", listName: "Yaourts", cat: "frais" },
  oeufs: { label: "Œufs", listName: "Œufs", cat: "frais" },
};

// Produits fictifs (marques inventées)
const P = (o) => ({ promo: null, additifs: 0, allergens: [], vegan: true, local: false, bio: false, ...o });
export const PRODUCTS = [
  P({ id: "pa1", rayon: "pates", brand: "Essentiel", name: "Coquillettes", size: "1 kg", kg: 1, price: 0.95, nutri: "A", kcal: 357, prot: 12, sucre: 3, sel: 0.01, mg: 1.5, origin: "Union européenne", originScore: 0.5, dlc: 540, cons: 3, ingr: "Semoule de blé dur, eau", nIngr: 2, allergens: ["gluten"], color: "#F2C14E", ink: "#3A2A00", barcode: "3760012345017" }),
  P({ id: "pa2", rayon: "pates", brand: "Bellami", name: "Penne rigate", size: "500 g", kg: 0.5, price: 1.69, promo: { pct: 20, label: "−20 % cette semaine" }, nutri: "A", kcal: 359, prot: 12.5, sucre: 3.5, sel: 0.01, mg: 1.6, origin: "Italie", originScore: 0.6, dlc: 720, cons: 3, ingr: "Semoule de blé dur, eau", nIngr: 2, allergens: ["gluten"], color: "#1F4E9C", ink: "#fff", barcode: "8001234500211" }),
  P({ id: "pa3", rayon: "pates", brand: "Le Moulin Comtois", name: "Torsades aux œufs frais", size: "500 g", kg: 0.5, price: 2.45, nutri: "A", kcal: 375, prot: 14.5, sucre: 2.8, sel: 0.05, mg: 3.2, origin: "France · Doubs", originScore: 1, local: true, dlc: 365, cons: 3, ingr: "Semoule de blé dur, œufs frais 20 %, eau", nIngr: 3, allergens: ["gluten", "oeuf"], vegan: false, color: "#7A3E1D", ink: "#fff", barcode: "3760098760031" }),
  P({ id: "pa4", rayon: "pates", brand: "BioNature", name: "Spaghetti complets bio", size: "500 g", kg: 0.5, price: 1.99, nutri: "A", kcal: 348, prot: 13, sucre: 3, sel: 0.01, mg: 2.2, origin: "Italie", originScore: 0.6, bio: true, dlc: 600, cons: 3, ingr: "Semoule complète de blé dur bio, eau", nIngr: 2, allergens: ["gluten"], color: "#4E7D3A", ink: "#fff", barcode: "3760055500048" }),
  P({ id: "pa5", rayon: "pates", brand: "Libera", name: "Fusilli sans gluten", size: "400 g", kg: 0.4, price: 2.79, nutri: "A", kcal: 360, prot: 7, sucre: 0.5, sel: 0.01, mg: 1.8, origin: "Italie", originScore: 0.6, dlc: 480, cons: 3, ingr: "Farine de maïs 70 %, farine de riz 30 %", nIngr: 2, color: "#F4F1EA", ink: "#2A2724", barcode: "8009876500055" }),

  P({ id: "yo1", rayon: "yaourts", brand: "Essentiel", name: "Yaourts nature ×8", size: "8 × 125 g", kg: 1, price: 1.39, nutri: "A", kcal: 50, prot: 4, sucre: 4.6, sel: 0.12, mg: 1.2, origin: "France", originScore: 0.9, dlc: 21, cons: 1, ingr: "Lait demi-écrémé, ferments lactiques", nIngr: 2, allergens: ["lait"], vegan: false, color: "#E8F0FA", ink: "#1F3D6B", barcode: "3760012345109" }),
  P({ id: "yo2", rayon: "yaourts", brand: "Laiterie du Territoire", name: "Yaourts fermiers nature ×4", size: "4 × 125 g", kg: 0.5, price: 1.95, nutri: "A", kcal: 62, prot: 4.3, sucre: 4.8, sel: 0.11, mg: 3, origin: "France · Territoire de Belfort", originScore: 1, local: true, dlc: 25, cons: 1, ingr: "Lait entier, ferments lactiques", nIngr: 2, allergens: ["lait"], vegan: false, color: "#2F6B4F", ink: "#fff", barcode: "3760077700112" }),
  P({ id: "yo3", rayon: "yaourts", brand: "BioNature", name: "Yaourts bio nature ×4", size: "4 × 125 g", kg: 0.5, price: 2.29, nutri: "A", kcal: 55, prot: 4.2, sucre: 4.7, sel: 0.12, mg: 1.6, origin: "France", originScore: 0.9, bio: true, dlc: 24, cons: 1, ingr: "Lait demi-écrémé bio, ferments lactiques", nIngr: 2, allergens: ["lait"], vegan: false, color: "#8FBF6A", ink: "#163010", barcode: "3760055500123" }),
  P({ id: "yo4", rayon: "yaourts", brand: "Fruix", name: "Yaourts aux fruits ×8", size: "8 × 125 g", kg: 1, price: 2.49, promo: { pct: 30, label: "−30 % (lot)" }, nutri: "C", kcal: 98, prot: 3.4, sucre: 13.5, sel: 0.1, mg: 2.6, origin: "Allemagne", originScore: 0.4, dlc: 28, cons: 1, ingr: "Lait, sucre, préparation de fruits 10 %, amidon, arômes, colorants", nIngr: 8, additifs: 3, allergens: ["lait"], vegan: false, color: "#E2457A", ink: "#fff", barcode: "4001234500134" }),
  P({ id: "yo5", rayon: "yaourts", brand: "Soja Végé", name: "Dessert soja nature ×4", size: "4 × 100 g", kg: 0.4, price: 2.15, nutri: "A", kcal: 45, prot: 3.8, sucre: 0.6, sel: 0.1, mg: 2.2, origin: "France", originScore: 0.9, dlc: 35, cons: 2, ingr: "Eau, soja décortiqué 7,8 %, ferments, citrate de calcium", nIngr: 4, additifs: 1, allergens: ["soja"], color: "#F4EAD5", ink: "#4B3A16", barcode: "3760088800145" }),

  P({ id: "oe1", rayon: "oeufs", brand: "Essentiel", name: "Œufs élevés au sol ×12", size: "12 œufs", kg: 0.72, unit: { n: 12, l: "œuf" }, price: 2.39, nutri: "A", kcal: 143, prot: 12.6, sucre: 0.4, sel: 0.36, mg: 9.9, origin: "France", originScore: 0.9, dlc: 28, cons: 28, ingr: "Œufs de poules élevées au sol", nIngr: 1, allergens: ["oeuf"], vegan: false, color: "#F0E2C8", ink: "#4B3A16", barcode: "3760012345208" }),
  P({ id: "oe2", rayon: "oeufs", brand: "Ferme des Vosges", name: "Œufs plein air ×6", size: "6 œufs", kg: 0.36, unit: { n: 6, l: "œuf" }, price: 1.99, nutri: "A", kcal: 143, prot: 12.6, sucre: 0.4, sel: 0.36, mg: 9.9, origin: "France · Vosges", originScore: 1, local: true, dlc: 28, cons: 28, ingr: "Œufs de poules élevées en plein air", nIngr: 1, allergens: ["oeuf"], vegan: false, color: "#C4532F", ink: "#fff", barcode: "3760066600219" }),
  P({ id: "oe3", rayon: "oeufs", brand: "BioNature", name: "Œufs bio ×6", size: "6 œufs", kg: 0.36, unit: { n: 6, l: "œuf" }, price: 2.49, nutri: "A", kcal: 143, prot: 12.6, sucre: 0.4, sel: 0.36, mg: 9.9, origin: "France", originScore: 0.9, bio: true, dlc: 28, cons: 28, ingr: "Œufs de poules élevées en agriculture biologique", nIngr: 1, allergens: ["oeuf"], vegan: false, color: "#4E7D3A", ink: "#fff", barcode: "3760055500222" }),
  P({ id: "oe4", rayon: "oeufs", brand: "Essentiel", name: "Œufs plein air ×12", size: "12 œufs", kg: 0.72, unit: { n: 12, l: "œuf" }, price: 3.15, promo: { pct: 10, label: "−10 % carte fidélité" }, nutri: "A", kcal: 143, prot: 12.6, sucre: 0.4, sel: 0.36, mg: 9.9, origin: "France", originScore: 0.9, dlc: 28, cons: 28, ingr: "Œufs de poules élevées en plein air", nIngr: 1, allergens: ["oeuf"], vegan: false, color: "#F2C14E", ink: "#3A2A00", barcode: "3760012345215" }),
];

export const CRITERIA = [
  { id: "prix", label: "Prix le plus bas" },
  { id: "qp", label: "Meilleur rapport qualité-prix" },
  { id: "nutri", label: "Qualité nutritionnelle" },
  { id: "kcal", label: "Apport calorique adapté" },
  { id: "prot", label: "Teneur en protéines" },
  { id: "ssg", label: "Peu de sucre, sel et gras" },
  { id: "origine", label: "Origine France" },
  { id: "local", label: "Produits locaux" },
  { id: "bio", label: "Produits biologiques" },
  { id: "dlc", label: "Date limite éloignée" },
  { id: "conservation", label: "Conservation après ouverture" },
  { id: "compo", label: "Composition simple" },
  { id: "promo", label: "Promotions disponibles" },
];

export const COUPONS = [
  { id: "c1", title: "−20 % sur les fruits et légumes", enseigne: "Toutes", categorie: "Fruits & légumes", cat: "fruits-legumes", type: "pct", value: 20, until: "2026-12-31", cond: "Sur tous les fruits et légumes frais, sans minimum d'achat." },
  { id: "c2", title: "−3 € dès 25 € d'achat", enseigne: "Hyper Belfort Sud", categorie: "Tout le panier", type: "seuil", value: 3, min: 25, until: "2026-12-20", cond: "Valable dès 25 € d'achat après les autres réductions." },
  { id: "c3", title: "−15 % sur les produits frais", enseigne: "Toutes", categorie: "Produits frais", cat: "frais", type: "pct", value: 15, until: "2026-12-15", cond: "Yaourts, œufs, viandes, fromages et produits laitiers." },
  { id: "c4", title: "−10 % sur les essentiels", enseigne: "Proxi Techn'hom", categorie: "Épicerie", items: ["pâtes", "riz", "œufs", "lait", "farine"], type: "pct", value: 10, until: "2027-01-10", cond: "Pâtes, riz, œufs, lait et farine." },
  { id: "c5", title: "−25 % en boulangerie", enseigne: "Épicerie du Campus", categorie: "Boulangerie", cat: "boulangerie", type: "pct", value: 25, until: "2026-12-12", cond: "Pains et viennoiseries du jour." },
  { id: "c6", title: "−1 € sur les légumineuses", enseigne: "Toutes", categorie: "Épicerie", items: ["lentilles", "pois chiches"], type: "fixe", value: 1, until: "2026-11-28", cond: "Lentilles ou pois chiches, 1 achat minimum." },
];

export const MEALS = [
  { id: "m1", name: "Pâtes au thon et tomates", min: 15, cost: 1.6, art: "pates", diet: ["Omnivore", "Pescétarien", "Sans porc", "Halal"], items: ["Pâtes", "Thon", "Coulis de tomate", "Oignons"] },
  { id: "m2", name: "Omelette aux légumes", min: 10, cost: 1.2, art: "oeufs", diet: ["Omnivore", "Végétarien", "Pescétarien", "Sans porc", "Halal"], items: ["Œufs", "Tomates", "Oignons", "Fromage"] },
  { id: "m3", name: "Poulet curry et riz", min: 25, cost: 2.3, art: "curry", diet: ["Omnivore", "Sans porc"], items: ["Poulet", "Riz", "Lait de coco", "Épices curry"] },
  { id: "m4", name: "Dahl de lentilles", min: 30, cost: 1.1, art: "riz", diet: ["Omnivore", "Végétarien", "Vegan", "Pescétarien", "Sans porc", "Halal"], items: ["Lentilles", "Lait de coco", "Oignons", "Riz"] },
  { id: "m5", name: "Bol yaourt, pommes et bananes", min: 5, cost: 0.9, art: "pommes", diet: ["Omnivore", "Végétarien", "Pescétarien", "Sans porc", "Halal"], items: ["Yaourts", "Pommes", "Bananes"] },
  { id: "m6", name: "Poêlée courgettes, pois chiches", min: 20, cost: 1.4, art: "legumes", diet: ["Omnivore", "Végétarien", "Vegan", "Pescétarien", "Sans porc", "Halal"], items: ["Courgettes", "Pois chiches", "Oignons", "Riz"] },
];

// Offres anti-gaspi (commerces fictifs). x/y = position sur la carte simulée.
export const OFFERS = [
  { id: "a1", shop: "Boulangerie de Sevenans", type: "Boulangerie", art: "pain", what: "Panier pains & viennoiseries", dist: 0.8, place: "Sevenans", before: 9, price: 3.49, slot: "Aujourd'hui · 18:30 – 19:00", stock: 3, tags: ["vegetarien"], allergens: ["gluten", "lait", "oeuf"], info: "Assortiment du jour : baguettes, pain de campagne, 2 à 3 viennoiseries.", x: 118, y: 212 },
  { id: "a2", shop: "Hyper Belfort Sud", type: "Supermarché", art: "legumes", what: "Panier fruits & légumes", dist: 2.6, place: "Andelnans", before: 12, price: 4.49, slot: "Aujourd'hui · 19:00 – 19:30", stock: 5, tags: ["vegetarien", "vegan"], allergens: [], info: "Environ 3 kg de fruits et légumes de saison, légèrement abîmés mais bons.", x: 178, y: 176 },
  { id: "a3", shop: "Cafétéria du campus (exemple)", type: "Resto U", art: "sandwich", what: "Sandwichs & salades fin de service", dist: 0.2, place: "Campus de Sevenans", before: 6, price: 2, slot: "Aujourd'hui · 13:45 – 14:15", stock: 4, tags: [], allergens: ["gluten", "lait", "oeuf", "moutarde"], info: "Exemple de partenariat envisagé avec la restauration universitaire.", partner: true, x: 92, y: 236 },
  { id: "a4", shop: "Le Comptoir Techn'hom", type: "Restaurant", art: "plat", what: "Plats du jour", dist: 6.1, place: "Belfort · Techn'hom", before: 11, price: 3.99, slot: "Aujourd'hui · 14:00 – 14:30", stock: 2, tags: [], allergens: ["gluten", "lait"], info: "Deux plats du jour à réchauffer. Contenu exact selon les invendus.", x: 246, y: 96 },
  { id: "a5", shop: "Wok Danjoutin", type: "Restaurant", art: "wok", what: "Box nouilles sautées", dist: 4.3, place: "Danjoutin", before: 10, price: 3.5, slot: "Aujourd'hui · 21:00 – 21:30", stock: 3, tags: ["sans-porc"], allergens: ["gluten", "soja", "sesame", "oeuf"], info: "Box nouilles ou riz sauté, légumes et poulet.", x: 216, y: 150 },
  { id: "a6", shop: "Épicerie Vrac & Co", type: "Commerce de proximité", art: "epicerie", what: "Panier épicerie vrac", dist: 7.9, place: "Belfort centre", before: 8, price: 2.99, slot: "Demain · 18:00 – 19:00", stock: 6, tags: ["vegetarien", "vegan"], allergens: ["gluten", "fruits-coque"], info: "Céréales, légumineuses et fruits secs proches de la date de durabilité minimale.", x: 268, y: 58 },
  { id: "a7", shop: "Boulangerie du Lion", type: "Boulangerie", art: "viennoiserie", what: "Panier viennoiseries", dist: 7.4, place: "Belfort · Faubourg de France", before: 10, price: 3.99, slot: "Aujourd'hui · 19:15 – 19:45", stock: 1, tags: ["vegetarien"], allergens: ["gluten", "lait", "oeuf", "fruits-coque"], info: "Croissants, pains au chocolat et une pâtisserie du jour.", x: 254, y: 76 },
];

export const POSTS = [
  { id: "p1", who: "Lucas", verified: true, kind: "Étudiant UTBM", rating: 4.8, nRatings: 12, dish: "Lasagnes maison", art: "lasagnes", portions: 2, dist: "≈ 350 m", zone: "Résidence étudiante, Sevenans", price: 0, ingr: "Pâtes à lasagnes, bœuf haché, coulis de tomate, béchamel, emmental", allergens: ["gluten", "lait"], prep: "Hier · 19:30", cons: "Réfrigérateur (0–4 °C), à consommer sous 48 h", slot: "Aujourd'hui · 18:00 – 20:00", value: 4 },
  { id: "p2", who: "Inès", verified: true, kind: "Étudiante UTBM", rating: 4.9, nRatings: 7, dish: "Quiche aux légumes", art: "quiche", portions: 1, dist: "≈ 1,2 km", zone: "Sevenans centre", price: 0, ingr: "Pâte brisée, œufs, crème, courgettes, poivrons, emmental", allergens: ["gluten", "oeuf", "lait"], prep: "Aujourd'hui · 12:00", cons: "Réfrigérateur, à consommer sous 48 h", slot: "Aujourd'hui · 17:30 – 19:00", value: 3, tags: ["vegetarien"] },
  { id: "p3", who: "Mehdi", verified: true, kind: "Étudiant IUT", rating: 4.6, nRatings: 9, dish: "Curry de poulet", art: "curry", portions: 2, dist: "≈ 3 km", zone: "Andelnans", price: 2, ingr: "Poulet, lait de coco, oignons, épices, riz basmati", allergens: [], prep: "Aujourd'hui · 13:00", cons: "Réfrigérateur, à consommer sous 24 h", slot: "Aujourd'hui · 19:00 – 20:30", value: 4.5, tags: ["sans-porc", "halal"] },
  { id: "p4", who: "Martine", verified: true, kind: "Habitante vérifiée", rating: 5, nRatings: 21, dish: "Pommes du jardin (≈ 2 kg)", art: "pommes", portions: 4, dist: "≈ 2 km", zone: "Bermont", price: 0, ingr: "Pommes non traitées", allergens: [], prep: "Cueillies hier", cons: "Endroit frais et sec, plusieurs semaines", slot: "Demain · 10:00 – 12:00", value: 2, unitLabel: "sachets", tags: ["vegetarien", "vegan"] },
  { id: "p5", who: "Thomas", verified: false, kind: "Profil en cours de vérification", rating: 4.2, nRatings: 3, dish: "Riz cantonais", art: "riz", portions: 3, dist: "≈ 6,5 km", zone: "Belfort · Techn'hom", price: 1, ingr: "Riz, œufs, petits pois, jambon, sauce soja", allergens: ["oeuf", "soja", "gluten"], prep: "Aujourd'hui · 12:30", cons: "Réfrigérateur, à consommer sous 24 h", slot: "Aujourd'hui · 18:30 – 19:30", value: 3.5 },
];

export const HISTORY_SEED = [
  { id: "h1", date: "2026-11-03", store: "Hyper Belfort Sud", total: 38.2, saved: 2.1, n: 14 },
  { id: "h2", date: "2026-11-10", store: "Proxi Techn'hom", total: 41.5, saved: 1.4, n: 16 },
  { id: "h3", date: "2026-11-17", store: "Hyper Belfort Sud", total: 35.9, saved: 3.8, n: 13 },
  { id: "h4", date: "2026-11-24", store: "Épicerie du Campus", total: 33.4, saved: 4.2, n: 12 },
];

export const SAFETY = [
  "Vérifiez toujours la liste des allergènes déclarés et posez vos questions à la personne avant de récupérer un plat.",
  "Les plats préparés doivent rester au réfrigérateur (0–4 °C). Prévoyez un sac isotherme pour le transport.",
  "Consommez les plats cuisinés dans les 24 à 48 h suivant leur préparation et réchauffez-les à cœur (au moins 63 °C).",
  "En cas de doute sur l'odeur, l'aspect ou la conservation, ne consommez pas le plat.",
  "Crous'Tillante ne contrôle pas les plats : les informations sont déclarées par leurs auteurs et ne garantissent pas leur sécurité.",
  "Récupérez les plats dans un lieu public ou un hall de résidence. Les adresses exactes ne sont jamais affichées publiquement.",
];
