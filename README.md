# Nous. 🥟

Une petite app de couple : **petits mots** photographiés (polaroïds datés), compte à rebours du **prochain voyage** avec sa check-list, **bocal à envies** tiré au sort, **frise** de nos moments.

PWA vanilla (sans build ni dépendance). **Toutes les données restent sur le téléphone** (IndexedDB, stockage persistant demandé). Partage entre deux téléphones : Réglages › Exporter → AirDrop → Importer (fusion, rien n'est écrasé).

> Le code est public et volontairement neutre : prénoms, voyage et contenus arrivent par import. Jamais de photo ni de donnée perso ici (`tools/seed/` et `*.local.*` sont ignorés).

- `npm test` · `npm run icons` · `npm run serve`
- Incrémenter `VERSION` dans `sw.js` à chaque déploiement.
