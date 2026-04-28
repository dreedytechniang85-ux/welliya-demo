// ============================================
// WELIYA - Types principaux (VERSION SAAS V1)
// ============================================

// --------------------------------------------
// ORGANISATIONS
// --------------------------------------------
export type OrganisationType =
  | "clinique"
  | "hopital"
  | "pharmacie"
  | "assureur"
  | "entreprise";

export interface Organisation {
  id: string;
  nom: string;
  typeOrganisation: OrganisationType;
  email?: string;
  telephone?: string;
  adresse?: string;
  actif: boolean;
  dateCreation: string;
  ownerUserId?: string;
  plan?: "starter" | "pro" | "enterprise";
  statutValidation?: "en_attente" | "valide" | "rejete";
  commentaireValidation?: string;
  validatedBy?: string | null;
  dateValidation?: string | null;
}

// --------------------------------------------
// ROLES
// --------------------------------------------
export type UserRole =
  | "assure"
  | "medecin"
  | "assureur"
  | "pharmacien"
  | "entreprise"
  | "patient_libre"
  | "admin_organisation"
  | "super_admin";

// --------------------------------------------
// UTILISATEURS
// --------------------------------------------
export type TypeCompte = "libre" | "organisationnel";
export type ModeExercice = "independant" | "organisation";

export interface User {
  id: string;
  email: string;
  telephone: string;
  prenom: string;
  nom: string;
  role: UserRole;
  avatar?: string;
  dateCreation: string;
  actif: boolean;

  // rattachement organisationnel
  organisationId?: string | null;
  isOwner?: boolean;

  // validation
  statutValidation?: "en_attente" | "valide" | "rejete";
  commentaireValidation?: string;
  validatedBy?: string | null;
  dateValidation?: string | null;

  // nouveau
  typeCompte: TypeCompte;
  modeExercice?: ModeExercice | null;

  // utile pour les professionnels
  peutExercerEnIndependant?: boolean;
  visibleAnnuaire?: boolean;

  specialite?: string;
  numeroOrdre?: string;
  etablissement?: string;
  adresseCabinet?: string;
  bio?: string;
  teleconsultationActive?: boolean;
  tarifConsultation?: number;
  tarifTeleconsultation?: number;

  // trace fonctionnelle
  creeParOrganisationId?: string | null;
  creeParUserId?: string | null;
}

// --------------------------------------------
// PROFILS
// --------------------------------------------
export interface Assure extends User {
  role: "assure";
  dateNaissance: string;
  adresse: string;
  numeroCNI: string;
}

export interface Medecin extends User {
  role: "medecin";
  specialite: string;
  numeroOrdre: string;
  etablissement: string;
  teleconsultationActive: boolean;
  tarifConsultation: number;
  tarifTeleconsultation: number;
}

export interface Assureur extends User {
  role: "assureur";
  societe: string;
  numeroAgrement: string;
  typeAssurance: TypeAssurance[];
}

export interface Pharmacien extends User {
  role: "pharmacien";
  pharmacie: string;
  numeroPharmacie: string;
  adressePharmacie: string;
}

export interface Entreprise extends User {
  role: "entreprise";
  raisonSociale: string;
  ninea: string;
  secteurActivite: string;
  nombreEmployes: number;
  adresseSiege: string;
  responsableRH: string;
  telephoneRH: string;
}

export interface PatientLibre extends User {
  role: "patient_libre";
  dateNaissance: string;
  adresse: string;
  numeroCNI: string;
  soldePortefeuille: number;
}

// --------------------------------------------
// ASSURANCE
// --------------------------------------------
export type TypeAssurance = "cmu" | "mutuelle" | "privee";

export type StatutContrat = "actif" | "suspendu" | "expire" | "resilie";
export type MedicamentTextField = "nom" | "dosage" | "posologie" | "duree";
export type StatutPaiementPrime = "a_jour" | "en_retard" | "suspendu";

export interface Contrat {
  id: string;
  organisationId?: string | null;
  assureId: string;
  assureurId: string;
  typeAssurance: TypeAssurance;
  statut: StatutContrat;
  dateDebut: string;
  dateFin: string;
  prime: number;
  tauxCouverture?: number;
  // Nouveaux champs
  produitId?: string | null;
  numeroContrat?: string;

  plafondAnnuel?: number;
  plafondParActe?: number;
  consommationAnnuelle?: number;
  statutPaiementPrime?: StatutPaiementPrime;
}

// --------------------------------------------
// PAIEMENTS
// --------------------------------------------
export type OperateurMobileMoney = "orange_money" | "wave" | "free_money";

