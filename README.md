# 🛡️ WELIYA — Plateforme Digitale d'Assurance Santé

> **Votre santé, simplifiée.** Plateforme SaaS pour le marché sénégalais de l'assurance santé, avec extension prévue vers la zone UEMOA puis l'Afrique.

---

## 🚀 Installation rapide

### Prérequis
- **Node.js** version 18 ou supérieure (vérifie avec `node -v`)
- **npm** (installé avec Node.js)

### Étapes

```bash
# 1. Décompresser le ZIP et ouvrir le dossier
cd weliya

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npm run dev
```

Ouvre ton navigateur sur **http://localhost:3000** — tu arriveras sur la page de connexion.

---

## 📱 Structure du projet

```
weliya/
├── src/
│   ├── app/                      # Pages Next.js (App Router)
│   │   ├── auth/login/           # Page de connexion
│   │   ├── (dashboard)/          # Groupe layout dashboard
│   │   │   ├── assure/           # 🟢 Portail Assuré
│   │   │   ├── medecin/          # 🔵 Portail Médecin
│   │   │   ├── assureur/         # 🟣 Portail Assureur
│   │   │   ├── pharmacien/       # 🟠 Portail Pharmacien
│   │   │   ├── entreprise/       # 🔷 Portail Entreprise
│   │   │   ├── patient-libre/    # 🔴 Portail Patient Libre
│   │   │   └── dmp/              # ❤️ Dossier Médical Personnel
│   │   ├── layout.tsx            # Layout racine
│   │   └── globals.css           # Styles globaux + thème
│   ├── components/
│   │   ├── ui/                   # Composants Shadcn/UI (Button, Card, Input, Avatar)
│   │   ├── layout/               # Sidebar, Header, DashboardLayout
│   │   └── shared/               # Logo, StatCard (réutilisables)
│   ├── lib/
│   │   ├── auth-context.tsx      # Authentification (mode démo)
│   │   ├── config.ts             # Configuration portails, couleurs, navigation
│   │   └── utils.ts              # Utilitaire cn() pour Tailwind
│   └── types/
│       └── index.ts              # Types TypeScript (User, Contrat, DMP, Paiement...)
├── tailwind.config.ts            # Thème WELIYA (couleurs, portails)
├── package.json
└── README.md
```

---

## 🎯 Ce qui est inclus dans ce socle

| Fonctionnalité | Statut |
|---|---|
| Structure Next.js 14 + TypeScript | ✅ |
| Shadcn/UI + Tailwind configurés | ✅ |
| Thème WELIYA (couleurs Sénégal) | ✅ |
| **6 portails** avec navigation complète | ✅ |
| Sidebar responsive (mobile + desktop) | ✅ |
| Page de connexion avec sélection de rôle | ✅ |
| Authentification simulée (mode démo) | ✅ |
| Dashboard Assuré avec stats et actions | ✅ |
| Dashboard Médecin avec planning | ✅ |
| Dashboard Assureur avec portefeuille | ✅ |
| Dashboard Pharmacien avec ordonnances | ✅ |
| Dashboard Entreprise avec gestion employés | ✅ |
| Dashboard Patient Libre avec tarifs et souscription | ✅ |
| DMP avec 4 onglets fonctionnels | ✅ |
| Sélecteur de rôle pour démo rapide | ✅ |
| Types TypeScript complets | ✅ |
| Optimisé mobile / bas débit | ✅ |

---

## 🔄 Mode démo

Pour basculer rapidement entre les 4 portails :
1. Connecte-toi avec n'importe quel profil
2. Utilise le **sélecteur de rôle** dans la barre du haut (Assuré / Médecin / Assureur / Pharmacien)

---

## 🛣️ Prochaines étapes

Les prochains blocs à développer (dans l'ordre recommandé) :

1. **Portail Assuré complet** — Paiement mobile money, sélection d'assurance, gestion contrats
2. **Téléconsultation** — Interface vidéo, prise de rendez-vous
3. **Portail Médecin** — Création d'ordonnances, gestion patients, DMP partagé
4. **Portail Pharmacien** — Dispensation, tiers payant, gestion stock
5. **Portail Assureur** — Gestion contrats, résiliation, statistiques
6. **Backend API** — Base de données, authentification réelle, Mobile Money

---

## 🛠️ Technologies

- **Next.js 14** — Framework React avec App Router
- **TypeScript** — Typage strict
- **Tailwind CSS** — Styles utilitaires
- **Shadcn/UI** — Composants accessibles (Radix UI)
- **Lucide React** — Icônes

---

© 2025 WELIYA — Conçu pour le marché sénégalais de l'assurance santé
