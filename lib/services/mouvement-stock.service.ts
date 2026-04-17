import { ID, Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { MouvementStock, TypeMouvementStock } from "@/types";

interface CreateMouvementStockPayload {
  organisationId?: string | null;
  stockId: string;
  nomMedicament: string;
  dosage: string;
  typeMouvement: TypeMouvementStock;
  quantite: number;
  quantiteAvant: number;
  quantiteApres: number;
  utilisateurId: string;
  ordonnanceId?: string | null;
  motif?: string;
}

export async function createMouvementStock(
  payload: CreateMouvementStockPayload,
) {
  return await databases.createDocument(
    DB_ID,
    COLLECTIONS.MOUVEMENTS_STOCK,
    ID.unique(),
    {
      ...payload,
      date: new Date().toISOString(),
      ordonnanceId: payload.ordonnanceId || null,
      motif: payload.motif || "",
    },
  );
}

export async function getMouvementsStock() {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.MOUVEMENTS_STOCK,
    [Query.orderDesc("date")],
  );

  return res.documents as unknown as MouvementStock[];
}

export async function getMouvementsByStockId(stockId: string) {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.MOUVEMENTS_STOCK,
    [Query.equal("stockId", stockId), Query.orderDesc("date")],
  );

  return res.documents as unknown as MouvementStock[];
}
