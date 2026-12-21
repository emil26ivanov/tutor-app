# Déclaration d'utilisation de l'IA

**Français** · [English](DECLARATION.en.md)

## Outil utilisé

- **Claude**

## À quoi il a servi

- **Comprendre la matière :** explications de notions nouvelles ou sur lesquelles je bloquais, comme Vue Router (à partir des notes du cours), `onMounted`, les slots, les tokens JWT et les gardes de navigation.
- **Concevoir le site :** la maquette Figma (couleurs, polices, composants, toutes les pages en version ordinateur et mobile), basée sur shadcn/ui et les guidelines de Vercel.
- **Écrire une partie du code :** à ma demande, Claude a écrit du code que j'ai ensuite lu, testé et fait expliquer.
- **Trouver et corriger des bogues :** relecture de mon code et de mes routes.
- **Tester :** un guide de test par compte (élève, tuteur, admin), que j'ai suivi au complet.

## Parties du projet où sa contribution est importante

**Client (Vue)**
- La plupart du HTML (templates) et du CSS des pages et des composants, et le fichier `css/style.css`.
- La gestion des erreurs : messages sous les champs, boîtes d'erreur, états vides, page 404.
- Quelques composants et des parties de pages.
- Les fichiers `js/format.js` et `js/auth.js`, les gardes de navigation (`beforeEach`) et la déconnexion automatique quand le token expire.

**Serveur (Express)**
- La traduction des messages d'erreur en français.
- La correction de la suppression d'un créneau qui a d'anciennes réservations annulées ou refusées.
- Le nom de l'utilisateur retourné à la connexion.
- La gestion des erreurs.

## Ce que j'ai fait moi-même

- L'API au complet : routes, base de données (`schema.sql`, `seed.sql`), validation, authentification.
- Les fonctions d'appel à l'API dans `client/src/js/api.js`.
- La mise en place du routeur et des routes.
- Le choix des pages, les décisions sur ce qu'il fallait garder simple, et les tests de chaque page avec chaque compte.
