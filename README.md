# Le Petit Resto — jeu de gestion

Jeu web de gestion de restaurant, développé par sessions, comme l'application Suivi Astres Félins : on décide ensemble, Muse code et documente, Jonathan teste après `git pull`, on fusionne dans `main` après validation.

## Le concept
Tu reprends un petit restaurant. Chaque jour de jeu :
- **Le matin** : commander les ingrédients, fixer le prix du menu, choisir l'équipe en service, en tenant compte de la météo
- **Le service** : les clients arrivent selon la réputation, le prix et la météo ; stock ou équipe insuffisants, des clients repartent
- **Le soir** : bilan, recettes, coûts, bénéfice, réputation

Objectif : 3 000 € de trésorerie et 4 étoiles en 30 jours, sinon le bail n'est pas renouvelé.

## État du jeu
- [X] Boucle de base : préparation, service, bilan, jour suivant
- [X] Météo du jour influençant la fréquentation
- [X] Réputation de 0 à 100, affichée en étoiles
- [X] Faillite si la trésorerie passe sous zéro
- [X] Carte de trois plats : burger, salade, plat du jour, recettes et marges différentes
- [X] Ingrédients partagés entre plats, commande le matin, perte le soir
- [X] Préparations à l'avance : service rapide, contre service à la commande plus lent
- [X] Météo qui oriente les envies : salades au soleil, burgers sous la pluie
- [X] Objectif sur 30 jours : 3 000 € et 4 étoiles
- [X] Installable sur le téléphone : manifest, icône, service worker réseau d'abord

## Idées pour la suite
- [ ] Événements : panne de frigo, contrôle d'hygiène, client célèbre, rupture chez le fournisseur
- [ ] Améliorations : nouvelle cuisine, terrasse, salle agrandie
- [ ] Équipe : embaucher, former, fatigue et moral
- [ ] Objectifs suivants : atteindre 5 étoiles, ouvrir un second restaurant
- [ ] Sauvegarde de la partie

## Organisation du code
- `main` : version stable, publiée sur GitHub Pages
- `dev` : développement, testé en local après `git pull`
- `index.html` : les écrans du jeu
- `css/style.css` : la présentation
- `js/jeu.js` : les règles du jeu
