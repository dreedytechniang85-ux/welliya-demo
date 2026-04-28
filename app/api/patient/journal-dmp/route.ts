import { NextResponse } from "next/server";
import { Query } from "node-appwrite";
import {
  COLLECTIONS,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const { account } = await createSessionClient();
    const me = await account.get();

    const { databases } = createAdminClient();

    const userDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      me.$id,
    );

    if (!userDoc || userDoc.role !== "patient_libre") {
      return NextResponse.json(
        { error: "Accès non autorisé." },
        { status: 403 },
      );
    }

    const result = await databases.listDocuments(
      databaseId,
      COLLECTIONS.JOURNAL_ACCES_DMP,
      [Query.equal("patientId", me.$id), Query.orderDesc("dateAction")],
    );

    const items = result.documents.map((doc) => ({
      id: doc.$id,
      patientId: doc.patientId ?? "",
      utilisateurId: doc.utilisateurId ?? "",
      utilisateurNom: doc.utilisateurNom ?? "",
      roleUtilisateur: doc.roleUtilisateur ?? "",
      action: doc.action ?? "",
      ressource: doc.ressource ?? "",
      ressourceId: doc.ressourceId ?? "",
      dateAction: doc.dateAction ?? "",
      details: doc.details ?? "",
    }));

    return NextResponse.json({ items });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/journal-dmp :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de charger le journal d'accès." },
      { status: 500 },
    );
  }
}
