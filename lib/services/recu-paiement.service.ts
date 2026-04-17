import { ID, Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { RecuPaiement } from "@/types";

function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export async function genererNumeroRecu() {
  const dateKey = formatDateKey();

  const res = await databases
    .listDocuments(DB_ID, COLLECTIONS.RECU_PAIEMENTS, [
      Query.equal("numeroRecu", [`REC-${dateKey}-0001`]), // placeholder safe query pattern avoided below
    ])
    .catch(() => null);

  const allRes = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.RECU_PAIEMENTS,
    [Query.orderDesc("$createdAt"), Query.limit(500)],
  );

  const sameDay = allRes.documents.filter((doc: any) =>
    String(doc.numeroRecu || "").startsWith(`REC-${dateKey}-`),
  );

  const nextNumber = String(sameDay.length + 1).padStart(4, "0");

  return `REC-${dateKey}-${nextNumber}`;
}

export async function createRecuPaiement(payload: {
  organisationId?: string | null;
  factureId: string;
  ordonnanceId?: string;
  reglementId: string;
  numeroRecu: string;
  patientNom?: string;
  assureId?: string;
  montantPaye: number;
  modePaiement?: string;
  reference?: string;
  datePaiement: string;
  soldeRestant?: number;
  commentaire?: string;
  pdfUrl?: string;
  utilisateurId: string;
}) {
  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.RECU_PAIEMENTS,
    ID.unique(),
    {
      organisationId: payload.organisationId || null,
      factureId: payload.factureId,
      ordonnanceId: payload.ordonnanceId || "",
      reglementId: payload.reglementId,
      numeroRecu: payload.numeroRecu,
      patientNom: payload.patientNom || "",
      assureId: payload.assureId || "",
      montantPaye: payload.montantPaye,
      modePaiement: payload.modePaiement || "",
      reference: payload.reference || "",
      datePaiement: payload.datePaiement,
      soldeRestant: payload.soldeRestant || 0,
      commentaire: payload.commentaire || "",
      pdfUrl: payload.pdfUrl || "",
      utilisateurId: payload.utilisateurId,
    },
  );

  return doc as unknown as RecuPaiement;
}

export async function getRecuByNumero(numeroRecu: string) {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.RECU_PAIEMENTS, [
    Query.equal("numeroRecu", numeroRecu),
    Query.limit(1),
  ]);

  return (res.documents[0] || null) as unknown as RecuPaiement | null;
}

export async function searchRecus(
  query: string,
  organisationId?: string | null,
) {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.RECU_PAIEMENTS, [
    Query.limit(100),
  ]);

  return (res.documents as any[]).filter((doc) => {
    const sameOrganisation =
      !organisationId || doc.organisationId === organisationId;

    const q = query.trim().toLowerCase();

    return (
      sameOrganisation &&
      (String(doc.numeroRecu || "")
        .toLowerCase()
        .includes(q) ||
        String(doc.patientNom || "")
          .toLowerCase()
          .includes(q) ||
        String(doc.assureId || "")
          .toLowerCase()
          .includes(q) ||
        String(doc.reference || "")
          .toLowerCase()
          .includes(q))
    );
  }) as unknown as RecuPaiement[];
}
export async function getRecusByFactureId(factureId: string) {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.RECU_PAIEMENTS, [
    Query.equal("factureId", factureId),
    Query.orderDesc("datePaiement"),
    Query.limit(50),
  ]);

  return res.documents as unknown as RecuPaiement[];
}
