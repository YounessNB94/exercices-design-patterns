# Exercices de design patterns

Projet TypeScript adapté, avec autorisation, à partir du dépôt partagé par un camarade et du support de cours.

Avec Node.js 24 ou supérieur, lance `npm test` pour exécuter les démonstrations. Aucune installation de dépendances n’est nécessaire.

- **Adapter, port et stratégie** — `JsonStorageAdapter` centralise les conversions JSON. Dans un navigateur, `new JsonStorageAdapter(localStorage)` et `new JsonStorageAdapter(sessionStorage)` implémentent tous deux `StoragePort`. `saveUser` reçoit le stockage choisi, y compris le stockage en mémoire.
- **Factory** — `creerRepository` associe la production à PostgreSQL, le développement à MongoDB et les tests à la mémoire. Les clients de base de données sont injectés. La démo utilise des doubles pour PostgreSQL et MongoDB. Une utilisation réelle demande une table PostgreSQL `users` avec `id` comme clé et une collection MongoDB indexée de manière unique sur `id`.
- **Builder** — `RequeteHttpBuilder` assemble une `Request` en ajoutant progressivement méthode, en-têtes, paramètres et corps JSON.
- **DDD** — Le dossier `domaine` définit `User`, le cas d’usage `registerUser` et les ports de persistance et d’e-mail. Le cas d’usage attend la sauvegarde avant d’appeler le port d’e-mail. L’adapter de démonstration conserve les messages en mémoire.
