import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

export interface DossierMedicalItem {
  $id: string;
  assureId?: string;
  patientId?: string;
  groupeSanguin?: string;
  allergies?: string;
  maladiesChroniques?: string;
  traitementsEnCours?: string;
  contactUrgenceNom?: string;
  contactUrgenceTelephone?: string;
  medecinTraitantId?: string | null;
}

export interface AntecedentItem {
  $id: string;
  assureId?: string;
  patientId?: string;
  type?: string;
  description?: string;
  date?: string;
  actif?: boolean;
}

export interface ConsultationItem {
  $id: string;
  assureId?: string;
  medecinId?: string;
  patientNom?: string;
  date?: string;
  type?: string;
  motif?: string;
  diagnostic?: string;
  notes?: string;
  statut?: string;
  montant?: number;
}

export interface OrdonnanceItem {
  $id: string;
  assureId?: string;
  consultationId?: string;
  medecinId?: string;
  medecinNom?: string;
  patientNom?: string;
  date?: string;
  medicaments?: string;
  statut?: string;
  statutPaiement?: string;
  montantTotal?: number;
  consultationMotif?: string;
  consultationDiagnostic?: string;
}

export interface DocumentMedicalItem {
  $id: string;
  patientId?: string;
  organisationId?: string | null;
  titre?: string;
  nom?: string;
  typeDocument?: string;
  type?: string;
  description?: string;
  fileId?: string;
  fileUrl?: string;
  url?: string;
  dateCreation?: string;
  dateUpload?: string;
  createdBy?: string;
  createdByRole?: string;
}

export interface DMPResponse {
  dossier: DossierMedicalItem | null;
  consultations: ConsultationItem[];
  ordonnances: OrdonnanceItem[];
  antecedents: AntecedentItem[];
  documents: DocumentMedicalItem[];
}

export async function getDMP(userId: string): Promise<DMPResponse> {
  const [
    dossierRes,
    consultationsRes,
    ordonnancesRes,
    antecedentsRes,
    documentsRes,
  ] = await Promise.all([
    databases.listDocuments(DB_ID, COLLECTIONS.DOSSIERS_MEDICAUX, [
      Query.equal("patientId", userId),
    ]),

    databases.listDocuments(DB_ID, COLLECTIONS.CONSULTATIONS, [
      Query.equal("assureId", userId),
      Query.orderDesc("date"),
    ]),

    databases.listDocuments(DB_ID, COLLECTIONS.ORDONNANCES, [
      Query.equal("assureId", userId),
      Query.orderDesc("date"),
    ]),

    databases.listDocuments(DB_ID, "antecedents", [
      Query.equal("assureId", userId),
      Query.orderDesc("date"),
    ]),

    databases.listDocuments(DB_ID, COLLECTIONS.DOCUMENTS_MEDICAUX, [
      Query.equal("patientId", userId),
      Query.orderDesc("dateCreation"),
    ]),
  ]);

  return {
    dossier: (dossierRes.documents[0] as unknown as DossierMedicalItem) || null,
    consultations: consultationsRes.documents as unknown as ConsultationItem[],
    ordonnances: ordonnancesRes.documents as unknown as OrdonnanceItem[],
    antecedents: antecedentsRes.documents as unknown as AntecedentItem[],
    documents: documentsRes.documents as unknown as DocumentMedicalItem[],
  };
}
