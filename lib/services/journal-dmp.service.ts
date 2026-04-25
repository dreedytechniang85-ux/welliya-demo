import { ID } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

interface LogLectureDMPParams {
  patientId: string;
  utilisateurId: string;
  utilisateurNom: string;
  roleUtilisateur: string;
  organisationId?: string | null;
  details?: string;
}

export async function logLectureDMP({
  patientId,
  utilisateurId,
  utilisateurNom,
  roleUtilisateur,
  organisationId = null,
  details,
}: LogLectureDMPParams) {
  try {
    await databases.createDocument(
      DB_ID,
      COLLECTIONS.JOURNAL_ACCES_DMP,
      ID.unique(),
      {
        organisationId,
        patientId,
        utilisateurId,
        utilisateurNom,
        roleUtilisateur,
        action: "lecture",
        ressource: "dossier_medical",
        dateAction: new Date().toISOString(),
        details: details || "Consultation du DMP par un professionnel de santé",
      },
    );
  } catch (error) {
    console.error("Erreur journalisation lecture DMP :", error);
  }
}
