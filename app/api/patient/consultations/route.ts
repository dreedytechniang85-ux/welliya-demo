import { NextRequest, NextResponse } from "next/server";
import { ID, Query } from "node-appwrite";
import {
  COLLECTIONS,
  buildPermissions,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET() {
  try {
    const { account, databases } = await createSessionClient();
    const me = await account.get();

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

    const [medecinsResult, consultationsResult] = await Promise.all([
      databases.listDocuments(databaseId, COLLECTIONS.USERS, [
        Query.equal("role", "medecin"),
        Query.equal("actif", true),
        Query.orderAsc("nom"),
      ]),
      databases.listDocuments(databaseId, COLLECTIONS.CONSULTATIONS, [
        Query.equal("assureId", me.$id),
        Query.orderDesc("date"),
      ]),
    ]);

    const medecins = medecinsResult.documents.map((doc) => ({
      id: doc.$id,
      prenom: doc.prenom ?? "",
      nom: doc.nom ?? "",
      email: doc.email ?? "",
      telephone: doc.telephone ?? "",
    }));

    const consultations = consultationsResult.documents.map((doc) => ({
      id: doc.$id,
      medecinId: doc.medecinId ?? "",
      patientNom: doc.patientNom ?? "",
      date: doc.date ?? "",
      type: doc.type ?? "",
      motif: doc.motif ?? "",
      diagnostic: doc.diagnostic ?? "",
      notes: doc.notes ?? "",
      statut: doc.statut ?? "en_attente",
      montant: doc.montant ?? 0,
    }));

    return NextResponse.json({
      medecins,
      consultations,
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/consultations :", error);
    return NextResponse.json(
      { error: "Impossible de charger les consultations." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { account, databases } = await createSessionClient();
    const me = await account.get();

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
    const type = cleanString(body.type);
    const motif = cleanString(body.motif);

    if (!medecinId || !date || !type || !motif) {
      return NextResponse.json(
        { error: "Veuillez remplir tous les champs obligatoires." },
        { status: 400 },
      );
    }

    if (type !== "presentiel" && type !== "teleconsultation") {
      return NextResponse.json(
        { error: "Type de consultation invalide." },
        { status: 400 },
      );
    }

    const montant = type === "teleconsultation" ? 7500 : 10000;
    const patientNom = `${userDoc.prenom ?? ""} ${userDoc.nom ?? ""}`.trim();

    const consultation = await databases.createDocument(
      databaseId,
      COLLECTIONS.CONSULTATIONS,
      ID.unique(),
      {
        organisationId: null,
        medecinId,
        assureId: me.$id,
        patientNom,
        date,
        type,
        motif,
        diagnostic: "",
        notes: "",
        statut: "en_attente",
        montant,
      },
      buildPermissions(me.$id),
    );

    return NextResponse.json(
      {
        success: true,
        consultation: {
          id: consultation.$id,
          medecinId: consultation.medecinId,
          patientNom: consultation.patientNom,
          date: consultation.date,
          type: consultation.type,
          motif: consultation.motif,
          diagnostic: consultation.diagnostic,
          notes: consultation.notes,
          statut: consultation.statut,
          montant: consultation.montant,
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Erreur POST /api/patient/consultations :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de créer la consultation." },
      { status: 500 },
    );
  }
}
