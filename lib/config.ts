import { PortalConfig, UserRole } from "@/types";

export const PORTALS: Record<UserRole, PortalConfig> = {
  assure: {
    role: "assure",
    label: "Espace Assuré",
    color: "portal-assure",
    gradient: "portal-gradient-assure",
    icon: "Shield",
    navItems: [
      { label: "Tableau de bord", href: "/assure", icon: "LayoutDashboard" },
      { label: "Mes contrats", href: "/assure/contrats", icon: "FileText" },
      { label: "Paiements", href: "/assure/paiements", icon: "CreditCard" },
      { label: "Mon DMP", href: "/dmp", icon: "Heart" },
      {
        label: "Ordonnances",
        href: "/assure/ordonnances",
        icon: "ClipboardList",
      },
      {
        label: "Prises en charge",
        href: "/assure/prises-en-charge",
        icon: "ShieldCheck",
      },
      { label: "Reçus", href: "/assure/recus", icon: "FileText " },
      {
        label: "Téléconsultation",
        href: "/assure/teleconsultation",
        icon: "Video",
      },
      { label: "Trouver un médecin", href: "/assure/annuaire", icon: "Search" },
    ],
  },

  medecin: {
    role: "medecin",
    label: "Espace Médecin",
    color: "portal-medecin",
    gradient: "portal-gradient-medecin",
    icon: "Stethoscope",
    navItems: [
      { label: "Tableau de bord", href: "/medecin", icon: "LayoutDashboard" },
      { label: "Mon profil", href: "/medecin/profil", icon: "UserCircle" },
      { label: "Mes patients", href: "/medecin/patients", icon: "Users" },
      {
        label: "Consultations",
        href: "/medecin/consultations",
        icon: "ClipboardList",
      },
      {
        label: "Téléconsultation",
        href: "/medecin/teleconsultation",
        icon: "Video",
      },
      { label: "Ordonnances", href: "/medecin/ordonnances", icon: "Pill" },
      { label: "Planning", href: "/medecin/planning", icon: "Calendar" },

      // ✅ déjà existant chez toi
      {
        label: "Disponibilités",
        href: "/medecin/disponibilites",
        icon: "CalendarCheck",
      },

      // 🔥 AJOUT IMPORTANT
      {
        label: "Rendez-vous",
        href: "/medecin/rendez-vous",
        icon: "CalendarDays",
      },
    ],
  },

  assureur: {
    role: "assureur",
    label: "Espace Assureur",
    color: "portal-assureur",
    gradient: "portal-gradient-assureur",
    icon: "Building2",
    navItems: [
      {
        label: "Tableau de bord",
        href: "/assureur",
        icon: "LayoutDashboard",
      },
      {
        label: "Demandes PEC",
        href: "/assureur/demandes",
        icon: "Receipt",
      },
      {
        label: "Remboursements",
        href: "/assureur/remboursements",
        icon: "CreditCard",
      },
      {
        label: "Contrats",
        href: "/assureur/contrats",
        icon: "FileText",
      },
      {
        label: "Assurés",
        href: "/assureur/assures",
        icon: "Users",
      },
      {
        label: "Produits",
        href: "/assureur/produits",
        icon: "Package",
      },
      {
        label: "Statistiques",
        href: "/assureur/statistiques",
        icon: "BarChart3",
      },
    ],
  },

  pharmacien: {
    role: "pharmacien",
    label: "Espace Pharmacien",
    color: "portal-pharmacien",
    gradient: "portal-gradient-pharmacien",
    icon: "Pill",
    navItems: [
      {
        label: "Tableau de bord",
        href: "/pharmacien",
        icon: "LayoutDashboard",
      },
      {
        label: "Ordonnances",
        href: "/pharmacien/ordonnances",
        icon: "ClipboardList",
      },
      { label: "Stock", href: "/pharmacien/stock", icon: "Boxes" },
      {
        label: "Tiers payant",
        href: "/pharmacien/tiers-payant",
        icon: "Receipt",
      },
      { label: "Reçus", href: "/pharmacien/recus", icon: "FileText" },
      { label: "Caisse", href: "/pharmacien/caisse", icon: "CreditCard" },
      {
        label: "Historique caisse",
        href: "/pharmacien/caisse/historique",
        icon: "FileText",
      },
    ],
  },

  entreprise: {
    role: "entreprise",
    label: "Espace Entreprise",
    color: "portal-entreprise",
    gradient: "portal-gradient-entreprise",
    icon: "Briefcase",
    navItems: [
      {
        label: "Tableau de bord",
        href: "/entreprise",
        icon: "LayoutDashboard",
      },
      { label: "Employés", href: "/entreprise/employes", icon: "Users" },
      {
        label: "Contrat collectif",
        href: "/entreprise/contrat",
        icon: "FileText",
      },
      {
        label: "Cotisations",
        href: "/entreprise/cotisations",
        icon: "CreditCard",
      },
      {
        label: "Statistiques santé",
        href: "/entreprise/statistiques",
        icon: "BarChart3",
      },
      { label: "Demandes", href: "/entreprise/demandes", icon: "Inbox" },
    ],
  },

  patient_libre: {
    role: "patient_libre",
    label: "Espace Patient Libre",
    color: "portal-patient-libre",
    gradient: "portal-gradient-patient-libre",
    icon: "UserCircle",
    navItems: [
      {
        label: "Tableau de bord",
        href: "/patient-libre",
        icon: "LayoutDashboard",
      },
      {
        label: "Profil / paramètres",
        href: "/patient-libre/profil",
        icon: "Settings",
      },
      {
        label: "Mon DMP",
        href: "/patient-libre/dmp",
        icon: "Heart",
      },
      {
        label: "Confidentialité DMP",
        href: "/patient-libre/confidentialite",
        icon: "Lock",
      },
      {
        label: "Journal DMP",
        href: "/patient-libre/journal-dmp",
        icon: "ShieldCheck",
      },
      {
        label: "Documents médicaux",
        href: "/patient-libre/documents",
        icon: "FolderOpen",
      },
      {
        label: "Consultations",
        href: "/patient-libre/consultations",
        icon: "Stethoscope",
      },

      {
        label: "Téléconsultations",
        href: "/patient-libre/teleconsultations",
        icon: "Video",
      },
      {
        label: "Mes rendez-vous",
        href: "/patient-libre/mes-rendez-vous",
        icon: "CalendarDays",
      },
      {
        label: "Ordonnances",
        href: "/patient-libre/ordonnances",
        icon: "ClipboardList",
      },
      {
        label: "Paiements & portefeuille",
        href: "/patient-libre/paiements",
        icon: "Wallet",
      },
      {
        label: "Historique global",
        href: "/patient-libre/historique",
        icon: "History",
      },
      {
        label: "Assurance",
        href: "/patient-libre/assurance",
        icon: "ShieldPlus",
      },
    ],
  },

  admin_organisation: {
    role: "admin_organisation",
    label: "Espace Administration",
    color: "text-slate-600",
    gradient: "from-slate-500 to-slate-700",
    icon: "ShieldCheck",
    navItems: [
      {
        label: "Dashboard",
        href: "/admin-organisation",
        icon: "LayoutDashboard",
      },
      {
        label: "Utilisateurs",
        href: "/admin-organisation/utilisateurs",
        icon: "Users",
      },
      {
        label: "Validations",
        href: "/admin-organisation/validations",
        icon: "ShieldCheck",
      },
      {
        label: "Organisation",
        href: "/admin-organisation/organisation",
        icon: "Building2",
      },
      {
        label: "Paramètres",
        href: "/admin-organisation/parametres",
        icon: "Settings",
      },
      {
        label: "Abonnement",
        href: "/admin-organisation/abonnement",
        icon: "CreditCard",
      },
      {
        label: "Journal",
        href: "/admin-organisation/journal",
        icon: "History",
      },
    ],
  },

  super_admin: {
    role: "super_admin",
    label: "Espace Super Admin",
    color: "text-slate-600",
    gradient: "from-slate-500 to-slate-700",
    icon: "ShieldCheck",
    navItems: [
      {
        label: "Validation globale",
        href: "/admin",
        icon: "ShieldPlus",
      },
    ],
  },
};

