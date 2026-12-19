export type AppLanguage = "fr" | "en";

export const NAV_TRANSLATIONS: Record<string, { fr: string; en: string }> = {
  // Sidebar Groups
  "Pédagogie & Apprentissage": {
    fr: "Pédagogie & Apprentissage",
    en: "Pedagogy & Learning",
  },
  "Cohorte & Vie Campus": {
    fr: "Cohorte & Vie Campus",
    en: "Cohort & Campus Life",
  },
  "Administration & Compte": {
    fr: "Administration & Compte",
    en: "Administration & Account",
  },

  // Sidebar Items
  "Tableau de bord": {
    fr: "Tableau de bord",
    en: "Dashboard",
  },
  "Parcours (Modules & Leçons)": {
    fr: "Parcours (Modules & Leçons)",
    en: "Learning Path (Modules & Lessons)",
  },
  "Parcours (Learning by Doing)": {
    fr: "Parcours (Modules & Leçons)",
    en: "Learning Path (Modules & Lessons)",
  },
  "Vue d'ensemble": {
    fr: "Vue d'ensemble",
    en: "Overview",
  },
  "Projets & Sous-projets": {
    fr: "Projets & Sous-projets",
    en: "Projects & Sub-projects",
  },
  "Projets Complets": {
    fr: "Projets & Sous-projets",
    en: "Projects & Sub-projects",
  },
  "Vie Académique & Administration": {
    fr: "Vie Académique & Administration",
    en: "Academic Life & Administration",
  },
  "Enseignants & Responsables": {
    fr: "Enseignants & Responsables",
    en: "Instructors & Staff",
  },
  "Apprenants & Camarades": {
    fr: "Apprenants & Camarades",
    en: "Learners & Peers",
  },
  "Relevé & Compétences": {
    fr: "Relevé & Compétences",
    en: "Transcript & Skills",
  },
  "Bulletin de notes": {
    fr: "Bulletin de notes",
    en: "Gradebook",
  },
  "Certificats & Diplômes": {
    fr: "Certificats & Diplômes",
    en: "Certificates & Diplomas",
  },
  "Calendrier & Sessions": {
    fr: "Calendrier & Sessions",
    en: "Calendar & Sessions",
  },
  "Assiduité & Émargement": {
    fr: "Assiduité & Émargement",
    en: "Attendance & Sign-in",
  },
  "Ma Cohorte": {
    fr: "Ma Cohorte",
    en: "My Cohort",
  },
  Apprenants: {
    fr: "Apprenants",
    en: "Learners",
  },
  Formateurs: {
    fr: "Formateurs",
    en: "Instructors",
  },
  Messagerie: {
    fr: "Messagerie",
    en: "Messaging",
  },
  "Canal de Cohorte": {
    fr: "Canal de Cohorte",
    en: "Cohort Channel",
  },
  "Mon Établissement": {
    fr: "Mon Établissement",
    en: "My Institution",
  },
  "Documents & Convention": {
    fr: "Documents & Convention",
    en: "Documents & Agreement",
  },
  "Facturation & Paiements": {
    fr: "Facturation & Paiements",
    en: "Billing & Payments",
  },
  "Mon Profil": {
    fr: "Mon Profil",
    en: "My Profile",
  },
};

export function translateNavLabel(label: string, locale: AppLanguage): string {
  const entry = NAV_TRANSLATIONS[label];
  if (entry) return entry[locale];
  return label;
}

export const translations = {
  fr: {
    common: {
      search: "Rechercher...",
      cohort: "Cohorte",
      module: "Module",
      lesson: "Leçon",
      exercise: "Exercice",
      project: "Projet de Cohorte",
      subProject: "Sous-projet de Module",
      submit: "Soumettre",
      back: "Retour",
    },
    parcours: {
      title: "Parcours par Modules & Leçons",
      subtitle: "Accédez aux modules de votre cohorte, à leurs leçons, exercices pratiques et sous-projets.",
      lessonsLabel: "Leçons",
      exercisesLabel: "Exercices",
      subProjectsLabel: "Sous-projets du module",
    },
    projets: {
      title: "Projets de Cohorte & Sous-projets",
      subtitle: "Projets globaux de votre cohorte et sous-projets rattachés à chaque module.",
      cohortProjectsTab: "Projets de la Cohorte",
      moduleSubProjectsTab: "Sous-projets par Module",
    },
    assiduite: {
      title: "Assiduité & Émargement",
      subtitle: "Suivi de votre présence et justificatifs pour votre cohorte active.",
    },
  },
  en: {
    common: {
      search: "Search...",
      cohort: "Cohort",
      module: "Module",
      lesson: "Lesson",
      exercise: "Exercise",
      project: "Cohort Project",
      subProject: "Module Sub-project",
      submit: "Submit",
      back: "Back",
    },
    parcours: {
      title: "Modules & Lessons Path",
      subtitle: "Access your cohort modules, lessons, practical exercises, and sub-projects.",
      lessonsLabel: "Lessons",
      exercisesLabel: "Exercises",
      subProjectsLabel: "Module sub-projects",
    },
    projets: {
      title: "Cohort Projects & Sub-projects",
      subtitle: "Cohort-wide projects and sub-projects attached to each module.",
      cohortProjectsTab: "Cohort Projects",
      moduleSubProjectsTab: "Module Sub-projects",
    },
    assiduite: {
      title: "Attendance & Sign-in",
      subtitle: "Track your attendance and justifications for your active cohort.",
    },
  },
} as const;
