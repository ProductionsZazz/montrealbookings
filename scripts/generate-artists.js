const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const artistsDir = path.join(rootDir, 'artistes');
const imagesDir = path.join(rootDir, 'images');
const outputFile = path.join(rootDir, 'artistes.json');
const outputScript = path.join(rootDir, 'artistes.js');
const heroOutputScript = path.join(rootDir, 'hero-images.js');

function decodeHtml(value) {
  const entities = {
    amp: '&',
    nbsp: ' ',
    quot: '"',
    apos: "'",
    middot: '·',
    ndash: '–',
    mdash: '—'
  };

  return value.replace(/&(#x[\da-f]+|#\d+|amp|nbsp|quot|apos|middot|ndash|mdash);/gi, function(match, entity) {
    if (entity[0] === '#') {
      const hex = entity[1].toLowerCase() === 'x';
      return String.fromCodePoint(parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10));
    }
    return entities[entity.toLowerCase()] || match;
  });
}

function textFromHtml(value) {
  return decodeHtml(value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
}

function readArtist(fileName) {
  const filePath = path.join(artistsDir, fileName);
  const html = fs.readFileSync(filePath, 'utf8');
  const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const imagePattern = /<img[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
  let imageMatch;
  let imageFile;
  let imagePath;

  if (!heading) {
    throw new Error(`${fileName} doit contenir un <h1> et une image <img src="...jpg">.`);
  }

  while ((imageMatch = imagePattern.exec(html)) !== null) {
    const candidate = imageMatch[1].split(/[?#]/)[0];
    const candidatePath = path.resolve(artistsDir, candidate);
    if (candidatePath.startsWith(artistsDir + path.sep) && fs.existsSync(candidatePath)) {
      imageFile = candidate;
      imagePath = candidatePath;
      break;
    }
  }

  if (!imageFile) {
    throw new Error(`${fileName} doit contenir une image d'artiste dans le dossier artistes.`);
  }

  const tags = [];
  const tagPattern = /<span[^>]*class=["'][^"']*\btag\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi;
  let tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null && tags.length < 2) {
    tags.push(textFromHtml(tagMatch[1]));
  }

  return {
    name: textFromHtml(heading[1]),
    image: path.posix.join('artistes', path.basename(imageFile)),
    profile: path.posix.join('artistes', fileName),
    category: tags.join(' · ')
  };
}

const manifest = { fr: [], en: [] };
const htmlFiles = fs.readdirSync(artistsDir)
  .filter(function(fileName) {
    return fileName.toLowerCase().endsWith('.html') && fileName.toLowerCase() !== 'gabarit.html';
  })
  .sort();

for (const fileName of htmlFiles) {
  const language = fileName.toLowerCase().endsWith('_en.html') ? 'en' : 'fr';
  manifest[language].push(readArtist(fileName));
}

const json = JSON.stringify(manifest, null, 2);
const javascript = JSON.stringify(manifest).replace(/[<>&\u2028\u2029]/g, function(character) {
  return '\\u' + character.charCodeAt(0).toString(16).padStart(4, '0');
});

fs.writeFileSync(outputFile, json + '\n');
fs.writeFileSync(outputScript, 'window.MONTREALBOOKINGS_ARTISTS=' + javascript + ';\n');

const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'];
const heroImages = fs.existsSync(imagesDir)
  ? fs.readdirSync(imagesDir)
    .filter(function(fileName) {
      return imageExtensions.includes(path.extname(fileName).toLowerCase());
    })
    .sort()
    .map(function(fileName) {
      return path.posix.join('images', fileName);
    })
  : [];

fs.writeFileSync(
  heroOutputScript,
  'window.MONTREALBOOKINGS_HERO_IMAGES=' + JSON.stringify(heroImages) + ';\n'
);
console.log(`Manifeste généré : ${manifest.fr.length} artiste(s) français, ${manifest.en.length} anglais.`);
console.log(`Diaporama généré : ${heroImages.length} image(s).`);