export const APP_NAME = "WELIYA";
export const APP_DESCRIPTION = "Plateforme digitale d'assurance santé";
export const APP_TAGLINE = "Votre santé, simplifiée.";

export const MOBILE_MONEY_OPERATORS = [
  { id: "orange_money", label: "Orange Money", color: "#FF6600" },
  { id: "wave", label: "Wave", color: "#1DC4E9" },
  { id: "free_money", label: "Free Money", color: "#D4002A" },
] as const;

export const INSURANCE_TYPES = [
  { id: "cmu", label: "CMU (Couverture Maladie Universelle)" },
  { id: "mutuelle", label: "Mutuelle de santé" },
  { id: "privee", label: "Assurance privée" },
] as const;
export function getDashboardPathByUser(user: any) {
  if (
    user.role === "medecin" &&
    user.typeCompte === "libre" &&
    user.modeExercice === "independant"
  ) {
    return "/medecin-libre";
  }

  if (user.role === "medecin") return "/medecin";
  if (user.role === "assure") return "/assure";
  if (user.role === "assureur") return "/assureur";
  if (user.role === "pharmacien") return "/pharmacien";
  if (user.role === "entreprise") return "/entreprise";
  if (user.role === "patient_libre") return "/patient-libre";
  if (user.role === "admin_organisation") return "/admin-organisation";
  if (user.role === "super_admin") return "/admin";

  return "/auth/login";
}
