// ===== Le Petit Resto — jeu de gestion =====
// Session 2 : carte de trois plats, ingrédients partagés,
// préparations à l'avance, objectif sur 30 jours.

const SALAIRE_EQUIPIER = 80;   // € par équipier et par jour
const CHARGES_FIXES = 60;      // loyer, énergie, par jour
const PLATS_PREPARES_PAR_EQUIPIER = 25;
const PLATS_COMMANDE_PAR_EQUIPIER = 15;
const JOURS_PARTIE = 30;
const OBJECTIF_ARGENT = 3000;
const OBJECTIF_REPUTATION = 70; // 4 étoiles

const INGREDIENTS = [
  { id: "pain", nom: "Pain", cout: 1 },
  { id: "steak", nom: "Steak", cout: 2.5 },
  { id: "fromage", nom: "Fromage", cout: 1 },
  { id: "legumes", nom: "Légumes", cout: 1.5 },
  { id: "poulet", nom: "Poulet", cout: 2 }
];

const PLATS = [
  { id: "burger", nom: "🍔 Burger maison", prixDefaut: 14, prixReference: 14,
    recette: { pain: 1, steak: 1, fromage: 1 }, partDemande: 0.5 },
  { id: "salade", nom: "🥗 Salade fraîche", prixDefaut: 11, prixReference: 11,
    recette: { legumes: 1, poulet: 1 }, partDemande: 0.25 },
  { id: "platdujour", nom: "🍲 Plat du jour", prixDefaut: 13, prixReference: 13,
    recette: { poulet: 1, fromage: 1, legumes: 1 }, partDemande: 0.25 }
];

