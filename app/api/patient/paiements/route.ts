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

function generateReference(prefix = "PAY") {
  const now = Date.now();
  const random = Math.floor(Math.random() * 100000);
  return `${prefix}-${now}-${random}`;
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

    const paiementsResult = await databases.listDocuments(
      databaseId,
      COLLECTIONS.PAIEMENTS,
      [Query.equal("assureId", me.$id), Query.orderDesc("dateCreation")],
    );

    const paiements = paiementsResult.documents.map((doc) => ({
      id: doc.$id,
      ordonnanceId: doc.ordonnanceId ?? "",
      assureId: doc.assureId ?? "",
      montant: doc.montant ?? 0,
      devise: doc.devise ?? "XOF",
      operateur: doc.operateur ?? "",
      telephone: doc.telephone ?? "",
      statut: doc.statut ?? "en_attente",
      reference: doc.reference ?? "",
      dateCreation: doc.dateCreation ?? "",
      dateConfirmation: doc.dateConfirmation ?? "",
    }));

    const totalConfirme = paiements
      .filter((p) => p.statut === "confirme")
      .reduce((sum, p) => sum + Number(p.montant || 0), 0);

    const totalEnAttente = paiements
      .filter((p) => p.statut === "en_attente")
      .reduce((sum, p) => sum + Number(p.montant || 0), 0);

    const totalEchoue = paiements
      .filter((p) => p.statut === "echoue")
      .reduce((sum, p) => sum + Number(p.montant || 0), 0);

    return NextResponse.json({
      solde: totalConfirme,
      stats: {
        totalTransactions: paiements.length,
        totalConfirme,
        totalEnAttente,
        totalEchoue,
      },
      paiements,
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/paiements :", error);
    return NextResponse.json(
      { error: "Impossible de charger les paiements." },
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

    const montant = Number(body.montant || 0);
    const operateur = cleanString(body.operateur);
    const telephone = cleanString(body.telephone);

    if (!montant || montant <= 0) {
      return NextResponse.json({ error: "Montant invalide." }, { status: 400 });
    }

    if (!operateur) {
      return NextResponse.json(
        { error: "Veuillez choisir un opérateur." },
        { status: 400 },
      );
    }

    if (!telephone) {
      return NextResponse.json(
        { error: "Veuillez renseigner le téléphone." },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const reference = generateReference("WELIYA");

    const paiement = await databases.createDocument(
      databaseId,
      COLLECTIONS.PAIEMENTS,
      ID.unique(),
      {
        ordonnanceId: null,
        assureId: me.$id,
        montant,
        devise: "XOF",
        operateur,
        telephone,
        statut: "confirme",
        reference,
        dateCreation: now,
        dateConfirmation: now,
      },
      buildPermissions(me.$id),
    );

    return NextResponse.json(
      {
        success: true,
        paiement: {
          id: paiement.$id,
          ordonnanceId: paiement.ordonnanceId ?? "",
          assureId: paiement.assureId ?? "",
          montant: paiement.montant ?? 0,
          devise: paiement.devise ?? "XOF",
          operateur: paiement.operateur ?? "",
          telephone: paiement.telephone ?? "",
          statut: paiement.statut ?? "confirme",
          reference: paiement.reference ?? "",
          dateCreation: paiement.dateCreation ?? "",
          dateConfirmation: paiement.dateConfirmation ?? "",
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Erreur POST /api/patient/paiements :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible d'enregistrer le paiement." },
      { status: 500 },
    );
  }
}
