# Frontend - L'Avenir de Bégal

Application Angular 17 (standalone components) pour la gestion de l'association.

## Stack
- Angular 17 (standalone, signals)
- Bootstrap 5 + Bootstrap Icons
- Chart.js (graphiques tableau de bord)
- JWT auth via interceptor

## Installation

```bash
npm install
```

## Lancer en développement

```bash
npm start
```
➡ http://localhost:4200

L'API backend doit tourner sur `http://localhost:8080` (voir `src/environments/environment.ts`).

## Build production

```bash
npm run build:prod
```
Les fichiers sont générés dans `dist/avenir-begal-frontend`.

## Compte par défaut
```
username: admin
password: Admin@2024
```

## Structure

```
src/app/
├── core/
│   ├── guards/        authGuard, adminGuard
│   ├── interceptors/  JWT + gestion erreurs 401
│   ├── models/        Interfaces TS partagées
│   └── services/       AuthService, MembreService, CotisationService,
│                       DepenseService, DashboardService, ToastService
├── features/
│   ├── auth/login/             Page de connexion
│   ├── dashboard/               Tableau de bord (cartes + graphiques Chart.js)
│   ├── membres/                  CRUD membres (admin)
│   ├── cotisations/              Paiement Wave + historique
│   │   └── suivi/                Suivi mensuel (payé / non payé) — admin
│   ├── depenses/                  CRUD dépenses
│   ├── tresorerie/                 Solde global
│   └── parametres/                  Montant cotisation, config Wave — admin
└── shared/components/
    ├── layout/          Sidebar + topbar
    ├── toast-container/ Notifications
    └── confirm-dialog/  Boîte de confirmation réutilisable
```

## Fonctionnalités par rôle

### Administrateur
- Gestion complète des membres (CRUD)
- Gestion complète des dépenses (CRUD)
- Suivi mensuel des cotisations (payé / non payé)
- Configuration du montant de cotisation
- Tableau de bord et trésorerie

### Membre
- Consultation des membres, dépenses, trésorerie
- Paiement de sa cotisation via Wave
- Historique de ses propres cotisations
- Tableau de bord (vue limitée)
