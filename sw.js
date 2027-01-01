// Service worker du Petit Resto : réseau d'abord, cache en secours.
// Le jeu se met à jour tout seul quand il y a du réseau,
// et reste jouable hors ligne avec la dernière version connue.

const NOM_CACHE = "petit-resto-v1";
const FICHIERS = [
  ".",
  "index.html",
  "css/style.css",
  "js/jeu.js",
  "manifest.webmanifest",
  "icons/icon.svg"
];

self.addEventListener("install", function (evenement) {
  evenement.waitUntil(
    caches.open(NOM_CACHE)
      .then(function (cache) { return cache.addAll(FICHIERS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (evenement) {
  evenement.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms
        .filter(function (nom) { return nom !== NOM_CACHE; })
        .map(function (nom) { return caches.delete(nom); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (evenement) {
  evenement.respondWith(
    fetch(evenement.request)
      .then(function (reponse) {
        const copie = reponse.clone();
        caches.open(NOM_CACHE).then(function (cache) {
          cache.put(evenement.request, copie);
        });
        return reponse;
      })
      .catch(function () {
        return caches.match(evenement.request);
      })
  );
});
