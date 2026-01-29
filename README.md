# ScanFlow React PWA

Application Progressive Web App (PWA) de scan de codes-barres et QR codes créée avec React et Vite.

## Fonctionnalités

- 📷 Scan de QR codes et codes-barres
- 👤 Authentification (inscription/connexion)
- 📜 Historique des scans avec recherche
- ⚠️ Détection des duplicatas
- 📱 PWA installable
- 💾 Stockage local (IndexedDB via localforage)
- 🔄 Fonctionne hors ligne

## Installation

```bash
npm install
```

## Développement

```bash
npm run dev
```

## Build Production

```bash
npm run build
```

## Preview Production

```bash
npm run preview
```

## Technologies

- React 19
- Vite 5
- ZXing Library (scan QR/barcodes)
- LocalForage (stockage IndexedDB)
- Vite PWA Plugin
- Workbox (Service Worker)
