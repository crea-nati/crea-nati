#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Génère le manifeste (manifest.json) en scannant les dossiers d'images."""
import json
import os
import sys

# Configuration des sections et leurs dossiers correspondants
SECTIONS = [
    {"id": "disney", "folder": "images/disney", "title": "Disney"},
    {"id": "manga", "folder": "images/manga", "title": "Japon/Manga"},
    {"id": "paques", "folder": "images/printemps", "title": "Printemps/Pâques"},
    {"id": "automne-halloween", "folder": "images/automne", "title": "Automne/Halloween"},
    {"id": "hivers-noel", "folder": "images/hiver", "title": "Hiver/Noël"},
]

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".gif", ".webp"}


def generate_alt_text(filename: str) -> str:
    """Génère le nom lisible à partir du nom de fichier.
    Ex: 'roi-lion_joue-oasis-jeune.png' => 'Roi Lion Joue Oasis Jeune'
    """
    name = os.path.splitext(filename)[0]
    name = name.replace("-", " ").replace("_", " ")
    return " ".join(word.capitalize() for word in name.split())


def read_description(image_path: str) -> str:
    """Lit la description depuis le fichier .txt correspondant à l'image."""
    txt_path = os.path.splitext(image_path)[0] + ".txt"
    if os.path.exists(txt_path):
        with open(txt_path, "r", encoding="utf-8") as f:
            return f.read().strip()
    return ""


def scan_folder(rootsite_path: str, folder_path: str) -> list[dict]:
    """Scanne un dossier d'images et retourne la liste des entrées dans ordre inverse alphabetique."""
    full_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), rootsite_path ,folder_path)

    if not os.path.isdir(full_path):
        print(f"  ⚠ Dossier introuvable : {folder_path}")
        return []

    images = [
        f for f in sorted(os.listdir(full_path), reverse=True)
        if os.path.splitext(f)[1].lower() in IMAGE_EXTENSIONS        
    ]

    entries = []
    for image_file in images:
        image_path = f"{folder_path}/{image_file}"
        abs_image_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), image_path)
        description = read_description(f"{full_path}/{image_file}")
        alt_text = generate_alt_text(image_file)

        print(f"  ✓ {image_file} → \"{description or alt_text}\"")

        entries.append({
            "src": image_path,
            "alt": alt_text,
            "description": description or alt_text,
        })

    return entries


def generate_manifest():
    """Génère le manifeste complet."""
    print("🎨 Génération du manifeste...\n")

    base_dir = os.path.dirname(os.path.abspath(__file__))
    manifest = {}

    for section in SECTIONS:
        print(f"📂 Section \"{section['title']}\" ({section['folder']}) :")
        items = scan_folder("creanati",section["folder"])

        manifest[section["id"]] = {
            "title": section["title"],
            "folder": section["folder"],
            "images": items,
        }

        if not items:
            print("  (aucune image trouvée)")
        print()

    # Écrire manifest.json
    json_path = os.path.join(base_dir, "creanati/manifest.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    total_images = sum(len(s["images"]) for s in manifest.values())
    print(f"✅ Manifeste généré : manifest.json")
    print(f"   Total : {total_images} image(s) dans {len(manifest)} section(s)")

if __name__ == "__main__":
    generate_manifest()