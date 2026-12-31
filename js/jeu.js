// ===== Le Petit Resto — jeu de gestion =====
// Boucle de base : préparer le matin, servir, bilan le soir.

const COUT_PORTION = 4;        // € par portion d'ingrédients
const SALAIRE_EQUIPIER = 80;   // € par équipier et par jour
const CLIENTS_PAR_EQUIPIER = 25;
const CHARGES_FIXES = 60;      // loyer, énergie, par jour

const METEOS = [
  { nom: "☀️ Grand soleil, les terrasses se remplissent", facteur: 1.25 },
  { nom: "⛅ Temps correct", facteur: 1 },
  { nom: "🌧️ Pluie, les clients restent chez eux", facteur: 0.7 },
  { nom: "🥶 Froid glacial, la salle est calme", facteur: 0.8 }
];

let etat;

function nouvellePartie() {
  etat = {
    jour: 1,
    argent: 1000,
    reputation: 50, // de 0 à 100
    meteo: tirerMeteo()
  };
}

function tirerMeteo() {
  return METEOS[Math.floor(Math.random() * METEOS.length)];
}

function formaterEuros(montant) {
  return Math.round(montant).toLocaleString("fr-FR") + " €";
}

function etoiles(reputation) {
  const nombre = Math.max(1, Math.min(5, Math.round(reputation / 20)));
  return "⭐".repeat(nombre);
}

function afficherEtat(stock) {
  document.getElementById("etat-jour").textContent = etat.jour;
  document.getElementById("etat-argent").textContent = formaterEuros(etat.argent);
  document.getElementById("etat-reputation").textContent = etoiles(etat.reputation);
  document.getElementById("etat-stock").textContent = (stock || 0) + " repas";
}

function afficherPreparation() {
  document.getElementById("ecran-preparation").hidden = false;
  document.getElementById("ecran-bilan").hidden = true;
  document.getElementById("ecran-fin").hidden = true;
  document.getElementById("meteo-jour").textContent =
    "Météo du jour : " + etat.meteo.nom;
  afficherEtat(0);
  afficherCouts();
}

function lireChoix() {
  return {
    commande: Math.max(0, Number(document.getElementById("champ-commande").value) || 0),
    prix: Math.max(5, Number(document.getElementById("champ-prix").value) || 14),
    equipe: Math.max(1, Number(document.getElementById("champ-equipe").value) || 1)
  };
}

function afficherCouts() {
  const choix = lireChoix();
  const couts = choix.commande * COUT_PORTION
    + choix.equipe * SALAIRE_EQUIPIER + CHARGES_FIXES;
  document.getElementById("couts-prevus").textContent =
    "Coûts du jour : " + formaterEuros(couts)
    + " (ingrédients " + formaterEuros(choix.commande * COUT_PORTION)
    + ", équipe " + formaterEuros(choix.equipe * SALAIRE_EQUIPIER)
    + ", charges " + formaterEuros(CHARGES_FIXES) + ")";
}

["champ-commande", "champ-prix", "champ-equipe"].forEach(function (id) {
  document.getElementById(id).addEventListener("input", afficherCouts);
});

document.getElementById("bouton-ouvrir").addEventListener("click", function () {
  const choix = lireChoix();

  // Demande de base : réputation et météo, freinée par le prix.
  // À 14 €, facteur prix = 1. À 20 €, environ 0,65. À 10 €, environ 1,4.
  const facteurPrix = Math.pow(14 / choix.prix, 1.2);
  const demandeBase = 30 + etat.reputation * 0.6;
  const variation = 0.85 + Math.random() * 0.3;
  const clientsVoulantVenir = Math.round(
    demandeBase * facteurPrix * etat.meteo.facteur * variation);

  const capaciteEquipe = choix.equipe * CLIENTS_PAR_EQUIPIER;
  const clientsServis = Math.min(clientsVoulantVenir, choix.commande, capaciteEquipe);
  const clientsRefuses = clientsVoulantVenir - clientsServis;
  const portionsJetees = choix.commande - clientsServis;

  const recettes = clientsServis * choix.prix;
  const couts = choix.commande * COUT_PORTION
    + choix.equipe * SALAIRE_EQUIPIER + CHARGES_FIXES;
  const benefice = recettes - couts;
  etat.argent += benefice;

  // Réputation : servir tout le monde la fait monter,
  // refuser des clients la fait baisser.
  let deltaReputation = 0;
  if (clientsRefuses === 0 && clientsServis > 0) deltaReputation = 2;
  else if (clientsRefuses > 0) {
    deltaReputation = -Math.min(8, Math.ceil(clientsRefuses / 5));
  }
  etat.reputation = Math.max(0, Math.min(100, etat.reputation + deltaReputation));

  afficherEtat(portionsJetees);
  document.getElementById("ecran-preparation").hidden = true;

  if (etat.argent < 0) {
    document.getElementById("ecran-fin").hidden = false;
    document.getElementById("fin-contenu").textContent =
      "La trésorerie est passée sous zéro au jour " + etat.jour
      + ". Le Petit Resto ferme ses portes, mais chaque grand restaurateur a commencé quelque part.";
    return;
  }

  const lignes = [
    "👥 Clients venus : " + clientsVoulantVenir,
    "🍽️ Clients servis : " + clientsServis,
    clientsRefuses > 0
      ? "🚪 Clients refusés : " + clientsRefuses
        + (choix.commande <= capaciteEquipe ? " (plus de stock)" : " (équipe débordée)")
      : "😊 Aucun client refusé",
    portionsJetees > 0 ? "🗑️ Portions jetées : " + portionsJetees : "♻️ Zéro gaspillage",
    "💶 Recettes : " + formaterEuros(recettes),
    "🧾 Coûts : " + formaterEuros(couts),
    "Bénéfice du jour : " + formaterEuros(benefice),
    "Réputation : " + etoiles(etat.reputation)
      + (deltaReputation > 0 ? " (en hausse)" : deltaReputation < 0 ? " (en baisse)" : "")
  ];
  document.getElementById("bilan-contenu").innerHTML = lignes.map(function (ligne) {
    const classe = ligne.startsWith("Bénéfice")
      ? (benefice >= 0 ? "positif" : "negatif") : "";
    return '<p class="' + classe + '">' + ligne + "</p>";
  }).join("");
  document.getElementById("ecran-bilan").hidden = false;
});

document.getElementById("bouton-jour-suivant").addEventListener("click", function () {
  etat.jour++;
  etat.meteo = tirerMeteo();
  afficherPreparation();
});

document.getElementById("bouton-recommencer").addEventListener("click", function () {
  nouvellePartie();
  afficherPreparation();
});

nouvellePartie();
afficherPreparation();
