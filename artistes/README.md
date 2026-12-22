# Ajout d'un artiste

Les artistes affichés dans la section « Des artistes qui font bouger Montréal » sont détectés automatiquement à partir des fichiers HTML présents dans ce dossier.

## Ajouter un artiste

Pour ajouter un artiste :

1. Ajouter la fiche HTML de l'artiste dans ce dossier.
2. Ajouter l'image JPG de l'artiste dans ce dossier.
3. Dans la fiche HTML, ajouter :
   - un titre dans une balise `<h1>`;
   - une image avec une balise `<img src="nom-de-l-image.jpg">`;
   - au moins deux balises `<span class="tag">` pour la catégorie et le format.
4. Exécuter `npm run build` à la racine du site, puis déployer le site.

La fiche HTML doit référencer une image JPG existante dans ce dossier. Le nom de l'image peut être différent du nom de la fiche.

## Français et anglais

Les fiches françaises doivent avoir un nom qui se termine par `.html`, par exemple :

```text
Nouvel_Artiste.html
```

Les fiches anglaises doivent avoir le même nom avec le suffixe `_EN` avant l'extension, par exemple :

```text
Nouvel_Artiste_EN.html
```

Lorsqu'une fiche anglaise est ajoutée, elle est placée dans la liste anglaise. Lorsqu'une fiche française est ajoutée, elle est placée dans la liste française.

Le fichier `gabarit.html` est un modèle et n'est pas inclus dans le tirage.

## Fonctionnement du mécanisme

La commande `npm run build` exécute [scripts/generate-artists.js](../scripts/generate-artists.js). Ce script :

1. lit tous les fichiers HTML du dossier `artistes`;
2. extrait le nom depuis `<h1>`;
3. extrait l'image depuis `<img src="...">`;
4. extrait les deux premiers éléments `<span class="tag">`;
5. vérifie que l'image existe;
6. génère les fichiers [artistes.json](../artistes.json) et [artistes.js](../artistes.js) à la racine du site.

Les pages `index.html` et `index-en.html` chargent ensuite `artistes.js`. Elles mélangent les artistes aléatoirement et n'affichent que les quatre premiers. Le fichier JavaScript permet aussi au mécanisme de fonctionner lorsque les pages sont ouvertes directement depuis le disque.

Netlify exécute automatiquement `npm run build` grâce à [netlify.toml](../netlify.toml), puis publie le site.

## Vérification

Après l'ajout d'un artiste, la sortie de `npm run build` doit indiquer le nombre de fiches françaises et anglaises détectées. Le fichier `artistes.json` doit contenir le nouvel artiste avec son nom, son image et le chemin vers sa fiche.

Si une fiche ne contient pas de `<h1>`, d'image ou si son image est introuvable, la compilation s'arrête avec une erreur explicite.
