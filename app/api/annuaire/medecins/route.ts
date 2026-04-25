import { NextResponse } from "next/server";
import { Query } from "node-appwrite";
import {
  COLLECTIONS,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";

export async function GET() {
  try {
    const { databases } = createAdminClient();

    const res = await databases.listDocuments(databaseId, COLLECTIONS.USERS, [
      Query.equal("role", "medecin"),
      Query.equal("actif", true),
      Query.equal("statutValidation", "valide"),
      Query.equal("visibleAnnuaire", true),
      Query.orderAsc("nom"),
    ]);

    const medecins = res.documents.map((doc: any) => ({
      id: doc.$id,
      prenom: doc.prenom,
      nom: doc.nom,
      email: doc.email,
      telephone: doc.telephone,
      specialite: doc.specialite || "Médecine générale",
      numeroOrdre: doc.numeroOrdre || "",
      etablissement: doc.etablissement || "",
      adresseCabinet: doc.adresseCabinet || "",
      bio: doc.bio || "",
      teleconsultationActive: Boolean(doc.teleconsultationActive),
      tarifConsultation: Number(doc.tarifConsultation || 0),
      tarifTeleconsultation: Number(doc.tarifTeleconsultation || 0),
      typeCompte: doc.typeCompte || null,
      modeExercice: doc.modeExercice || null,
    }));

    return NextResponse.json({ medecins });
  } catch (error: any) {
    console.error("ERREUR ANNUAIRE MEDECINS:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur chargement annuaire médecins." },
      { status: 500 },
    );
  }
}
