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

function addOneYear(date: string) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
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

    const contratsResult = await databases.listDocuments(
      databaseId,
      COLLECTIONS.CONTRATS,
      [Query.equal("assureId", me.$id), Query.orderDesc("dateDebut")],
    );

    const contrats = contratsResult.documents.map((doc) => ({
      id: doc.$id,
      assureId: doc.assureId ?? "",
      assureurId: doc.assureurId ?? "",
      typeAssurance: doc.typeAssurance ?? "",
      statut: doc.statut ?? "",
      dateDebut: doc.dateDebut ?? "",
      dateFin: doc.dateFin ?? "",
      prime: doc.prime ?? 0,
      tauxCouverture: doc.tauxCouverture ?? 0,
      organisationId: doc.organisationId ?? null,
    }));

    const offres = [
      {
        id: "cmu",
        label: "CMU",
        description:
          "Couverture de base pour réduire fortement le coût des soins essentiels.",
        prime: 5000,
        tauxCouverture: 80,
      },
      {
        id: "mutuelle",
        label: "Mutuelle de santé",
        description:
          "Couverture intermédiaire avec meilleure prise en charge des consultations et analyses.",
        prime: 12000,
        tauxCouverture: 70,
      },
      {
        id: "privee",
        label: "Assurance privée",
        description:
          "Couverture plus large avec options avancées sur hospitalisation, spécialistes et pharmacie.",
        prime: 25000,
        tauxCouverture: 85,
      },
    ];

    return NextResponse.json({
      offres,
      contrats,
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/assurance :", error);
    return NextResponse.json(
      {
        error:
          error?.message || "Impossible de charger les offres d'assurance.",
      },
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

    const typeAssurance = cleanString(body.typeAssurance);
    const dateDebut = cleanString(body.dateDebut);
    const organisme = cleanString(body.organisme);

    if (!typeAssurance || !dateDebut || !organisme) {
      return NextResponse.json(
        { error: "Veuillez remplir tous les champs obligatoires." },
        { status: 400 },
      );
    }

    if (!["cmu", "mutuelle", "privee"].includes(typeAssurance)) {
      return NextResponse.json(
        { error: "Type d'assurance invalide." },
        { status: 400 },
      );
    }

    const existingContracts = await databases.listDocuments(
      databaseId,
      COLLECTIONS.CONTRATS,
      [Query.equal("assureId", me.$id), Query.orderDesc("dateDebut")],
    );

    const hasActive = existingContracts.documents.some(
      (doc) => doc.statut === "actif",
    );

    if (hasActive) {
      return NextResponse.json(
        { error: "Vous disposez déjà d'un contrat actif." },
        { status: 409 },
      );
    }

    let prime = 0;
    let tauxCouverture = 0;

    if (typeAssurance === "cmu") {
      prime = 5000;
      tauxCouverture = 80;
    } else if (typeAssurance === "mutuelle") {
      prime = 12000;
      tauxCouverture = 70;
    } else if (typeAssurance === "privee") {
      prime = 25000;
      tauxCouverture = 85;
    }

    const contrat = await databases.createDocument(
      databaseId,
      COLLECTIONS.CONTRATS,
      ID.unique(),
      {
        organisationId: null,
        assureId: me.$id,
        assureurId: organisme,
        typeAssurance,
        statut: "suspendu",
        dateDebut,
        dateFin: addOneYear(dateDebut),
        prime,
        tauxCouverture,
      },
      buildPermissions(me.$id),
    );

    return NextResponse.json(
      {
        success: true,
        contrat: {
          id: contrat.$id,
          assureId: contrat.assureId ?? "",
          assureurId: contrat.assureurId ?? "",
          typeAssurance: contrat.typeAssurance ?? "",
          statut: contrat.statut ?? "",
          dateDebut: contrat.dateDebut ?? "",
          dateFin: contrat.dateFin ?? "",
          prime: contrat.prime ?? 0,
          tauxCouverture: contrat.tauxCouverture ?? 0,
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Erreur POST /api/patient/assurance :", error);
    return NextResponse.json(
      {
        error:
          error?.message ||
          "Impossible d'enregistrer la demande de souscription.",
      },
      { status: 500 },
    );
  }
}
