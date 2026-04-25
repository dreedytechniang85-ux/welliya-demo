import { NextRequest, NextResponse } from "next/server";
import { ID, Query } from "node-appwrite";
import {
  COLLECTIONS,
  buildPermissions,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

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

    const [medecinsResult, teleconsultationsResult] = await Promise.all([
      databases.listDocuments(databaseId, COLLECTIONS.USERS, [
        Query.equal("role", "medecin"),
        Query.equal("actif", true),
        Query.orderAsc("nom"),
      ]),
      databases.listDocuments(databaseId, COLLECTIONS.CONSULTATIONS, [
        Query.equal("assureId", me.$id),
        Query.equal("type", "teleconsultation"),
        Query.orderDesc("date"),
      ]),
    ]);

    const medecins = medecinsResult.documents.map((doc) => ({
      id: doc.$id,
      prenom: doc.prenom ?? "",
      nom: doc.nom ?? "",
      email: doc.email ?? "",
      telephone: doc.telephone ?? "",
      specialite: doc.specialite ?? "",
    }));

    const teleconsultations = teleconsultationsResult.documents.map((doc) => ({
      id: doc.$id,
      medecinId: doc.medecinId ?? "",
      patientNom: doc.patientNom ?? "",
      date: doc.date ?? "",
      type: doc.type ?? "",
      motif: doc.motif ?? "",
      diagnostic: doc.diagnostic ?? "",
      notes: doc.notes ?? "",
      statut: doc.statut ?? "en_attente",
      montant: doc.montant ?? 7500,
      lienVisio: doc.lienVisio ?? "",
    }));

    return NextResponse.json({
      medecins,
      teleconsultations,
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/teleconsultations :", error);
    return NextResponse.json(
      { error: "Impossible de charger les téléconsultations." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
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

    const body = await req.json();

    const medecinId = cleanString(body.medecinId);
    const date = cleanString(body.date);
    const motif = cleanString(body.motif);

    if (!medecinId || !date || !motif) {
      return NextResponse.json(
        { error: "Veuillez remplir tous les champs obligatoires." },
        { status: 400 },
      );
    }

    const patientNom = `${userDoc.prenom ?? ""} ${userDoc.nom ?? ""}`.trim();

    const teleconsultation = await databases.createDocument(
      databaseId,
      COLLECTIONS.CONSULTATIONS,
      ID.unique(),
      {
        organisationId: null,
        medecinId,
        assureId: me.$id,
        patientNom,
        date,
        type: "teleconsultation",
        motif,
        diagnostic: "",
        notes: "",
        statut: "en_attente",
        montant: 7500,
        lienVisio: "",
      },
      buildPermissions(me.$id),
    );

    return NextResponse.json(
      {
        success: true,
        teleconsultation: {
          id: teleconsultation.$id,
          medecinId: teleconsultation.medecinId,
          patientNom: teleconsultation.patientNom,
          date: teleconsultation.date,
          type: teleconsultation.type,
          motif: teleconsultation.motif,
          diagnostic: teleconsultation.diagnostic,
          notes: teleconsultation.notes,
          statut: teleconsultation.statut,
          montant: teleconsultation.montant,
          lienVisio: teleconsultation.lienVisio ?? "",
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Erreur POST /api/patient/teleconsultations :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de créer la téléconsultation." },
      { status: 500 },
    );
  }
}
