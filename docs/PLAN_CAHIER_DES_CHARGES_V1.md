# USTAAD AI — Mise en œuvre du cahier des charges V1

## Base existante
- Lecteur Web statique : index.html et www/index.html (identiques au départ), 114 sourates via API, cache des sourates consultées, audio distant, répétitions, favoris, export JSON, enregistrement local.
- Capacitor et workflows Android présents ; APK à vérifier. Fusion V6 Windows est annoncé en ZIP séparé : ne pas présumer son contenu ni l'intégrer sans audit.
- Ne pas remplacer le lecteur existant par une nouvelle application. Préserver les données locales et les URLs de déploiement.

## Lots et critères de réception
1. Socle : harmoniser Web et www, tests de navigation et de syntaxe, vérifier le workflow Android et tester un APK. Première amélioration : taille de texte arabe réglable.
2. Hors connexion : corpus complet vérifié et licencié, audio téléchargeable si autorisé, restauration de sauvegarde. Tester sans réseau.
3. Mémorisation : plage et répétitions réglables, texte masqué, bilan et calendrier de révision persistant.
4. Bibliothèque : catalogue de livres, cours, traductions et médias autorisés, recherche arabe/français, métadonnées et circuit de validation.
5. Professeur IA : exercices et réponses avec références vérifiables, refus de fabriquer des citations ; ne remplace pas un enseignant.
6. Récitation : enregistrement local, comparaison expérimentale avec le passage attendu ; validation humaine avant toute affirmation sur le tajwid.
7. Diffusion : Web, Android et Windows après audit du ZIP Fusion V6 ; guides, tests et procédures de publication.

## Principes transversaux
- Interface français/arabe, RTL et mobile ; lecture utilisable sans service IA.
- Texte coranique de référence vérifié, provenance, version et droits documentés ; ne pas modifier le corpus via l'éditeur de bibliothèque.
- Distinguer texte, traduction, commentaire et réponse IA. Aucun contenu tiers redistribué sans droits.
- Enregistrements locaux par défaut ; consentement explicite avant envoi ; suppression possible.
- Préserver les favoris et le suivi existants ; ne pas intégrer de clés dans le code.
- Haramain est une référence fonctionnelle de catalogue et de recherche, pas une source de contenus librement réutilisables.
- Développement par branches et PR ; aucune fusion dans main sans validation du propriétaire.
