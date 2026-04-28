import { NextResponse } from "next/server";
import {
  COLLECTIONS,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";
import { Query } from "node-appwrite";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const { account: sessionAccount } = await createSessionClient();
    const currentUser = await sessionAccount.get();

    const { databases } = createAdminClient();

    const userDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      currentUser.$id,
    );

    if (!userDoc) {
      return NextResponse.json(
        { error: "Utilisateur introuvable" },
        { status: 404 },
      );
    }

    if (userDoc.role !== "assure") {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 },
      );
    }

    const assureId = userDoc.$id;

    const [
      contratsRes,
      consultationsRes,
      ordonnancesRes,
      paiementsRes,
      facturesRes,
      prisesEnChargeRes,
      recusRes,
    ] = await Promise.all([
      databases.listDocuments(databaseId, COLLECTIONS.CONTRATS, [
        Query.equal("assureId", assureId),
        Query.orderDesc("$createdAt"),
        Query.limit(100),
      ]),

      databases.listDocuments(databaseId, COLLECTIONS.CONSULTATIONS, [
        Query.equal("assureId", assureId),
        Query.orderDesc("date"),
        Query.limit(100),
      ]),

      databases.listDocuments(databaseId, COLLECTIONS.ORDONNANCES, [
        Query.equal("assureId", assureId),
        Query.orderDesc("date"),
        Query.limit(100),
      ]),

      databases.listDocuments(databaseId, COLLECTIONS.PAIEMENTS, [
        Query.equal("assureId", assureId),
        Query.orderDesc("dateCreation"),
        Query.limit(100),
      ]),

      databases.listDocuments(databaseId, COLLECTIONS.FACTURES_TIERS_PAYANT, [
        Query.equal("assureId", assureId),
        Query.orderDesc("dateCreation"),
        Query.limit(100),
      ]),

      databases.listDocuments(databaseId, COLLECTIONS.PRISES_EN_CHARGE, [
        Query.equal("assureId", assureId),
        Query.orderDesc("dateCreation"),
        Query.limit(100),
      ]),

      databases.listDocuments(databaseId, COLLECTIONS.RECU_PAIEMENTS, [
        Query.equal("assureId", assureId),
        Query.orderDesc("datePaiement"),
        Query.limit(100),
      ]),
    ]);

    const contrats = contratsRes.documents;
    const consultations = consultationsRes.documents;
    const ordonnances = ordonnancesRes.documents;
    const paiements = paiementsRes.documents;
    const factures = facturesRes.documents;
    const prisesEnCharge = prisesEnChargeRes.documents;
    const recus = recusRes.documents;

    const contratsActifs = contrats.filter(
      (c: any) => c.statut === "actif",
    ).length;

    const nbOrdonnancesEnAttente = ordonnances.filter(
      (o: any) => o.statut !== "dispensee",
    ).length;

    const totalPaye = paiements.reduce(
      (sum: number, p: any) => sum + Number(p.montant || 0),
      0,
    );

    const resteAPayer = factures.reduce(
      (sum: number, f: any) => sum + Number(f.soldePatient || 0),
      0,
    );

    const nbDemandesEnCours = prisesEnCharge.filter((p: any) =>
      ["en_attente", "en_etude"].includes(p.statut),
    ).length;

    const tauxCouvertureMoyen =
      contrats.length > 0
        ? Math.round(
            contrats.reduce(
              (sum: number, c: any) => sum + Number(c.tauxCouverture || 0),
              0,
            ) / contrats.length,
          )
        : 0;

    return NextResponse.json({
      profile: {
        id: userDoc.$id,
        prenom: userDoc.prenom || "",
        nom: userDoc.nom || "",
        email: userDoc.email || "",
        telephone: userDoc.telephone || "",
        role: userDoc.role,
      },
      contrats,
      consultations,
      ordonnances,
      paiements,
      factures,
      prisesEnCharge,
      recus,
      stats: {
        contratsActifs,
        nbOrdonnancesEnAttente,
        totalPaye,
        resteAPayer,
        nbDemandesEnCours,
        tauxCouvertureMoyen,
      },
    });
  } catch (error: any) {
    console.error("ASSURE DATA ERROR:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur chargement espace assuré" },
      { status: error?.code || 500 },
    );
  }
}
