// ===== À PERSONNALISER =====
const PRENOM = "Desiria";
const TITRE = "DESIRIA❤️";
const MESSAGE = `Je veux juste de dire je vais t'ecouter mais essaie de me comprendre
c'est ma filière qui fait sa sinn toi m tu me connais nn.`;

// ===== PRÉPARATION =====
const canvas = document.getElementById("ciel");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);
let L, H, lanternes = [], minuteries = [];

function redimensionner() {
  L = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
}
redimensionner();
addEventListener("resize", redimensionner);

// Une lanterne : elle part du bas et va vers une cible (cx, cy)
function creerLanterne() {
  return {
    x: Math.random() * L,
    y: H + Math.random() * H,
    taille: 3 + Math.random() * 3,
    vitesse: 0.6 + Math.random() * 1.4,
    phase: Math.random() * 6,
    cx: null, cy: null
  };
}

// ===== LES FORMES =====
function pointsCoeur(n) {
  const e = Math.min(L, H) / 40;          // échelle du cœur
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const epais = 0.93 + Math.random() * 0.14;
    return { x: L / 2 + x * e * epais, y: H * 0.42 - y * e * epais };
  });
}

function pointsTexte(mot) {
  // on écrit le mot sur un canvas invisible, puis on lit ses pixels
  const c = document.createElement("canvas");
  c.width = L; c.height = H;
  const g = c.getContext("2d");
  let police = Math.min(L * 0.4, 220);
  g.font = `italic bold ${police}px Georgia`;
  police *= Math.min(1, (L * 0.9) / g.measureText(mot).width);
  g.font = `italic bold ${police}px Georgia`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(mot, L / 2, H * 0.4);

  const pixels = g.getImageData(0, 0, L, H).data;
  const pas = Math.max(4, Math.round(police / 28));
  const points = [];
  for (let y = 0; y < H; y += pas)
    for (let x = 0; x < L; x += pas)
      if (pixels[(y * L + x) * 4 + 3] > 128) points.push({ x, y });
  return points;
}

// Donne une cible à chaque lanterne
function former(points) {
  while (lanternes.length < points.length) lanternes.push(creerLanterne());
  lanternes.forEach((l, i) => {
    const p = points[i];
    l.cx = p ? p.x : null;   // les lanternes en trop s'envolent
    l.cy = p ? p.y : null;
  });
}

// ===== DESSIN =====
function dessinerDecor() {
  ctx.fillStyle = "#2a1248";               // montagnes
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= L + 40; x += 40)
    ctx.lineTo(x, H * 0.82 - Math.sin(x / 90) * 18 - Math.sin(x / 37) * 8);
  ctx.lineTo(L, H);
  ctx.fill();
  ctx.fillStyle = "#160a2c";               // lac
  ctx.fillRect(0, H * 0.86, L, H * 0.14);
}

function dessinerLanterne(l, temps) {
  const s = l.taille;
  const lueur = 0.8 + Math.sin(temps / 150 + l.phase) * 0.2;  // flamme
  ctx.globalAlpha = 0.25 * lueur;
  ctx.fillStyle = "#ffb347";
  ctx.beginPath();
  ctx.arc(l.x, l.y, s * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = lueur;
  ctx.fillStyle = "#ffd36b";
  ctx.beginPath();
  ctx.ellipse(l.x, l.y, s * 0.7, s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function animer(temps) {
  ctx.clearRect(0, 0, L, H);
  dessinerDecor();
  for (const l of lanternes) {
    if (l.cx === null) {                   // vol libre vers le haut
      l.y -= l.vitesse;
      l.x += Math.sin(temps / 900 + l.phase) * 0.4;
      if (l.y < -20) { l.y = H + 20; l.x = Math.random() * L; }
    } else {                               // glisse vers sa cible
      l.x += (l.cx - l.x) * 0.035;
      l.y += (l.cy - l.y) * 0.035;
      l.taille += (2.2 - l.taille) * 0.02;
    }
    dessinerLanterne(l, temps);
  }
  requestAnimationFrame(animer);
}
requestAnimationFrame(animer);

// ===== LE SCÉNARIO (temps en millisecondes) =====
function apres(ms, action) {
  minuteries.push(setTimeout(action, ms));
}

function lancer() {
  minuteries.forEach(clearTimeout);
  $("commencer").classList.add("cache");
  $("lettre").classList.add("cache");
  $("lanterne").classList.add("cache");
  lanternes = Array.from({ length: 160 }, creerLanterne);   // 1. elles montent
  apres(5000, () => former(pointsCoeur(260)));              // 2. le cœur
  apres(10000, () => former(pointsTexte(PRENOM)));          // 3. le prénom
  apres(13500, () => $("lanterne").classList.remove("cache"));  // 4. une lanterne redescend
  apres(19000, ouvrirLettre);                               // 5. le message sort
}

function ouvrirLettre() {
  minuteries.forEach(clearTimeout);        // évite d'ouvrir deux fois
  $("lanterne").classList.add("cache");
  $("lettre").classList.remove("cache");
  $("titre").textContent = TITRE;
  $("texte").textContent = "";
  former([]);                              // les lanternes repartent
  [...MESSAGE].forEach((lettre, i) =>      // effet machine à écrire
    apres(900 + i * 45, () => $("texte").textContent += lettre));
}

$("commencer").onclick = lancer;
$("lanterne").onclick = ouvrirLettre;   // on peut aussi la toucher
$("rejouer").onclick = lancer;