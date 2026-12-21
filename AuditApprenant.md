# Audit Complet — Dashboard Apprenant (`onixe-dashbaord-apprenant`)

Date de l'audit : 19 décembre 2026  
Dépôt audité : `onixe-dashbaord-apprenant`  
Backend de référence : `onixe-api-apprenant`

> **État technique global** : `npx tsc --noEmit` passe sans erreur TypeScript (`0 erreur`). En revanche, l'application fonctionne encore à **100 % sur des données mockées**, l'authentification est simulée, et `biome lint` remonte **23 erreurs** et de nombreux warnings sur **34 fichiers**.

---

## 1. Critique — Sécurité, Authentification & Connexion API

- **Authentification OTP et inscription 100 % simulées**
  - `src/app/(main)/auth/_components/login-form.tsx` (lignes 46-109) : accepte n'importe quel email et n'importe quel code à 6 chiffres (`000000`), ne crée ni session ni cookie ni JWT, et redirige directement vers `/dashboard/accueil`.
  - `src/app/(main)/auth/_components/register-form.tsx` (lignes 36-39) : `onSubmit(_data)` ignore les données saisies et redirige vers le dashboard.
  - **Incohérence UX** : le login est sans mot de passe (OTP), tandis que l'inscription demande un mot de passe + confirmation.
- **Guard d'accès factice**
  - `src/components/apprenant-guard.tsx` (lignes 10-12) : vérifie `rootUser.role === "APPRENANT"` sur un utilisateur statique défini dans `src/data/users.ts`.
  - `src/proxy.disabled.ts` : le proxy/middleware Next.js 16 est désactivé.
- **Couche API jamais branchée (code mort)**
  - `src/lib/api-client.ts` (lignes 14-51) et `src/lib/apprenant.api.ts` ne sont **importés nulle part** dans le projet.
  - `api-client.ts` envoie `X-Tenant-ID` (`tenant_inphb` par défaut) et `X-User-ID` (`stu-001` par défaut) **sans** `Authorization: Bearer <token>` ni `credentials: "include"`.

---

## 2. Erreurs cachées, bugs silencieux & incohérences