export type StatutPaiement = "en_attente" | "confirme" | "echoue" | "rembourse";

export interface Paiement {
  id: string;
  organisationId?: string | null;
  ordonnanceId?: string;
  assureId?: string;
  montant: number;
  devise: "XOF";
  operateur: OperateurMobileMoney;
  telephone: string;
  statut: StatutPaiement;
  reference: string;
  dateCreation: string;
  dateConfirmation?: string;
}

// --------------------------------------------
// DMP
// --------------------------------------------
export interface DossierMedical {
  id: string;
  organisationId?: string | null;
  patientId: string;
  groupeSanguin?: string;
  allergies?: string;
  maladiesChroniques?: string;
  traitementsEnCours?: string;
  contactUrgenceNom?: string;
  contactUrgenceTelephone?: string;
  medecinTraitantId?: string | null;
  dateCreation: string;
  dateMiseAJour?: string;
}

export interface AntecedentMedical {
  id: string;
  organisationId?: string | null;
  assureId: string;
  type: "maladie" | "chirurgie" | "allergie" | "familial";
  description: string;
  date: string;
  actif: boolean;
}
// --------------------------------------------
// CONFIDENTIALITÉ / ACCÈS DMP
// --------------------------------------------
export type ProfessionnelDMP = "medecin" | "pharmacien" | "assureur";

export type NiveauAccesDMP = "complet" | "limite" | "ordonnance_seulement";

export type StatutAccesDMP = "actif" | "revoque" | "expire";

export interface AccesDMP {
  id: string;
  organisationId?: string | null;
  patientId: string;
  professionnelId: string;
  professionnelNom: string;
  professionnelRole: ProfessionnelDMP;
  niveauAcces: NiveauAccesDMP;
  statut: StatutAccesDMP;
  dateDebut: string;
  dateFin?: string;
  accordePar: string;
  dateCreation: string;
}

// --------------------------------------------
// JOURNAL D'ACCÈS DMP
// --------------------------------------------
export type ActionJournalDMP =
  | "lecture"
  | "modification"
  | "telechargement"
  | "partage"
  | "revocation";

export type RessourceJournalDMP =
  | "dossier_medical"
  | "document_medical"
  | "ordonnance"
  | "consultation"
  | "acces_dmp";

export interface JournalAccesDMP {
  id: string;
  organisationId?: string | null;
  patientId: string;
  utilisateurId: string;
  utilisateurNom: string;
  roleUtilisateur: UserRole | "systeme";
  action: ActionJournalDMP;
  ressource: RessourceJournalDMP;
  ressourceId?: string;
  dateAction: string;
  details?: string;
}

// --------------------------------------------
// CONSULTATIONS
// --------------------------------------------
export interface Consultation {
  id: string;
  organisationId?: string | null;
  medecinId: string;
  assureId: string;
  patientNom?: string;
  date: string;
  type: "presentiel" | "teleconsultation";
  motif: string;
  diagnostic: string;
  notes: string;
  statut?: string;
  montant?: number;
}

// --------------------------------------------
// ORDONNANCES
// --------------------------------------------
export type StatutOrdonnance = "emise" | "en_cours" | "dispensee" | "expiree";

export interface Ordonnance {
  id: string;
  organisationId?: string | null;
  consultationId: string;
  medecinId: string;
  medecinNom?: string;
  assureId: string;
  patientNom?: string;
  pharmacienId?: string;
  assureurId?: string;
  date: string;
  dateDispensation?: string;
  medicaments: string;
  statut: StatutOrdonnance;
  statutPaiement?: "facture" | "paye" | "en_attente";
  montantTotal?: number;
  consultationMotif?: string;
  consultationDiagnostic?: string;
}

// --------------------------------------------
// STOCK
// --------------------------------------------
export interface StockMedicament {
  id: string;
  organisationId?: string | null;
  nom: string;
  dosage: string;
  quantite: number;
  seuilAlerte: number;
  prixUnitaire: number;
}
export type TypeMouvementStock =
  | "entree"
  | "sortie"
  | "ajustement"
  | "dispensation";

export interface MouvementStock {
  id: string;
  organisationId?: string | null;
  stockId: string;
  nomMedicament: string;
  dosage: string;
  typeMouvement: TypeMouvementStock;
  quantite: number;
  quantiteAvant: number;
  quantiteApres: number;
  date: string;
  utilisateurId: string;
  ordonnanceId?: string | null;
  motif?: string;
}
// --------------------------------------------
// TIERS PAYANT
// --------------------------------------------

