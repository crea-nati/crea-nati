# L'Atelier créatif de Nathalie

Site vitrine présentant les créations artistiques de Nathalie, organisées par thématiques (Disney, Manga, Printemps, Automne, Hiver).

## Structure du projet

```
.
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Action : génération du manifeste + déploiement
├── images/
│   ├── disney/               # Images Disney (+ fichiers .txt de description)
│   ├── manga/                # Images Manga
│   ├── printemps/            # Images Printemps/Pâques
│   ├── automne/              # Images Automne/Halloween
│   └── hiver/                # Images Hiver/Noël
├── generate-manifest.py      # Script Python : scanne les dossiers et génère manifest.json
├── index.html                 # Page principale (galeries chargées dynamiquement)
├── script.js                  # Logique JS (chargement du manifeste, modal, scroll-spy)
├── styles.css                 # Feuille de style
└── manifest.json              # Généré automatiquement — liste les images et descriptions
```

## Fonctionnement

### Chargement dynamique des galeries

Les galeries ne sont **plus codées en dur** dans le HTML. Le script `script.js` charge le fichier `manifest.json` au démarrage et génère dynamiquement les `<div class="gallery-item">` pour chaque image trouvée.

### Manifeste (`manifest.json`)

Le manifeste est généré par le script `generate-manifest.py`. Il scanne chaque dossier d'images, lit la description dans un fichier `.txt` (même nom que l'image, extension `.txt`) et produit un JSON structuré par section.

**Format d'une entrée :**
```json
{
  "src": "images/hiver/tinkerbell_noel.png",
  "alt": "Tinkerbell Noel",
  "description": "Tinkerbell à Noël - La fée Clochette illumine les fêtes de Noël."
}
```

### Ajouter une nouvelle image

1. Placer l'image dans le bon dossier (ex: `images/hiver/mon_image.png`)
2. Créer le fichier description : `images/hiver/mon_image.txt`
3. Pousser sur GitHub → la GitHub Action régénère le manifeste et redéploie le site

## Configuration de la GitHub Action

Le workflow se trouve dans `.github/workflows/deploy.yml`. Il se déclenche à chaque **push** sur `main` ou `master`.

### Étapes du workflow

1. **Checkout** — récupère le code source
2. **Setup Python** — installe Python 3.11
3. **Génération du manifeste** — exécute `python generate-manifest.py`
4. **Upload artifact** — prépare les fichiers pour GitHub Pages
5. **Deploy** — publie sur GitHub Pages

### Activation de GitHub Pages

1. Aller dans **Settings** du dépôt GitHub
2. Cliquer sur **Pages** dans la barre latérale
3. Dans **Source**, sélectionner **GitHub Actions** (et non "Deploy from a branch")
4. Le workflow prend le relais automatiquement au prochain push

### Utilisation en local

```bash
# Générer le manifeste localement
python generate-manifest.py

# Servir le site avec un serveur local (ex: Python)
python -m http.server 8080
```

## Technologies utilisées

- **HTML/CSS/JS** vanilla (pas de framework)
- **Python 3** pour la génération du manifeste (build-time uniquement)
- **GitHub Actions** pour le déploiement automatisé
- **Font Awesome 6** pour les icônes de contact