1. **Facturation — calcul faux et KPIs figés** (`src/app/(main)/dashboard/facturation/page.tsx`, lignes 304-340)
   - Les totaux (`1 750 000 FCFA`, `750 000 FCFA`, `500 000 FCFA`) sont codés en dur et ne se recalculent pas à l'ajout d'un paiement.
   - **Erreur mathématique** : `1 750 000 - 750 000 = 1 000 000`, pas `500 000` (le paiement `en_attente` est déduit comme s'il était validé).
   - Si aucun justificatif n'est uploadé, une image Unsplash générique est attachée automatiquement (ligne 142).
   - Format de date incohérent (`"2026-12-19"` pour les nouveaux ajouts vs `"05 Octobre 2025"`).
   - Contradiction avec `useDocuments().billing` (`src/hooks/use-apprenant-data.ts`, lignes 809-820) qui affiche `1 500 000 XOF` et statut `Payé` / `0 XOF` restant.
2. **Faux export PDF dans le bulletin** (`src/hooks/use-apprenant-data.ts`, lignes 273-290)
   - Le toast annonce un *"relevé officiel (PDF) | Signature numérique vérifiée"*, mais télécharge en réalité un simple fichier `.txt`.
3. **Export ICS incomplet** (`src/hooks/use-apprenant-data.ts`, lignes 355-365)
   - Exporte un unique `VEVENT` vide sans `DTSTART`, `DTEND` ni `UID` au lieu d'itérer sur `events`.
4. **Fuites mémoire `URL.createObjectURL`**
   - `URL.revokeObjectURL()` n'est jamais appelé dans `exportPDF`, `exportICS`, ni `handleFileChange` de `src/app/(main)/dashboard/facturation/page.tsx` (lignes 119-125).
5. **Routes dynamiques qui ignorent leur paramètre**
   - `useModuleDetail(moduleId)` et `useEvaluation(evalId)` retournent toujours le même contenu (`MOD-201` Backend PostgreSQL) quel que soit le `moduleId` / `evalId`.
   - Dans `src/app/(main)/dashboard/parcours/[moduleId]/cours/page.tsx` (lignes 52-59), les titres de leçons sont codés en dur et identiques pour tous les cours.
6. **Incohérences d'identité & d'établissement**
   - `useAccueil` / `useAcademicStore` : *Onixe Academy Dakar* / *Dr. Ousmane Sow* ou *Dr. Mamadou Diallo*.
   - `useProfil` : *École Polytechnique - Campus de Palaiseau* (France, Qualiopi) pour la même apprenante domiciliée à Dakar.
   - `api-client.ts` : `tenant_inphb` (Côte d'Ivoire).
   - Dans `src/app/(main)/dashboard/canal/page.tsx` (lignes 76-98), *Dr. Mamadou Diallo* et *Aminata Diallo* partagent exactement le même avatar Unsplash.
7. **Téléchargements factices** (`src/app/(main)/dashboard/certificats/page.tsx`, lignes 140-147)
   - Le bouton `Télécharger (PDF)` affiche uniquement un toast sans rien télécharger.
8. **Badges non lus jamais remis à zéro** (`src/app/(main)/dashboard/canal/page.tsx`, lignes 45-51)
   - Et indicateur *"Connecté en direct"* affiché sans WebSocket/SSE.
9. **Coquille visible** (`src/hooks/use-apprenant-data.ts`, ligne 187)
   - `"Rendu rendu dans les délais impartis"`.

---

## 3. Audit de l'Onboarding Apprenant

Fichier : `src/app/(main)/dashboard/_components/onboarding-dialog.tsx`

### Problèmes actuels
- Ne demande que la **langue** (FR/EN) et le **thème visuel** (clair/sombre + palette) : rien sur le parcours pédagogique ou le compte de l'apprenant.
- Stocké uniquement dans `localStorage` (`onixe_apprenant_onboarded_v1`), non synchronisé avec le profil backend.
- S'ouvre via `setTimeout` (600 ms) et peut être fermé en cliquant à l'extérieur (`onOpenChange={setIsOpen}`) **sans** enregistrer la clé `localStorage`, donc il **réapparaît à chaque rechargement**.

### Améliorations recommandées
1. **Bienvenue contextualisée** : nom de l'apprenant, établissement, cohorte, dates de début/fin et rappel de la méthode en strates.
2. **Vérification / complétion du profil** : photo, téléphone, contact d'urgence, bio courte, liens GitHub/LinkedIn.
3. **Préférences de travail & notifications** : langue, thème, créneaux d'étude préférés, canaux de rappel (échéances, lives, notes).
4. **Première action guidée (checklist)** :
   - Rejoindre le canal de cohorte
   - Consulter le calendrier
   - Ouvrir le premier cours
   - Déposer son premier document/justificatif si requis
5. **Persistance backend** (`hasCompletedOnboarding: true`) et option *"Relancer le guide de démarrage"* dans le menu profil.

---

## 4. UX / UI, Navigation & Doublons

- **Doublons de routes (héritage du template `studio-admin`)** :
  - `dashboard/calendar` **et** `dashboard/calendrier`
  - `dashboard/chat` **et** `dashboard/messagerie` **et** `dashboard/canal` **et** `(main)/chat`
  - `dashboard/profile` **et** `dashboard/profil`
  - `dashboard/documents` **et** `dashboard/documentation`
  - `(main)/mail` (boîte mail de template non liée à la sidebar)
  - `auth/login`, `auth/v1/login`, `auth/v2/login`, `auth/v1/register`, `auth/v2/register`
- **Sidebar codée en dur** (`src/navigation/sidebar/sidebar-items.ts`, lignes 70-103) : les 5 cours (`algo`, `web`, `bdd`, `bureautique`, `francais`) sont statiques et non traduits via `i18n`.
- **États vides manquants** (`src/app/(main)/dashboard/parcours/page.tsx`, lignes 50-117) : basculer vers une cohorte sans cours (ex. *Promo Sentinelle 2026*) affiche une grille blanche vide.
- **Mobile & Salle de cours** (`src/app/(main)/dashboard/parcours/[moduleId]/cours/page.tsx`, ligne 115) : `VerticalActionBar` est masqué (`hidden md:block`) : les apprenants sur mobile perdent l'accès à la barre d'actions (notes, ressources, questions). De plus, la fermeture automatique de la sidebar à l'entrée du cours n'est pas restaurée au démontage.
- **Header incomplet** (`src/app/(main)/dashboard/layout.tsx`, lignes 55-69) : pas de cloche de notifications ni de fil d'Ariane (breadcrumb).
- **Projets** (`src/app/(main)/dashboard/projets/page.tsx`) : un seul projet statique et champs de la modale pré-remplis avec de fausses valeurs (`drive.google.com/...`, `dossier-livrable-jalon2.zip`).

---

## 5. Fonctionnalités backend déjà prêtes mais absentes du dashboard

Dans `onixe-api-apprenant/src/modules/`, **15 controllers** existent déjà côté API mais ne sont pas exploités dans l'UI :

- **Déjà présents en UI (à brancher)** :
  - `auth`
  - `course-learning`
  - `assignment-submission`
  - `attendance-view`
  - `transcript-grades`
  - `certificate-wallet`
  - `tuition-payment`
  - `peer-discussion`
  - `file-upload`
  - `user-media-upload`
- **Manquants côté UI** :
  - `exam-portal` (passation et suivi des examens)
  - `live-class-join` (accès aux classes virtuelles en direct)
  - `mentoring-booking` (prise de rendez-vous mentoring)
  - `internship-portal` (suivi de stages et insertions)
  - `ai-tutor` (assistant pédagogique, à présenter sobrement sans jargon marketing)

---

## 6. Qualité, Conformité `AGENTS.md` & Nettoyage

- **Violation de la règle #2 (`AGENTS.md`)** : `src/app/(main)/dashboard/evaluations/[evalId]/_components/annotations-ia-formateur.tsx` (lignes 67-74) affiche le titre *"Analyse & Annotations Automatisées (Onixe AI Guard)"* et le badge `"Pre-correction IA"` avec une icône `<Sparkles />`. À reformuler autour de l'évaluation pédagogique automatisée et de la télémétrie.
- **Erreurs Biome Lint (23 erreurs)** réparties sur :
  - `src/app/(main)/dashboard/facturation/page.tsx` (7 erreurs)
  - `src/app/(main)/dashboard/profil/page.tsx` (7 erreurs)
  - `src/app/(main)/dashboard/parcours/[moduleId]/cours/_components/classroom-content.tsx` (3 erreurs)
  - `src/app/(main)/dashboard/projets/page.tsx` (3 erreurs)
  - `src/app/(main)/dashboard/_components/sidebar/school-switcher.tsx` (1 erreur)
  - `src/app/(main)/dashboard/canal/page.tsx` (1 erreur)
  - `src/app/(main)/dashboard/parcours/[moduleId]/cours/_components/classroom-sidebar.tsx` (1 erreur)
- **Hygiène du dépôt** :
  - `package.json` (ligne 2) porte encore le nom `"studio-admin"`.
  - Présence simultanée de `package-lock.json` et `pnpm-lock.yaml` à la racine (garder un seul gestionnaire de paquets).
  - Fins de ligne CRLF signalées en masse par Biome (configuré en `lf`).

---

## 7. Plan d'action priorisé

| Priorité | Chantier |
| :--- | :--- |
| **P0 — Bloquant** | Brancher la vraie auth (JWT/cookie HTTP-only + `/auth/me`), réactiver `proxy.ts`, sécuriser `api-client.ts` (Bearer token, sans IDs hardcodés), connecter `ApprenantGuard` à la vraie session. |
| **P0 — Bugs** | Corriger le calcul et l'ajout de paiement dans `facturation`, corriger `exportPDF`/`exportICS` et `URL.revokeObjectURL`, unifier les données (établissement, cohorte, montants), corriger `useModuleDetail`/`useEvaluation`. |
| **P1 — Onboarding & UX** | Refaire l'onboarding (profil, préférences, méthode en strates, checklist de démarrage persistée en API), rendre `VerticalActionBar` accessible sur mobile (drawer/sheet), ajouter états vides + cloche de notifications + breadcrumb. |
| **P1 — Fonctionnel** | Brancher les hooks sur `onixe-api-apprenant` (TanStack Query ou Zustand async) et ajouter les écrans manquants : examens, classes live, mentoring, stages. |
| **P2 — Nettoyage** | Supprimer les routes dupliquées (`calendar`, `chat`, `profile`, `documents`, `mail`, `auth/v1`), corriger les 23 erreurs Biome, supprimer le badge IA non conforme à `AGENTS.md`, garder un seul lockfile. |

---

## 8. Solutions envisagées (détaillées)

Cette section décrit concrètement comment corriger chaque problème identifié dans l'audit, avec les choix techniques recommandés.

### 8.1 Authentification, Sécurité & Connexion API (P0)

1. **Unifier le parcours d'authentification (OTP sans mot de passe)**
   - Aligner `login-form.tsx` et `register-form.tsx` sur un parcours cohérent : saisie de l'email → envoi d'un code OTP par le backend (`POST /auth/otp/request`) → vérification (`POST /auth/otp/verify`).
   - Gérer proprement les états de chargement, les erreurs (code invalide/expiré, trop de tentatives) et le compteur de renvoi.
2. **Sécuriser la session avec cookie HTTP-only ou JWT**
   - Utiliser de préférence des **cookies HTTP-only, `Secure`, `SameSite=Lax`** émis par `onixe-api-apprenant` (protection contre le vol de session XSS).
   - Dans `src/lib/api-client.ts` :
     - Ajouter `credentials: "include"` sur chaque `fetch` (et `Authorization: Bearer <token>` si le backend utilise des tokens d'accès en mémoire).
     - Supprimer les fallbacks codés en dur (`DEFAULT_TENANT_ID = "tenant_inphb"`, `DEFAULT_STUDENT_ID = "stu-001"`). Le `tenantId` et l'`userId` doivent venir de la session authentifiée vérifiée côté serveur.
     - Gérer la réponse `401 Unauthorized` (tentative de refresh ou redirection vers `/auth/v2/login`).
3. **Réactiver la protection des routes**
   - Renommer `src/proxy.disabled.ts` en `src/proxy.ts` et vérifier la présence du cookie de session avant d'autoriser l'accès à `/dashboard/*` (redirection serveur vers `/auth/v2/login` si absent).
   - Dans `src/components/apprenant-guard.tsx`, remplacer le contrôle sur `rootUser` statique par un appel réel à `GET /auth/me` (avec skeleton de chargement et redirection vers `/unauthorized` si le rôle n'est pas `APPRENANT`).

### 8.2 Correction des bugs silencieux & incohérences (P0)

1. **Facturation (`src/app/(main)/dashboard/facturation/page.tsx`)**
   - Calculer dynamiquement les 3 KPIs à partir du tableau `paiements` :
     - `totalDu = coûtProgramme - totalValidés` (ne jamais déduire un paiement `en_attente` ou `rejete`).
     - Afficher séparément le montant `en attente de validation` comme information secondaire.
   - Rendre le justificatif réellement optionnel ou obligatoire selon la règle métier, sans jamais attacher d'image Unsplash par défaut.
   - Normaliser les dates via `Intl.DateTimeFormat("fr-FR", ...)` ou `date-fns`.
   - Supprimer la divergence avec `useDocuments().billing` en consommant une seule source de vérité (`GET /apprenant/tuition`).
2. **Export PDF & Export ICS (`src/hooks/use-apprenant-data.ts`)**
   - **Relevé PDF** : privilégier la génération du vrai PDF signé côté backend (`GET /apprenant/grades/transcript/pdf`) et télécharger le `Blob` réel avec `Content-Type: application/pdf`. À défaut, générer un vrai PDF côté client (ex. vue imprimable `@media print` ou bibliothèque dédiée) et ne jamais nommer un `.txt` en `.pdf`.
   - **Calendrier `.ics`** : boucler sur tous les `events` pour générer des blocs `VEVENT` valides contenant `UID`, `DTSTAMP`, `DTSTART`, `DTEND`, `SUMMARY`, `LOCATION` et `DESCRIPTION`.
   - **Libération mémoire** : appeler systématiquement `URL.revokeObjectURL(url)` dans un `setTimeout`/cleanup `useEffect` après chaque téléchargement ou changement de prévisualisation.
3. **Routes dynamiques (`moduleId` / `evalId`)**
   - Charger les données réelles via `GET /apprenant/courses/:moduleId` et `GET /apprenant/evaluations/:evalId` (ou, en transition mock, indexer les données par `moduleId` et `evalId` dans un `Record<string, ...>` avec gestion du cas introuvable `notFound()`).
4. **Certificats & Canal**
   - Dans `certificats/page.tsx`, connecter le bouton `Télécharger (PDF)` à l'URL signée retournée par `certificate-wallet`.
   - Dans `canal/page.tsx`, remettre à zéro le compteur `unread` lors de la sélection d'un canal, remplacer l'avatar dupliqué de *Dr. Mamadou Diallo*, et remplacer le statut *"Connecté en direct"* par l'état réel de la connexion WebSocket/SSE (ou le masquer tant que le temps réel n'est pas branché).
5. **Cohérence des données**
   - Unifier l'établissement, la cohorte, les formateurs et la devise (`XOF` / `FCFA`) autour des données renvoyées par `useAuthStore` / `onixe-api-apprenant`.
   - Corriger la coquille `"Rendu rendu dans les délais impartis"` (`use-apprenant-data.ts`, ligne 187).

### 8.3 Refonte de l'Onboarding Apprenant (P1)

Remplacer la modale actuelle (`onboarding-dialog.tsx`) par un parcours en **4 étapes courtes**, persisté en base de données (`hasCompletedOnboarding: true`) :

1. **Étape 1 — Bienvenue & Contexte** : saluer l'apprenant par son nom, afficher son établissement, sa cohorte, ses dates et expliquer le fonctionnement en strates.
2. **Étape 2 — Complétion du profil** : photo, téléphone, contact d'urgence, courte bio, liens GitHub/LinkedIn (champs modifiables plus tard).
3. **Étape 3 — Préférences de l'espace** : langue (FR/EN), thème (clair/sombre/système + palette), préférences de rappels (échéances, lives, notes).
4. **Étape 4 — Checklist de démarrage** : liens directs vers le premier cours, le canal de cohorte, le calendrier et le dossier administratif si incomplet.

Points techniques associés :
- Empêcher la fermeture silencieuse au clic extérieur sans persister l'état (soit bouton *"Passer pour l'instant"* qui enregistre un statut `dismissed`, soit reprise contrôlée).
- Ajouter une entrée *"Guide de démarrage"* dans le menu utilisateur pour pouvoir relancer l'onboarding à tout moment.

### 8.4 Améliorations UX / UI & Responsive Mobile (P1)

- **Navigation & Sidebar dynamique** : générer les sous-items de `Parcours` depuis la liste réelle des cours de la cohorte active au lieu de les coder en dur dans `sidebar-items.ts`, et brancher les libellés sur `i18n`.
- **Header enrichi** : ajouter un fil d'Ariane (`Breadcrumb`) contextuel et une cloche de notifications (échéances proches, nouvelles notes, annonces, paiements validés/rejetés).
- **Salle de cours mobile** : remplacer `hidden md:block` sur `VerticalActionBar` par un bouton flottant ouvrant un `Sheet`/`Drawer` sur mobile. Sauvegarder l'état ouvert/fermé de la sidebar avant de la fermer automatiquement, et le restaurer en quittant la salle de cours.
- **États vides (`Empty`)** : utiliser le composant `src/components/ui/empty.tsx` déjà présent quand une cohorte n'a aucun cours, aucun projet ou aucun document.
- **Formulaire de dépôt de projet** : vider les valeurs par défaut factices de la modale dans `projets/page.tsx` et afficher une liste réelle de projets/sous-projets.

### 8.5 Intégration des 15 controllers backend (P1)

- Introduire une couche de requêtes structurée (**TanStack Query** recommandé pour le cache, les états `loading`/`error`, les retries et l'invalidation automatique après mutation).
- Remplacer progressivement chaque hook mock de `use-apprenant-data.ts` par les appels réels vers `onixe-api-apprenant`.
- Ajouter les 4 écrans manquants correspondant aux controllers déjà présents :
  - **Examens** (`exam-portal`) : liste, statut, démarrage d'épreuve, résultats.
  - **Classes en direct** (`live-class-join`) : prochaines sessions, lien de connexion directe, replays.
  - **Mentoring** (`mentoring-booking`) : créneaux disponibles des formateurs, réservation et historique.
  - **Stages** (`internship-portal`) : offres, candidatures, conventions et suivi de stage.
  - **Assistant pédagogique** (`ai-tutor`) : intégré sobrement dans la salle de cours, sans badge marketing.

### 8.6 Qualité, Conformité `AGENTS.md` & Nettoyage (P2)

- **Conformité `AGENTS.md`** : dans `annotations-ia-formateur.tsx`, retirer le badge `"Pre-correction IA"`, le terme `"Onixe AI Guard"` et l'icône `<Sparkles />`. Reformuler en *"Analyse pédagogique automatisée"* et *"Télémétrie d'évaluation"*.
- **Suppression des doublons de routes** : conserver un jeu unique de routes en français cohérent avec la sidebar (`/dashboard/calendrier`, `/dashboard/canal`, `/dashboard/profil`, `/dashboard/documentation`, `/auth/v2/*`) et rediriger ou supprimer `calendar`, `chat`, `profile`, `documents`, `(main)/mail`, `auth/v1/*`.
- **Correction Biome & fins de ligne** : exécuter `pnpm check:fix` (ou `npm run check:fix`) puis corriger manuellement les 23 erreurs lint restantes (principalement accessibilité des labels/boutons et clés React dans `facturation`, `profil`, `classroom-content`, `projets`, `school-switcher`, `canal`, `classroom-sidebar`). Configurer `.gitattributes` pour normaliser les fins de ligne en `LF`.
- **Hygiène du dépôt** : renommer `"name": "studio-admin"` en `"onixe-dashboard-apprenant"` dans `package.json`, et supprimer le lockfile redondant (`package-lock.json` ou `pnpm-lock.yaml`).

