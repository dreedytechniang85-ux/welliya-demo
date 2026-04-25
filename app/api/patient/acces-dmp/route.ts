import { NextRequest, NextResponse } from "next/server";
import { ID, Query } from "node-appwrite";
import {
  COLLECTIONS,
  buildPermissions,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";
import { logJournalDMP } from "@/lib/server/journal-dmp";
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

    const [accesResult, professionnelsResult] = await Promise.all([
      databases.listDocuments(databaseId, COLLECTIONS.ACCES_DMP, [
        Query.equal("patientId", me.$id),
        Query.orderDesc("dateCreation"),
      ]),
      databases.listDocuments(databaseId, COLLECTIONS.USERS, [
        Query.equal("actif", true),
      ]),
    ]);

    const professionnels = professionnelsResult.documents
      .filter((doc) => ["medecin", "pharmacien", "assureur"].includes(doc.role))
      .map((doc) => ({
        id: doc.$id,
        prenom: doc.prenom ?? "",
        nom: doc.nom ?? "",
        role: doc.role ?? "",
        email: doc.email ?? "",
        telephone: doc.telephone ?? "",
      }));

    const acces = accesResult.documents.map((doc) => ({
      id: doc.$id,
      patientId: doc.patientId ?? "",
      professionnelId: doc.professionnelId ?? "",
      professionnelNom: doc.professionnelNom ?? "",
      professionnelRole: doc.professionnelRole ?? "",
      niveauAcces: doc.niveauAcces ?? "limite",
      statut: doc.statut ?? "actif",
      dateDebut: doc.dateDebut ?? "",
      dateFin: doc.dateFin ?? "",
      accordePar: doc.accordePar ?? "",
      dateCreation: doc.dateCreation ?? "",
    }));

    return NextResponse.json({
      professionnels,
      acces,
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/acces-dmp :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de charger les accès DMP." },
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

    const professionnelId = cleanString(body.professionnelId);
    const niveauAcces = cleanString(body.niveauAcces);
    const dateDebut = cleanString(body.dateDebut);
    const dateFin = cleanString(body.dateFin);

    if (!professionnelId || !niveauAcces || !dateDebut) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires." },
        { status: 400 },
      );
    }

    if (!["complet", "limite", "ordonnance_seulement"].includes(niveauAcces)) {
      return NextResponse.json(
        { error: "Niveau d'accès invalide." },
        { status: 400 },
      );
    }

    const professionnel = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      professionnelId,
    );

    if (
      !professionnel ||
      !["medecin", "pharmacien", "assureur"].includes(professionnel.role)
    ) {
      return NextResponse.json(
        { error: "Professionnel invalide." },
        { status: 400 },
      );
    }

    const existing = await databases.listDocuments(
      databaseId,
      COLLECTIONS.ACCES_DMP,
      [
        Query.equal("patientId", me.$id),
        Query.equal("professionnelId", professionnelId),
        Query.equal("statut", "actif"),
      ],
    );

    if (existing.documents.length > 0) {
      return NextResponse.json(
        { error: "Un accès actif existe déjà pour ce professionnel." },
        { status: 409 },
      );
    }

    const now = new Date().toISOString();

    const accessDoc = await databases.createDocument(
      databaseId,
      COLLECTIONS.ACCES_DMP,
      ID.unique(),
      {
        patientId: me.$id,
        professionnelId,
        professionnelNom:
          `${professionnel.prenom ?? ""} ${professionnel.nom ?? ""}`.trim(),
        professionnelRole: professionnel.role,
        niveauAcces,
        statut: "actif",
        dateDebut,
        dateFin,
        accordePar: me.$id,
        dateCreation: now,
      },
      buildPermissions(me.$id),
    );
    await logJournalDMP({
      patientId: me.$id,
      utilisateurId: me.$id,
      utilisateurNom: `${userDoc.prenom ?? ""} ${userDoc.nom ?? ""}`.trim(),
      roleUtilisateur: userDoc.role,
      action: "partage",
      ressource: "acces_dmp",
      ressourceId: accessDoc.$id,
      details:
        `Accès ${niveauAcces} accordé à ${professionnel.prenom ?? ""} ${professionnel.nom ?? ""}`.trim(),
    });
    return NextResponse.json(
      {
        success: true,
        access: {
          id: accessDoc.$id,
          patientId: accessDoc.patientId,
          professionnelId: accessDoc.professionnelId,
          professionnelNom: accessDoc.professionnelNom,
          professionnelRole: accessDoc.professionnelRole,
          niveauAcces: accessDoc.niveauAcces,
          statut: accessDoc.statut,
          dateDebut: accessDoc.dateDebut,
          dateFin: accessDoc.dateFin,
          accordePar: accessDoc.accordePar,
          dateCreation: accessDoc.dateCreation,
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Erreur POST /api/patient/acces-dmp :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible d'ajouter l'autorisation." },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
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

    const accessId = cleanString(body.accessId);
    const statut = cleanString(body.statut);
    const niveauAcces = cleanString(body.niveauAcces);
    const dateFin = cleanString(body.dateFin);

    if (!accessId) {
      return NextResponse.json(
        { error: "Identifiant d'accès manquant." },
        { status: 400 },
      );
    }

    const existing = await databases.getDocument(
      databaseId,
      COLLECTIONS.ACCES_DMP,
      accessId,
    );

    if (!existing || existing.patientId !== me.$id) {
      return NextResponse.json(
        { error: "Accès introuvable." },
        { status: 404 },
      );
    }

    const payload: Record<string, string> = {};

    if (statut) payload.statut = statut;
    if (niveauAcces) payload.niveauAcces = niveauAcces;
    if (dateFin !== undefined) payload.dateFin = dateFin;

    const updated = await databases.updateDocument(
      databaseId,
      COLLECTIONS.ACCES_DMP,
      accessId,
      payload,
    );
    await logJournalDMP({
      patientId: me.$id,
      utilisateurId: me.$id,
      utilisateurNom: `${userDoc.prenom ?? ""} ${userDoc.nom ?? ""}`.trim(),
      roleUtilisateur: userDoc.role,
      action: statut === "revoque" ? "revocation" : "modification",
      ressource: "acces_dmp",
      ressourceId: accessId,
      details:
        statut === "revoque"
          ? "Révocation d'un accès DMP"
          : "Modification d'une autorisation DMP",
    });

    return NextResponse.json({
      success: true,
      access: updated,
    });
  } catch (error: any) {
    console.error("Erreur PATCH /api/patient/acces-dmp :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de modifier l'autorisation." },
      { status: 500 },
    );
  }
}