const METEOS = [
  { nom: "☀️ Grand soleil, les salades partent vite", facteur: 1.2,
    envies: { burger: 0.8, salade: 1.6, platdujour: 1 } },
  { nom: "⛅ Temps correct", facteur: 1,
    envies: { burger: 1, salade: 1, platdujour: 1 } },
  { nom: "🌧️ Pluie, les clients veulent du réconfort", facteur: 0.75,
    envies: { burger: 1.4, salade: 0.5, platdujour: 1.1 } },
  { nom: "🥶 Froid glacial, la salle est calme", facteur: 0.85,
    envies: { burger: 1.2, salade: 0.6, platdujour: 1.3 } }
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

function coutPlat(plat) {
  return Object.keys(plat.recette).reduce(function (total, id) {
    const ingredient = INGREDIENTS.find(function (i) { return i.id === id; });
    return total + ingredient.cout * plat.recette[id];
  }, 0);
}

function afficherEtat() {
  document.getElementById("etat-jour").textContent = etat.jour + " / " + JOURS_PARTIE;
  document.getElementById("etat-argent").textContent = formaterEuros(etat.argent);
  document.getElementById("etat-reputation").textContent = etoiles(etat.reputation);
  document.getElementById("etat-objectif").textContent = formaterEuros(OBJECTIF_ARGENT);
}

// Les champs de commande et de préparation sont générés par ce code,
// à partir des listes INGREDIENTS et PLATS ci-dessus.
function construireFormulaire() {
  const zoneCommande = document.getElementById("commande-ingredients");
  zoneCommande.innerHTML = INGREDIENTS.map(function (ingredient) {
    return '<label>' + ingredient.nom + ' (' + formaterEuros(ingredient.cout) + ' l\'unité)'
      + '<input type="number" id="commande-' + ingredient.id
      + '" min="0" step="5" value="30"></label>';
  }).join("");

  const zoneCarte = document.getElementById("carte-plats");
  zoneCarte.innerHTML = PLATS.map(function (plat) {
    const recette = Object.keys(plat.recette).map(function (id) {
      return INGREDIENTS.find(function (i) { return i.id === id; }).nom.toLowerCase();
    }).join(", ");
    return '<div class="plat"><strong>' + plat.nom + '</strong>'
      + '<span class="aide">' + recette + ' — coût ' + formaterEuros(coutPlat(plat)) + '</span>'
      + '<label>Préparer à l\'avance '
      + '<input type="number" id="preparation-' + plat.id + '" min="0" step="5" value="15"></label>'
      + '<label>Prix '
      + '<input type="number" id="prix-' + plat.id + '" min="5" max="40" step="1" value="'
      + plat.prixDefaut + '"> €</label></div>';
  }).join("");

  document.querySelectorAll("#ecran-preparation input").forEach(function (champ) {
    champ.addEventListener("input", afficherCouts);
  });
}

function lireChoix() {
  const commande = {};
  INGREDIENTS.forEach(function (ingredient) {
    commande[ingredient.id] = Math.max(0,
      Number(document.getElementById("commande-" + ingredient.id).value) || 0);
  });
  const preparations = {};
  const prix = {};
  PLATS.forEach(function (plat) {
    preparations[plat.id] = Math.max(0,
      Number(document.getElementById("preparation-" + plat.id).value) || 0);
    prix[plat.id] = Math.max(5,
      Number(document.getElementById("prix-" + plat.id).value) || plat.prixDefaut);
  });
  return {
    commande: commande,
    preparations: preparations,
    prix: prix,
    equipe: Math.max(1, Number(document.getElementById("champ-equipe").value) || 1)
  };
}

// Combien de plats préparés les ingrédients commandés permettent-ils ?
// Les préparations consomment le stock dans l'ordre de la carte.
function platsPreparables(choix) {
  const stock = Object.assign({}, choix.commande);
  const prepares = {};
  PLATS.forEach(function (plat) {
    let possible = choix.preparations[plat.id];
    Object.keys(plat.recette).forEach(function (id) {
      possible = Math.min(possible, Math.floor(stock[id] / plat.recette[id]));
    });
    prepares[plat.id] = possible;
    Object.keys(plat.recette).forEach(function (id) {
      stock[id] -= possible * plat.recette[id];
    });
  });
  return { prepares: prepares, stockRestant: stock };
}

function coutCommande(commande) {
  return INGREDIENTS.reduce(function (total, ingredient) {
    return total + commande[ingredient.id] * ingredient.cout;
  }, 0);
}

function afficherCouts() {
  const choix = lireChoix();
  const resultat = platsPreparables(choix);
  const couts = coutCommande(choix.commande)
    + choix.equipe * SALAIRE_EQUIPIER + CHARGES_FIXES;
  const details = PLATS.map(function (plat) {
    const voulu = choix.preparations[plat.id];
    const possible = resultat.prepares[plat.id];
    return plat.nom + " : " + possible + " préparés"
      + (possible < voulu ? " (ingrédients insuffisants pour " + voulu + ")" : "");
  }).join(" · ");
  document.getElementById("couts-prevus").textContent =
    details + " — Coûts du jour : " + formaterEuros(couts);
}

function afficherPreparation() {
  document.getElementById("ecran-preparation").hidden = false;
  document.getElementById("ecran-bilan").hidden = true;
  document.getElementById("ecran-fin").hidden = true;
  document.getElementById("meteo-jour").textContent =
    "Météo du jour : " + etat.meteo.nom;
  afficherEtat();
  afficherCouts();
}

document.getElementById("bouton-ouvrir").addEventListener("click", function () {
  const choix = lireChoix();
  const resultat = platsPreparables(choix);
  const stock = Object.assign({}, resultat.stockRestant);

  const demandeBase = 30 + etat.reputation * 0.6;
  let capacitePreparee = choix.equipe * PLATS_PREPARES_PAR_EQUIPIER;
  let capaciteCommande = choix.equipe * PLATS_COMMANDE_PAR_EQUIPIER;

  let recettes = 0;
  let clientsVoulantVenir = 0;
  let clientsServis = 0;
  let clientsRefuses = 0;
  const lignesPlats = [];

  PLATS.forEach(function (plat) {
    const facteurPrix = Math.pow(plat.prixReference / choix.prix[plat.id], 1.2);
    const variation = 0.85 + Math.random() * 0.3;
    const demande = Math.round(demandeBase * plat.partDemande
      * facteurPrix * etat.meteo.facteur * etat.meteo.envies[plat.id] * variation);
    clientsVoulantVenir += demande;

    // D'abord les plats préparés, servis vite.
    const servisPrepares = Math.min(demande, resultat.prepares[plat.id], capacitePreparee);
    capacitePreparee -= servisPrepares;
    let reste = demande - servisPrepares;

    // Puis à la commande, avec les ingrédients restants, service plus lent.
    let possibleCommande = reste;
    Object.keys(plat.recette).forEach(function (id) {
      possibleCommande = Math.min(possibleCommande,
        Math.floor(stock[id] / plat.recette[id]));
    });
    const servisCommande = Math.min(possibleCommande, capaciteCommande);
    capaciteCommande -= servisCommande;
    Object.keys(plat.recette).forEach(function (id) {
      stock[id] -= servisCommande * plat.recette[id];
    });
    reste -= servisCommande;

    const servis = servisPrepares + servisCommande;
    clientsServis += servis;
    clientsRefuses += reste;
    recettes += servis * choix.prix[plat.id];
    lignesPlats.push(plat.nom + " : " + servis + " servis sur " + demande + " demandés"
      + (resultat.prepares[plat.id] > servisPrepares
        ? ", " + (resultat.prepares[plat.id] - servisPrepares) + " préparés jetés" : ""));
  });

  const ingredientsPerdus = INGREDIENTS.reduce(function (total, ingredient) {
    return total + stock[ingredient.id] * ingredient.cout;
  }, 0);

  const couts = coutCommande(choix.commande)
    + choix.equipe * SALAIRE_EQUIPIER + CHARGES_FIXES;
  const benefice = recettes - couts;
  etat.argent += benefice;

  let deltaReputation = 0;
  if (clientsRefuses === 0 && clientsServis > 0) deltaReputation = 2;
  else if (clientsRefuses > 0) {
    deltaReputation = -Math.min(8, Math.ceil(clientsRefuses / 5));
  }
  etat.reputation = Math.max(0, Math.min(100, etat.reputation + deltaReputation));

  afficherEtat();
  document.getElementById("ecran-preparation").hidden = true;

  if (etat.argent < 0) {
    document.getElementById("fin-titre").textContent = "💸 Faillite";
    document.getElementById("ecran-fin").hidden = false;
    document.getElementById("fin-contenu").textContent =
      "La trésorerie est passée sous zéro au jour " + etat.jour
      + ". Le Petit Resto ferme ses portes, mais chaque grand restaurateur a commencé quelque part.";
    return;
  }

  if (etat.jour >= JOURS_PARTIE) {
    const gagne = etat.argent >= OBJECTIF_ARGENT
      && etat.reputation >= OBJECTIF_REPUTATION;
    document.getElementById("fin-titre").textContent =
      gagne ? "🏆 Bail renouvelé !" : "📋 Fin des 30 jours";
    document.getElementById("ecran-fin").hidden = false;
    document.getElementById("fin-contenu").textContent = gagne
      ? "Objectif atteint : " + formaterEuros(etat.argent) + " en trésorerie et "
        + etoiles(etat.reputation) + ". Le propriétaire renouvelle le bail, le Petit Resto a de beaux jours devant lui."
      : "Au bout de 30 jours : " + formaterEuros(etat.argent) + " en trésorerie et "
        + etoiles(etat.reputation) + ". L'objectif était " + formaterEuros(OBJECTIF_ARGENT)
        + " et 4 étoiles. Le bail n'est pas renouvelé, mais la prochaine reprise sera la bonne.";
    return;
  }

  const lignes = lignesPlats.concat([
    "👥 Clients venus : " + clientsVoulantVenir + ", servis : " + clientsServis,
    clientsRefuses > 0
      ? "🚪 Clients refusés : " + clientsRefuses
      : "😊 Aucun client refusé",
    ingredientsPerdus > 0
      ? "🗑️ Ingrédients perdus : " + formaterEuros(ingredientsPerdus)
      : "♻️ Zéro gaspillage d'ingrédients",
    "💶 Recettes : " + formaterEuros(recettes),
    "🧾 Coûts : " + formaterEuros(couts),
    "Bénéfice du jour : " + formaterEuros(benefice),
    "Réputation : " + etoiles(etat.reputation)
      + (deltaReputation > 0 ? " (en hausse)" : deltaReputation < 0 ? " (en baisse)" : "")
  ]);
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

construireFormulaire();
nouvellePartie();
afficherPreparation();

// Installation sur le téléphone : le service worker rend le jeu
// installable comme une vraie appli, et jouable hors ligne.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}
