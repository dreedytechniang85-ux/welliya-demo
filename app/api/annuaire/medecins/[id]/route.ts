import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { error: "ID du médecin requis." },
        { status: 400 },
      );
    }

    const { databases } = createAdminClient();

    // 🔍 Récupérer le médecin
    const doc = await databases.getDocument(databaseId, COLLECTIONS.USERS, id);

    // 🔒 Sécurité : vérifier qu'il est bien publiable
    if (
      doc.role !== "medecin" ||
      doc.actif !== true ||
      doc.statutValidation !== "valide" ||
      doc.visibleAnnuaire !== true
    ) {
      return NextResponse.json(
        { error: "Médecin non disponible dans l’annuaire." },
        { status: 404 },
      );
    }

    // 🎯 Format des données envoyées au frontend
    const medecin = {
      id: doc.$id,

      prenom: doc.prenom,
      nom: doc.nom,

      email: doc.email || null,
      telephone: doc.telephone || null,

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
    };

    return NextResponse.json({ medecin });
  } catch (error: any) {
    console.error("ERREUR DETAIL MEDECIN:", error);

    return NextResponse.json(
      {
        error: error?.message || "Erreur lors de la récupération du médecin.",
      },
      { status: 500 },
    );
  }
}
