# Module de récitation assistée — USTAAD AI

## Objectif
Le module `recitation.html` ajoute une expérience distincte de récitation guidée. Il utilise le moteur **Tilawa v6** (`@tilawa/core`) pour suivre le récitant mot par mot, détecter certains écarts de mémorisation et proposer un mode expérimental de vérification de prononciation.

## Choix technique
- Moteur : https://github.com/yazinsai/tilawa
- Version ciblée : `@tilawa/core 3.0.0`
- Licence du moteur et des modèles v6 annoncés : MIT. Conserver les notices de licence et les crédits applicables lors d'une redistribution.
- Exécution : navigateur, WebAssembly/ONNX Runtime, modèles chargés depuis les serveurs du projet Tilawa et mis en cache par son SDK.
- Aucun serveur USTAAD AI ni clé API payante n'est requis pour cette intégration Web.
- La télémétrie du SDK est désactivée explicitement (`telemetry: false`).

## Utilisation
1. Ouvrir USTAAD AI en HTTPS.
2. Choisir une sourate et un groupe de versets.
3. Cliquer sur « Professeur de récitation ».
4. Charger le moteur (premier téléchargement des modèles, environ 42 Mo selon la documentation Tilawa).
5. Autoriser le microphone et réciter le passage affiché.
6. Terminer la séance pour voir les alertes détectées.

Le lien depuis l'application principale transmet la sourate et le groupe courant dans les paramètres `s`, `from` et `to`.

## Limites et précautions
- Les erreurs remontées par le modèle sont des indications d'entraînement, pas un verdict religieux ni une correction garantie.
- La prise en charge annoncée concerne la riwāya Hafs. La documentation Tilawa indique que les voix d'enfants et la récitation très rapide ne sont pas encore prises en charge.
- Le mode prononciation est opt-in dans le moteur et doit être évalué avec des lecteurs de différents âges, accents et niveaux avant toute affirmation de précision.
- Un enseignant qualifié reste la référence pour le Tajwid et la transmission orale.
- Le premier chargement du moteur requiert Internet. Le SDK peut ensuite réutiliser les modèles mis en cache ; l'usage hors ligne doit être testé sur les navigateurs et appareils cibles.
- Le texte de référence affiché dans ce module provient de l'API Quran Foundation/AlQuran Cloud utilisée par la version Web. Vérifier séparément les conditions de redistribution du texte.

## Architecture du module
- `recitation.html` : interface autonome.
- `recitation.js` : initialisation Tilawa, session de mémorisation, écoute micro, événements de position et de correction.
- `index.html` : bouton qui transmet le groupe de 10 versets au module.
- `sw.js` : pré-cache des fichiers de l'interface. Les poids ONNX restent gérés par le cache du SDK Tilawa.

## Vérifications à effectuer avant diffusion générale
- Tester Android Chrome sur plusieurs appareils et microphones.
- Tester permission refusée, microphone absent, perte de réseau pendant le chargement et fermeture de page.
- Constituer un jeu d'essai validé par un enseignant (récitation correcte, omission, substitution, ajout, auto-correction).
- Mesurer faux positifs et faux négatifs, notamment chez les enfants et les débutants.
- Vérifier l'alignement des numéros de sourate/verset et la riwāya.
- Évaluer le comportement hors ligne après le premier chargement.

## Références techniques
- Tilawa : https://github.com/yazinsai/tilawa
- Documentation du SDK : https://github.com/yazinsai/tilawa/blob/main/README.md
- Natlu (référence Flutter alternative) : https://github.com/Recite-Quran/Natlu
- Quran Muaalem (piste Python de recherche) : https://github.com/obadx/quran-muaalem
