# ConseilIA - Cabinet de Conseil Virtuel en IA

## 🎯 Vue d'ensemble

ConseilIA est une plateforme web moderne qui agit comme un cabinet de conseil virtuel spécialisé dans l'intelligence artificielle, la digitalisation et l'optimisation des processus métiers. L'application fournit des diagnostics structurés, des plans d'action personnalisés et un accompagnement expert pour la transformation digitale des entreprises.

## 🚀 Fonctionnalités principales

### ✅ Fonctionnalités implémentées

- **Authentification sécurisée** avec Supabase (Email/Password + OAuth Google)
- **Gestion des rôles** (Admin, Consultant, Client) avec Row Level Security
- **Interface utilisateur moderne** avec Next.js, Tailwind CSS et ShadCN UI
- **Architecture modulaire** et évolutive
- **Dashboard interactif** avec vue d'ensemble des diagnostics
- **Base de données PostgreSQL** normalisée avec Supabase

### 🔄 En cours de développement

- **Questionnaires dynamiques** configurables par secteur
- **Moteur de scoring** avec pondération personnalisable
- **Génération automatique de recommandations**
- **Système de benchmarks sectoriels**
- **Interface d'administration complète**
- **Graphiques et visualisations avancées**

## 🛠️ Stack technique

### Frontend
- **Next.js 14+** avec App Router
- **React 18** avec TypeScript
- **Tailwind CSS** pour le styling
- **ShadCN UI** pour les composants
- **Lucide React** pour les icônes
- **Framer Motion** pour les animations

### Backend & Base de données
- **Supabase** (PostgreSQL + Auth + Storage)
- **Next.js API Routes** pour l'API
- **Row Level Security (RLS)** pour la sécurité des données

### Outils de développement
- **TypeScript** strict
- **ESLint** pour la qualité du code
- **React Hook Form** + **Zod** pour la validation
- **Recharts** pour les graphiques

## 📊 Architecture de la base de données

```sql
-- Tables principales
- users (profils utilisateurs étendus)
- sectors (secteurs d'activité)
- questionnaires (questionnaires par secteur)
- axes (dimensions d'analyse)
- questions (questions pondérées)
- assessments (évaluations utilisateurs)
- responses (réponses aux questions)
- scores (scores calculés par axe)
- recommendations (recommandations générées)
- benchmarks (références sectorielles)
```

## 🏗️ Structure du projet

```
src/
├── app/                    # Next.js App Router
│   ├── auth/              # Pages d'authentification
│   ├── dashboard/         # Dashboard utilisateur
│   └── admin/             # Interface d'administration
├── components/            # Composants React
│   ├── ui/                # Composants ShadCN UI
│   ├── auth/              # Composants d'authentification
│   ├── dashboard/         # Composants du dashboard
│   └── layout/            # Composants de layout
├── lib/                   # Utilitaires et configuration
│   ├── supabase/          # Configuration Supabase
│   └── utils.ts           # Fonctions utilitaires
├── types/                 # Types TypeScript
└── database/              # Schémas SQL
```

## 🚀 Installation et configuration

### Prérequis
- Node.js 18+
- npm ou yarn
- Compte Supabase

### Installation

1. **Cloner le projet**
```bash
git clone <repository-url>
cd ConseilIA
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration Supabase**

Créez un fichier `.env.local` basé sur `.env.local.example` :

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Initialiser la base de données**

Exécutez le script SQL dans `database/schema.sql` dans votre projet Supabase pour créer les tables et les politiques RLS.

5. **Lancer le serveur de développement**
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`.

## 🔧 Scripts disponibles

```bash
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run start        # Serveur de production
npm run lint         # Vérification ESLint
npm run type-check   # Vérification TypeScript
```

## 🎨 Guide de style et conventions

### Composants
- Utiliser des composants fonctionnels avec hooks
- Préférer les Server Components quand possible
- Implémenter la validation avec Zod
- Gérer les états de chargement et d'erreur

### Base de données
- Utiliser les RLS policies pour la sécurité
- Normaliser les données appropriément
- Indexer pour les performances
- Valider côté client ET serveur

### Styling
- Utiliser Tailwind CSS classes
- Composer avec ShadCN UI
- Respecter les conventions de nommage
- Implémenter le responsive design

## 🔐 Sécurité

- **Row Level Security (RLS)** activé sur toutes les tables
- **Authentification multi-facteurs** avec Supabase Auth
- **Validation des entrées** côté client et serveur
- **Cloisonnement des données** par rôle et organisation
- **Chiffrement** des données sensibles

## 📈 Roadmap

### Phase 1 (Actuelle)
- [x] Architecture de base
- [x] Authentification et autorisation
- [x] Interface utilisateur principale
- [ ] Questionnaires configurables
- [ ] Moteur de scoring

### Phase 2
- [ ] Génération de recommandations IA
- [ ] Système de benchmarks
- [ ] Graphiques et analytics
- [ ] Interface d'administration complète

### Phase 3
- [ ] Modules additionnels (cybersécurité, ESG)
- [ ] API publique
- [ ] Intégrations tierces
- [ ] Mobile app

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou support :
- Créer une issue GitHub
- Contacter l'équipe de développement

---

**ConseilIA** - Accélérer la transformation IA des entreprises 🚀