export type StatutFactureTiersPayant =
  | "brouillon"
  | "emise"
  | "envoyee_assureur"
  | "validee"
  | "rejetee"
  | "payee_partiellement"
  | "payee";

export type StatutPriseEnCharge =
  | "en_attente"
  | "en_etude"
  | "acceptee"
  | "rejetee"
  | "partiellement_acceptee"
  | "remboursee";

export type TypePayeur = "patient" | "assureur";

export type ModeReglement =
  | "especes"
  | "wave"
  | "orange_money"
  | "free_money"
  | "virement"
  | "cheque";

export interface CouvertureOrdonnance {
  contratId?: string | null;
  assureurId?: string | null;
  typeAssurance?: TypeAssurance;
  contratStatut: "trouve" | "introuvable" | "inactif" | "expire";
  tauxCouverture: number;
  montantTotal: number;
  montantCouvert: number;
  montantPatient: number;
  tiersPayantApplicable: boolean;
  motifBlocage?: string;
}

export interface FactureTiersPayant {
  id?: string;
  $id: string;
  organisationId?: string | null;
  ordonnanceId: string;
  consultationId?: string;
  assureId: string;
  patientNom?: string;
  pharmacienId: string;
  assureurId?: string | null;
  contratId?: string | null;
  montantTotal: number;
  tauxCouverture: number;
  montantCouvert: number;
  montantPatient: number;
  montantPayePatient?: number;
  montantPayeAssureur?: number;
  soldePatient?: number;
  soldeAssureur?: number;
  statut: StatutFactureTiersPayant;
  dateCreation: string;
  dateValidation?: string;
  datePaiement?: string;
  motifRejet?: string;
}

export interface PriseEnCharge {
  id: string;
  organisationId?: string | null;
  factureId: string;
  ordonnanceId: string;
  assureId: string;
  patientNom?: string;
  assureurId: string;
  contratId?: string | null;
  tauxCouverture: number;
  montantDemande: number;
  montantValide?: number;
  montantRejete?: number;
  statut: StatutPriseEnCharge;
  commentaire?: string;
  dateCreation: string;
  dateTraitement?: string;
  traitePar?: string;
}

export interface ReglementTiersPayant {
  id: string;
  organisationId?: string | null;
  factureId: string;
  ordonnanceId?: string;
  payeur: TypePayeur;
  montant: number;
  modePaiement?: ModeReglement;
  reference?: string;
  datePaiement: string;
  utilisateurId: string;
  commentaire?: string;
}
export interface RecuPaiement {
  id: string;
  organisationId?: string | null;
  factureId: string;
  ordonnanceId?: string;
  reglementId: string;
  numeroRecu: string;
  patientNom?: string;
  assureId?: string;
  montantPaye: number;
  modePaiement?: ModeReglement;
  reference?: string;
  datePaiement: string;
  soldeRestant?: number;
  commentaire?: string;
  pdfUrl?: string;
  utilisateurId: string;
}
export type TypeMouvementCaisse = "encaissement" | "decaissement";

export interface JournalCaisse {
  id: string;
  organisationId?: string | null;
  sessionCaisseId?: string;
  factureId?: string;
  ordonnanceId?: string;
  reglementId?: string;
  recuId?: string;
  typeMouvement: TypeMouvementCaisse;
  libelle: string;
  montant: number;
  modePaiement?: ModeReglement;
  reference?: string;
  dateOperation: string;
  utilisateurId: string;
  patientNom?: string;
  assureId?: string;
  commentaire?: string;
}
export type StatutSessionCaisse = "ouverte" | "cloturee";

export interface SessionCaisse {
  id: string;
  organisationId?: string | null;
  utilisateurId: string;
  dateOuverture: string;
  dateCloture?: string;
  montantInitial: number;
  totalEncaisseTheorique?: number;
  totalDecaisseTheorique?: number;
  soldeTheorique?: number;
  montantPhysiqueCloture?: number;
  ecartCaisse?: number;
  statut: StatutSessionCaisse;
  commentaireOuverture?: string;
  commentaireCloture?: string;
}

// --------------------------------------------
// MEDICAMENT (frontend)
// --------------------------------------------
export type MedicamentField =
  | "nom"
  | "dosage"
  | "posologie"
  | "duree"
  | "quantite";

export interface Medicament {
  nom: string;
  dosage: string;
  posologie: string;
  duree: string;
  quantite: number;
}

// --------------------------------------------
// NAVIGATION
// --------------------------------------------
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: number;
}

export interface PortalConfig {
  role: UserRole;
  label: string;
  color: string;
  gradient: string;
  icon: string;
  navItems: NavItem[];
}
