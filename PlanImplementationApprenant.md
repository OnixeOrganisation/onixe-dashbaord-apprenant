# Plan d'Implémentation — Dashboard Apprenant (`onixe-dashbaord-apprenant`)

Ce plan s'appuie sur [AuditApprenant.md](./AuditApprenant.md) et intègre vos décisions validées :
1. **Authentification** : **Email + mot de passe** et **Google OAuth** (abandon de la connexion par code OTP à chaque connexion).
2. **Correction des bugs silencieux & incohérences** : tous inclus en priorité haute.
3. **Onboarding sur invitation (aligné sur `onixe-dashboard-formateur`)** : déclenché lors de la première invitation/connexion à un centre de formation, avec des champs **obligatoires** (prénom, nom, avatar) et des étapes **optionnelles que l'apprenant peut passer (`Skip`)**.
4. **Améliorations UX/UI, intégration API et nettoyage** : toutes validées.

---

## Vue d'ensemble des phases

| Phase | Contenu | Dépendances |
| :--- | :--- | :--- |
| **Phase 1 — Auth Email/Password + Google & Session** | Backend `onixe-api-apprenant` + frontend `api-client`, store de session, `ApprenantGuard`, `proxy.ts`, login/register | Aucune |
| **Phase 2 — Onboarding invitation (Obligatoire / Optionnel)** | Modèle aligné sur `onixe-dashboard-formateur` en 3 étapes + upload d'avatar + persistance API | Phase 1 |
| **Phase 3 — Correction des bugs critiques (P0)** | Facturation dynamique, vrais exports PDF/ICS, `URL.revokeObjectURL`, routes dynamiques `moduleId`/`evalId`, certificats, canal | Phase 1 |
| **Phase 4 — UX/UI, Responsive Mobile & Navigation** | Sidebar dynamique + i18n, breadcrumb, cloche de notifications, `VerticalActionBar` en drawer mobile, états vides | Phase 1 |
| **Phase 5 — Branchement complet API & Nouveaux écrans** | Connexion aux 15 controllers de `onixe-api-apprenant` + écrans Examens, Classes Live, Mentoring, Stages, Assistant pédagogique | Phase 1 |
| **Phase 6 — Conformité `AGENTS.md` & Nettoyage dépôt** | Retrait du badge IA, suppression des doublons de routes, correction des 23 erreurs Biome, lockfile unique | Indépendant |

---

## Phase 1 — Authentification Email/Mot de passe + Google & Session (P0)

