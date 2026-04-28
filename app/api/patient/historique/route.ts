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

function safeParseMedicaments(value: unknown) {
  if (!value) return [];
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return [value];
    }
  }

  return [];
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

    const [
      consultationsResult,
      ordonnancesResult,
      paiementsResult,
      medecinsResult,
    ] = await Promise.all([
      databases.listDocuments(databaseId, COLLECTIONS.CONSULTATIONS, [
        Query.equal("assureId", me.$id),
        Query.orderDesc("date"),
      ]),
      databases.listDocuments(databaseId, COLLECTIONS.ORDONNANCES, [
        Query.equal("assureId", me.$id),
        Query.orderDesc("date"),
      ]),
      databases.listDocuments(databaseId, COLLECTIONS.PAIEMENTS, [
        Query.equal("assureId", me.$id),
        Query.orderDesc("dateCreation"),
      ]),
      databases.listDocuments(databaseId, COLLECTIONS.USERS, [
        Query.equal("role", "medecin"),
      ]),
    ]);

    const medecinsMap = medecinsResult.documents.reduce(
      (acc, doc) => {
        acc[doc.$id] = `Dr. ${doc.prenom ?? ""} ${doc.nom ?? ""}`.trim();
        return acc;
      },
      {} as Record<string, string>,
    );

    const consultations = consultationsResult.documents.map((doc) => ({
      id: doc.$id,
      kind:
        doc.type === "teleconsultation" ? "teleconsultation" : "consultation",
      date: doc.date ?? "",
      title:
        doc.type === "teleconsultation" ? "Téléconsultation" : "Consultation",
      subtitle: medecinsMap[doc.medecinId] ?? "Médecin",
      statut: doc.statut ?? "en_attente",
      montant: doc.montant ?? 0,
      details: {
        motif: doc.motif ?? "",
        diagnostic: doc.diagnostic ?? "",
        notes: doc.notes ?? "",
        type: doc.type ?? "",
      },
    }));

    const ordonnances = ordonnancesResult.documents.map((doc) => ({
      id: doc.$id,
      kind: "ordonnance",
      date: doc.date ?? "",
      title: "Ordonnance médicale",
      subtitle: doc.medecinNom ?? medecinsMap[doc.medecinId] ?? "Médecin",
      statut: doc.statut ?? "emise",
      montant: doc.montantTotal ?? 0,
      details: {
        paiement: doc.statutPaiement ?? "en_attente",
        motif: doc.consultationMotif ?? "",
        diagnostic: doc.consultationDiagnostic ?? "",
        medicaments: safeParseMedicaments(doc.medicaments),
      },
    }));

    const paiements = paiementsResult.documents.map((doc) => ({
      id: doc.$id,
      kind: "paiement",
      date: doc.dateCreation ?? "",
      title: "Paiement / Recharge",
      subtitle: doc.operateur ?? "Transaction",
      statut: doc.statut ?? "en_attente",
      montant: doc.montant ?? 0,
      details: {
        reference: doc.reference ?? "",
        telephone: doc.telephone ?? "",
        devise: doc.devise ?? "XOF",
        dateConfirmation: doc.dateConfirmation ?? "",
      },
    }));

    const items = [...consultations, ...ordonnances, ...paiements].sort(
      (a, b) =>
        new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime(),
    );

    return NextResponse.json({
      summary: {
        totalItems: items.length,
        consultations: consultations.filter((i) => i.kind === "consultation")
          .length,
        teleconsultations: consultations.filter(
          (i) => i.kind === "teleconsultation",
        ).length,
        ordonnances: ordonnances.length,
        paiements: paiements.length,
      },
      items,
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/historique :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de charger l'historique." },
      { status: 500 },
    );
  }
}
