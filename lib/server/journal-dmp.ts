import { ID } from "node-appwrite";
import {
  COLLECTIONS,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";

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

type LogJournalDMPParams = {
  patientId: string;
  utilisateurId: string;
  utilisateurNom: string;
  roleUtilisateur: string;
  action: ActionJournalDMP;
  ressource: RessourceJournalDMP;
  ressourceId?: string | null;
  details?: string;
};

export async function logJournalDMP(params: LogJournalDMPParams) {
  try {
    const { databases } = createAdminClient();

    await databases.createDocument(
      databaseId,
      COLLECTIONS.JOURNAL_ACCES_DMP,
      ID.unique(),
      {
        patientId: params.patientId,
        utilisateurId: params.utilisateurId,
        utilisateurNom: params.utilisateurNom,
        roleUtilisateur: params.roleUtilisateur,
        action: params.action,
        ressource: params.ressource,
        ressourceId: params.ressourceId ?? "",
        dateAction: new Date().toISOString(),
        details: params.details ?? "",
      },
    );
  } catch (error) {
    console.error("Erreur logJournalDMP :", error);
  }
}