### 1.1 Backend (`onixe-api-apprenant`)
Actuellement `src/modules/auth/auth.controller.ts` ne propose que `send-login-otp`, `verify-login-otp` et `me`.
- Ajouter les endpoints :
  - `POST /auth/login` : connexion par `email` + `password`, vérifie le hash du mot de passe (bcrypt/argon2), retourne la session (cookie HTTP-only + utilisateur + `tenantId` + `onboardingCompleted`).
  - `POST /auth/register` (ou activation d'invitation `POST /auth/invitations/accept`) : création/activation du compte avec `email` + `password`.
  - `POST /auth/google` (ou flux OAuth `GET /auth/google` → `GET /auth/google/callback`) : vérifie l'ID token Google côté serveur, associe ou crée le compte apprenant rattaché au centre/invitation, et ouvre la session.
  - `POST /auth/logout` : invalide et supprime le cookie de session.
  - `PATCH /auth/me` : mise à jour du profil apprenant (utilisé par l'onboarding et la page Profil).
  - Conserver/sécuriser `GET /auth/me` en lisant l'utilisateur depuis le token/cookie signé (et non plus uniquement depuis des headers bruts non vérifiés).

### 1.2 Client API & Store de session (`onixe-dashbaord-apprenant`)
- Mettre à jour `src/lib/api-client.ts` :
  - Ajouter `credentials: "include"` sur chaque `fetch`.
  - Supprimer les fallbacks codés en dur `tenant_inphb` et `stu-001`.
  - Gérer proprement les erreurs `401` (redirection vers `/auth/v2/login`).
- Créer `src/stores/auth/apprenant-session-store.ts` (calqué sur `useFormateurSessionStore` du dashboard formateur) :
  - `profile`, `tenantId`, `isAuthenticated`, `isLoading`, `onboardingCompleted`, `onboardingReopenRequested`.
  - Actions : `setSession`, `updateProfile`, `completeOnboarding`, `requestReopenOnboarding`, `clearSession`.

### 1.3 Formulaires de connexion & d'inscription
- Refondre `src/app/(main)/auth/_components/login-form.tsx` :
  - Remplacer le flux OTP par un formulaire **Email + Mot de passe** (validation Zod + `react-hook-form`, affichage/masquage du mot de passe, lien *Mot de passe oublié*).
  - Connecter le bouton `GoogleButton` (`src/app/(main)/auth/_components/social-auth/google-button.tsx`) au flux OAuth Google.
  - Appeler `POST /auth/login` et rediriger vers `/dashboard/accueil` (ou déclencher l'onboarding si `onboardingCompleted === false`).
- Mettre à jour `src/app/(main)/auth/_components/register-form.tsx` :
  - Connecter `onSubmit` à `POST /auth/register` (ou acceptation d'invitation) avec gestion des erreurs serveur et bouton Google.

### 1.4 Protection des routes
- Renommer `src/proxy.disabled.ts` en `src/proxy.ts` :
  - Rediriger vers `/auth/v2/login` si aucun cookie de session n'est présent sur `/dashboard/*`.
  - Rediriger vers `/dashboard/accueil` si un utilisateur déjà connecté visite `/auth/*`.
- Mettre à jour `src/components/apprenant-guard.tsx` :
  - Remplacer le contrôle statique `rootUser.role` par la vraie session (`GET /auth/me` via `useApprenantSessionStore`).
  - Afficher un skeleton pendant le chargement, rediriger vers `/unauthorized` si le rôle n'est pas `APPRENANT`.

---

## Phase 2 — Onboarding sur Invitation (Aligné sur `onixe-dashboard-formateur`)

### Déclenchement
- S'ouvre automatiquement lorsque l'apprenant rejoint un centre de formation pour la première fois (compte issu d'une invitation avec `onboardingCompleted === false` côté backend), ou sur demande manuelle via le menu profil (*Relancer le guide de démarrage*).
- Empêcher la fermeture accidentelle au clic extérieur tant que l'étape obligatoire n'est pas validée.

### Structure en 3 étapes (champs obligatoires vs optionnels)
1. **Étape 1 — Identité & Avatar (Obligatoire, non skippable)**
   - Affichage du contexte de l'invitation (nom du centre de formation, cohorte assignée).
   - **Prénom** *(obligatoire)*
   - **Nom** *(obligatoire)*
   - **Avatar / Photo de profil** *(upload via `user-media-upload` ou avatar initiales par défaut si le backend accepte un fallback, à confirmer)*
   - **Téléphone** *(optionnel ou obligatoire selon la règle centre)*
2. **Étape 2 — Profil Apprenant (Optionnelle — bouton « Passer cette étape »)**
   - Courte biographie
   - Liens GitHub / LinkedIn
   - Contact d'urgence (nom & téléphone)
   - Objectifs / disponibilités d'étude
3. **Étape 3 — Préférences & Notifications (Optionnelle — bouton « Passer & Terminer »)**
   - Langue (FR / EN)
   - Mode d'affichage (Clair / Sombre / Système) et palette de thème
   - Préférences de notifications (échéances, sessions live, notes & annonces)

### Persistance
- Sauvegarde réelle via `PATCH /auth/me` avec `onboardingCompleted: true`.
- Mise à jour du store de session + synchronisation locale (`onixe_apprenant_onboarded_v2`) pour éviter tout flash d'ouverture.

---

## Phase 3 — Correction des bugs silencieux & incohérences (P0)

- **Facturation (`src/app/(main)/dashboard/facturation/page.tsx`)**
  - Calculer dynamiquement les 3 KPIs depuis `paiements` (`soldeRestant = coutTotal - totalValide` uniquement ; afficher le montant `en_attente` à part).
  - Retirer l'image Unsplash par défaut sur les paiements sans justificatif.
  - Uniformiser le format de date (`Intl.DateTimeFormat("fr-FR")`).
  - Unifier avec `useDocuments().billing` (source unique de vérité + devise cohérente `XOF` / `FCFA`).
- **Bulletin & Exports (`src/hooks/use-apprenant-data.ts`)**
  - Remplacer le faux export PDF (`.txt`) par un vrai téléchargement PDF (API `transcript-grades` ou vue imprimable `@media print`).
  - Générer de vrais blocs `VEVENT` (`UID`, `DTSTAMP`, `DTSTART`, `DTEND`, `SUMMARY`, `LOCATION`) dans `exportICS`.
  - Appeler `URL.revokeObjectURL()` après chaque téléchargement ou changement d'aperçu.
  - Corriger la coquille `"Rendu rendu dans les délais impartis"`.
- **Routes dynamiques**
  - Brancher `useModuleDetail(moduleId)` et `useEvaluation(evalId)` sur le paramètre d'URL réel (avec état `notFound()` si inexistant).
  - Charger les titres et contenus de leçons dynamiquement dans `parcours/[moduleId]/cours/page.tsx`.
- **Certificats (`src/app/(main)/dashboard/certificats/page.tsx`)**
  - Connecter le bouton `Télécharger (PDF)` au vrai fichier/URL signée retourné par `certificate-wallet`.
- **Canal (`src/app/(main)/dashboard/canal/page.tsx`)**
  - Réinitialiser le badge `unread` à la sélection d'un canal.
  - Corriger l'avatar dupliqué de *Dr. Mamadou Diallo*.
  - Refléter le vrai état de connexion temps réel (ne plus afficher *"Connecté en direct"* en dur).

---

## Phase 4 — Améliorations UX / UI & Responsive Mobile (P1)

- **Sidebar dynamique & i18n** : alimenter les sous-liens de `Parcours` depuis les cours de la cohorte active (et non en dur dans `sidebar-items.ts`), et traduire tous les libellés.
- **Header (`src/app/(main)/dashboard/layout.tsx`)** : ajouter le fil d'Ariane (`Breadcrumb`) et une cloche de notifications.
- **Salle de cours mobile (`parcours/[moduleId]/cours/page.tsx`)** : rendre `VerticalActionBar` accessible sur mobile via un bouton flottant ouvrant un `Sheet`/`Drawer`, et restaurer l'état initial de la sidebar en quittant le cours.
- **États vides (`Empty`)** : afficher le composant `src/components/ui/empty.tsx` quand une cohorte n'a aucun cours, projet ou document.
- **Projets (`projets/page.tsx`)** : vider les fausses valeurs pré-remplies de la modale de dépôt et gérer une vraie liste de projets/sous-projets.

---

## Phase 5 — Branchement des 15 controllers backend (`onixe-api-apprenant`) (P1)

1. Ajouter **TanStack Query** (ou actions Zustand async structurées) pour gérer cache, états `loading`/`error` et rafraîchissement automatique.
2. Remplacer les données mockées des pages existantes (`accueil`, `parcours`, `projets`, `bulletin`, `assiduite`, `certificats`, `facturation`, `canal`, `profil`).
3. Créer les écrans manquants correspondant aux controllers backend existants :
   - **Examens** (`exam-portal`)
   - **Classes en direct** (`live-class-join`)
   - **Mentoring** (`mentoring-booking`)
   - **Stages** (`internship-portal`)
   - **Assistant pédagogique** (`ai-tutor`, sans badge marketing)

---

## Phase 6 — Conformité `AGENTS.md` & Nettoyage du dépôt (P2)

- **Conformité `AGENTS.md`** : dans `src/app/(main)/dashboard/evaluations/[evalId]/_components/annotations-ia-formateur.tsx`, retirer le badge `"Pre-correction IA"`, le titre `"Onixe AI Guard"` et l'icône `<Sparkles />` ; reformuler en *"Analyse pédagogique automatisée"* et *"Télémétrie d'évaluation"*.
- **Doublons de routes** : conserver `/dashboard/calendrier`, `/dashboard/canal`, `/dashboard/profil`, `/dashboard/documentation`, `/auth/v2/*` ; supprimer ou rediriger `calendar`, `chat`, `profile`, `documents`, `(main)/mail`, `auth/v1/*`.
- **Biome & fins de ligne** : lancer `pnpm check:fix` (ou `npm run check:fix`) et résoudre les 23 erreurs lint restantes (`facturation`, `profil`, `classroom-content`, `projets`, `school-switcher`, `canal`, `classroom-sidebar`). Ajouter `.gitattributes` pour forcer `LF`.
- **Hygiène `package.json`** : renommer `"studio-admin"` en `"onixe-dashboard-apprenant"` et supprimer le lockfile en double (`package-lock.json` ou `pnpm-lock.yaml`).

---

## Critères de validation globale

- Connexion/déconnexion réelle par **email + mot de passe** et **Google** ; aucun accès à `/dashboard/*` sans session valide.
- Un apprenant invité pour la première fois passe obligatoirement par l'étape 1 de l'onboarding (prénom, nom, avatar) et peut passer les étapes 2 et 3.
- Aucune donnée factice résiduelle sur les parcours P0 (facturation, exports PDF/ICS, certificats, profil, cours).
- `npx tsc --noEmit` et `biome lint` passent à **0 erreur**.
- Parcours mobile fonctionnel sur la salle de cours (`VerticalActionBar` accessible via `Sheet`).
