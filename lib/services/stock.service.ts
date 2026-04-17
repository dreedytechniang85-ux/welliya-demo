import { ID, Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { StockMedicament } from "@/types";
import { createMouvementStock } from "@/lib/services/mouvement-stock.service";

export async function getStocks() {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.STOCKS, [
    Query.orderAsc("nom"),
  ]);

  return res.documents as unknown as StockMedicament[];
}

export async function getStockById(id: string) {
  const res = await databases.getDocument(DB_ID, COLLECTIONS.STOCKS, id);
  return res as unknown as StockMedicament;
}

export async function createStock(payload: {
  organisationId?: string | null;
  nom: string;
  dosage: string;
  quantite: number;
  seuilAlerte: number;
  prixUnitaire: number;
}) {
  return await databases.createDocument(
    DB_ID,
    COLLECTIONS.STOCKS,
    ID.unique(),
    {
      ...payload,
      nom: payload.nom.trim(),
      dosage: payload.dosage.trim(),
    },
  );
}

export async function updateStock(
  id: string,
  payload: Partial<{
    nom: string;
    dosage: string;
    quantite: number;
    seuilAlerte: number;
    prixUnitaire: number;
  }>,
) {
  return await databases.updateDocument(DB_ID, COLLECTIONS.STOCKS, id, payload);
}

export async function decrementStock(
  id: string,
  quantiteActuelle: number,
  quantiteASortir: number,
) {
  const nouvelleQuantite = Math.max(0, quantiteActuelle - quantiteASortir);

  return await databases.updateDocument(DB_ID, COLLECTIONS.STOCKS, id, {
    quantite: nouvelleQuantite,
  });
}

export function normalizeStockText(value: string | null | undefined) {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function sameValue(a: string | null | undefined, b: string | null | undefined) {
  return normalizeStockText(a) === normalizeStockText(b);
}

export async function findStockByNomAndDosage(
  nom: string,
  dosage: string,
  organisationId?: string | null,
) {
  const filters = [Query.limit(200)];

  if (organisationId) {
    filters.push(Query.equal("organisationId", organisationId));
  }

  const res = await databases.listDocuments(DB_ID, COLLECTIONS.STOCKS, filters);

  const stock = res.documents.find((item: any) => {
    return sameValue(item.nom, nom) && sameValue(item.dosage, dosage);
  });

  return (stock || null) as unknown as StockMedicament | null;
}

export async function createOrIncrementStock(payload: {
  organisationId?: string | null;
  nom: string;
  dosage: string;
  quantite: number;
  seuilAlerte: number;
  prixUnitaire: number;
  utilisateurId?: string;
  motif?: string;
}) {
  const existing = await findStockByNomAndDosage(
    payload.nom,
    payload.dosage,
    payload.organisationId,
  );

  if (existing) {
    const quantiteAvant = existing.quantite;
    const quantiteApres = quantiteAvant + payload.quantite;

    await updateStock((existing as any).$id || existing.id, {
      quantite: quantiteApres,
      seuilAlerte: payload.seuilAlerte,
      prixUnitaire: payload.prixUnitaire,
    });

    if (payload.utilisateurId) {
      await createMouvementStock({
        organisationId: payload.organisationId || null,
        stockId: (existing as any).$id || existing.id,
        nomMedicament: existing.nom,
        dosage: existing.dosage,
        typeMouvement: "entree",
        quantite: payload.quantite,
        quantiteAvant,
        quantiteApres,
        utilisateurId: payload.utilisateurId,
        motif: payload.motif || "Entrée de stock",
      });
    }

    return existing;
  }

  return await createStock(payload);
}

export async function ajouterEntreeStock(params: {
  stockId: string;
  quantiteAAjouter: number;
  utilisateurId: string;
  organisationId?: string | null;
  motif?: string;
}) {
  const stock = await getStockById(params.stockId);

  const quantiteAvant = stock.quantite;
  const quantiteApres = quantiteAvant + params.quantiteAAjouter;

  await updateStock(params.stockId, {
    quantite: quantiteApres,
  });

  await createMouvementStock({
    organisationId: params.organisationId || null,
    stockId: params.stockId,
    nomMedicament: stock.nom,
    dosage: stock.dosage,
    typeMouvement: "entree",
    quantite: params.quantiteAAjouter,
    quantiteAvant,
    quantiteApres,
    utilisateurId: params.utilisateurId,
    motif: params.motif || "Entrée de stock",
  });
}

export async function ajusterStock(params: {
  stockId: string;
  nouvelleQuantite: number;
  utilisateurId: string;
  organisationId?: string | null;
  motif?: string;
}) {
  const stock = await getStockById(params.stockId);

  const quantiteAvant = stock.quantite;
  const quantiteApres = params.nouvelleQuantite;

  await updateStock(params.stockId, {
    quantite: quantiteApres,
  });

  await createMouvementStock({
    organisationId: params.organisationId || null,
    stockId: params.stockId,
    nomMedicament: stock.nom,
    dosage: stock.dosage,
    typeMouvement: "ajustement",
    quantite: Math.abs(quantiteApres - quantiteAvant),
    quantiteAvant,
    quantiteApres,
    utilisateurId: params.utilisateurId,
    motif: params.motif || "Ajustement manuel de stock",
  });
}

export async function getStocksEnAlerte() {
  const stocks = await getStocks();
  return stocks.filter(
    (item) => item.quantite > 0 && item.quantite <= item.seuilAlerte,
  );
}

export async function getStocksEnRupture() {
  const stocks = await getStocks();
  return stocks.filter((item) => item.quantite === 0);
}

export async function getStockAlertsSummary() {
  const stocks = await getStocks();

  const alertes = stocks.filter(
    (item) => item.quantite > 0 && item.quantite <= item.seuilAlerte,
  );

  const ruptures = stocks.filter((item) => item.quantite === 0);

  return {
    total: stocks.length,
    alertes,
    ruptures,
    nbAlertes: alertes.length,
    nbRuptures: ruptures.length,
  };
}
