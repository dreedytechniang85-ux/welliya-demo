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

    const ordonnancesResult = await databases.listDocuments(
      databaseId,
      COLLECTIONS.ORDONNANCES,
      [Query.equal("assureId", me.$id), Query.orderDesc("date")],
    );

    const medecinIds = Array.from(
      new Set(
        ordonnancesResult.documents.map((doc) => doc.medecinId).filter(Boolean),
      ),
    );

    let medecinsMap: Record<string, string> = {};

    if (medecinIds.length > 0) {
      const medecinsResult = await databases.listDocuments(
        databaseId,
        COLLECTIONS.USERS,
        [Query.equal("$id", medecinIds)],
      );

      medecinsMap = medecinsResult.documents.reduce(
        (acc, medecin) => {
          acc[medecin.$id] =
            `Dr. ${medecin.prenom ?? ""} ${medecin.nom ?? ""}`.trim();
          return acc;
        },
        {} as Record<string, string>,
      );
    }

    const ordonnances = ordonnancesResult.documents.map((doc) => ({
      id: doc.$id,
      consultationId: doc.consultationId ?? "",
      medecinId: doc.medecinId ?? "",
      medecinNom: doc.medecinNom ?? medecinsMap[doc.medecinId] ?? "Médecin",
      assureId: doc.assureId ?? "",
      patientNom: doc.patientNom ?? "",
      pharmacienId: doc.pharmacienId ?? "",
      assureurId: doc.assureurId ?? "",
      date: doc.date ?? "",
      dateDispensation: doc.dateDispensation ?? "",
      medicaments: safeParseMedicaments(doc.medicaments),
      statut: doc.statut ?? "emise",
      statutPaiement: doc.statutPaiement ?? "en_attente",
      montantTotal: doc.montantTotal ?? 0,
      consultationMotif: doc.consultationMotif ?? "",
      consultationDiagnostic: doc.consultationDiagnostic ?? "",
    }));

    return NextResponse.json({ ordonnances });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/ordonnances :", error);
    return NextResponse.json(
      { error: "Impossible de charger les ordonnances." },
      { status: 500 },
    );
  }
}
