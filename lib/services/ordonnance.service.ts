import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { Medicament, Ordonnance } from "@/types";
import {
  decrementStock,
  findStockByNomAndDosage,
} from "@/lib/services/stock.service";
import { createMouvementStock } from "@/lib/services/mouvement-stock.service";
import {
  creerFactureTiersPayantDepuisOrdonnance,
  creerPriseEnChargeDepuisFacture,
} from "@/lib/services/tiers-payant.service";

export async function getOrdonnancesEmises() {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.ORDONNANCES, [
    Query.equal("statut", "emise"),
    Query.orderDesc("date"),
  ]);

  return res.documents as unknown as Ordonnance[];
}

export async function getOrdonnancesDispensees() {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.ORDONNANCES, [
    Query.equal("statut", "dispensee"),
    Query.orderDesc("dateDispensation"),
  ]);

  return res.documents as unknown as Ordonnance[];
}

export async function getOrdonnanceById(id: string) {
  const res = await databases.getDocument(DB_ID, COLLECTIONS.ORDONNANCES, id);
  return res as unknown as Ordonnance;
}

export function parseMedicaments(
  value: string | null | undefined,
): Medicament[] {
  try {
    return JSON.parse(value || "[]") as Medicament[];
  } catch (error) {
    console.error("Erreur parsing médicaments :", error);
    return [];
  }
}

export interface VerificationMedicamentStock {
  stockId?: string | null;
  nom: string;
  dosage: string;
  quantiteDemandee: number;
  quantiteDisponible: number;
  statut: "ok" | "manquant" | "insuffisant";
  prixUnitaire?: number;
  montantLigne?: number;
}

export interface VerificationOrdonnanceStock {
  ordonnanceId: string;
  patientNom?: string;
  assureId: string;
  medecinNom?: string;
  statutGlobal: "disponible" | "stock_manquant" | "stock_insuffisant";
  details: VerificationMedicamentStock[];
  montantTotalEstime?: number;
}

export async function verifierStockPourOrdonnance(
  ordonnance: Ordonnance & {
    $id?: string;
    patientNom?: string;
    medecinNom?: string;
  },
): Promise<VerificationOrdonnanceStock> {
  const medicaments = parseMedicaments(ordonnance.medicaments);
  const details: VerificationMedicamentStock[] = [];
  let montantTotalEstime = 0;

  for (const medicament of medicaments) {
    const stock = await findStockByNomAndDosage(
      medicament.nom,
      medicament.dosage,
      ordonnance.organisationId || null,
    );

    if (!stock) {
      details.push({
        stockId: null,
        nom: medicament.nom,
        dosage: medicament.dosage,
        quantiteDemandee: medicament.quantite,
        quantiteDisponible: 0,
        statut: "manquant",
        prixUnitaire: 0,
        montantLigne: 0,
      });
      continue;
    }

    const prixUnitaire = stock.prixUnitaire || 0;
    const montantLigne = prixUnitaire * (medicament.quantite || 0);
    montantTotalEstime += montantLigne;

    if (stock.quantite < medicament.quantite) {
      details.push({
        stockId: (stock as any).$id || stock.id || null,
        nom: medicament.nom,
        dosage: medicament.dosage,
        quantiteDemandee: medicament.quantite,
        quantiteDisponible: stock.quantite,
        statut: "insuffisant",
        prixUnitaire,
        montantLigne,
      });
      continue;
    }

    details.push({
      stockId: (stock as any).$id || stock.id || null,
      nom: medicament.nom,
      dosage: medicament.dosage,
      quantiteDemandee: medicament.quantite,
      quantiteDisponible: stock.quantite,
      statut: "ok",
      prixUnitaire,
      montantLigne,
    });
  }

  let statutGlobal: VerificationOrdonnanceStock["statutGlobal"] = "disponible";

  if (details.some((item) => item.statut === "manquant")) {
    statutGlobal = "stock_manquant";
  } else if (details.some((item) => item.statut === "insuffisant")) {
    statutGlobal = "stock_insuffisant";
  }

  return {
    ordonnanceId: ordonnance.$id || ordonnance.id,
    patientNom: ordonnance.patientNom,
    assureId: ordonnance.assureId,
    medecinNom: ordonnance.medecinNom,
    statutGlobal,
    details,
    montantTotalEstime,
  };
}

export async function analyserOrdonnancesEnAttente(
  ordonnances: Array<
    Ordonnance & { $id?: string; patientNom?: string; medecinNom?: string }
  >,
) {
  const analyses = await Promise.all(
    ordonnances.map((ordonnance) => verifierStockPourOrdonnance(ordonnance)),
  );

  return {
    toutes: analyses,
    disponibles: analyses.filter((item) => item.statutGlobal === "disponible"),
    bloquees: analyses.filter((item) => item.statutGlobal !== "disponible"),
    nbDisponibles: analyses.filter((item) => item.statutGlobal === "disponible")
      .length,
    nbBloquees: analyses.filter((item) => item.statutGlobal !== "disponible")
      .length,
    nbStockManquant: analyses.filter(
      (item) => item.statutGlobal === "stock_manquant",
    ).length,
    nbStockInsuffisant: analyses.filter(
      (item) => item.statutGlobal === "stock_insuffisant",
    ).length,
  };
}

export async function calculerMontantOrdonnance(
  ordonnance: Ordonnance,
): Promise<number> {
  const medicaments = parseMedicaments(ordonnance.medicaments);

  if (medicaments.length === 0) return 0;

  let montantTotal = 0;

  for (const medicament of medicaments) {
    const stock = await findStockByNomAndDosage(
      medicament.nom,
      medicament.dosage,
      ordonnance.organisationId || null,
    );

    if (!stock) {
      throw new Error(
        `Impossible de calculer le montant : stock introuvable pour ${medicament.nom} ${medicament.dosage}`,
      );
    }

    const prixUnitaire = stock.prixUnitaire || 0;
    montantTotal += prixUnitaire * (medicament.quantite || 0);
  }

  return montantTotal;
}

export async function dispenserOrdonnance(
  ordonnanceId: string,
  pharmacienId: string,
) {
  const ordonnance = await getOrdonnanceById(ordonnanceId);

  if (!ordonnance) {
    throw new Error("Ordonnance introuvable");
  }

  if (ordonnance.statut === "dispensee") {
    throw new Error("Cette ordonnance a déjà été dispensée");
  }

  const medicaments = parseMedicaments(ordonnance.medicaments);

  if (medicaments.length === 0) {
    throw new Error("Aucun médicament trouvé dans cette ordonnance");
  }

  const stocksTrouves: Array<{
    stock: any;
    medicament: Medicament;
    montantLigne: number;
  }> = [];

  let montantTotal = 0;

  for (const medicament of medicaments) {
    const stock = await findStockByNomAndDosage(
      medicament.nom,
      medicament.dosage,
      ordonnance.organisationId || null,
    );

    if (!stock) {
      throw new Error(
        `Stock introuvable pour ${medicament.nom} ${medicament.dosage}`,
      );
    }

    if (stock.quantite < medicament.quantite) {
      throw new Error(
        `Stock insuffisant pour ${medicament.nom} ${medicament.dosage}. Disponible: ${stock.quantite}, demandé: ${medicament.quantite}`,
      );
    }

    const montantLigne = (stock.prixUnitaire || 0) * (medicament.quantite || 0);
    montantTotal += montantLigne;

    stocksTrouves.push({ stock, medicament, montantLigne });
  }

  for (const item of stocksTrouves) {
    const stockId = item.stock.$id || item.stock.id;
    const quantiteAvant = item.stock.quantite;
    const quantiteApres = quantiteAvant - item.medicament.quantite;

    await decrementStock(stockId, quantiteAvant, item.medicament.quantite);

    await createMouvementStock({
      organisationId: ordonnance.organisationId || null,
      stockId,
      nomMedicament: item.stock.nom,
      dosage: item.stock.dosage,
      typeMouvement: "dispensation",
      quantite: item.medicament.quantite,
      quantiteAvant,
      quantiteApres,
      utilisateurId: pharmacienId,
      ordonnanceId,
      motif: "Dispensation liée à une ordonnance",
    });
  }

  const ordonnanceMiseAJour = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.ORDONNANCES,
    ordonnanceId,
    {
      statut: "dispensee",
      pharmacienId,
      dateDispensation: new Date().toISOString(),
      montantTotal,
      statutPaiement: "facture",
    },
  );

  try {
    const facture = await creerFactureTiersPayantDepuisOrdonnance({
      ordonnance: {
        ...(ordonnance as any),
        ...(ordonnanceMiseAJour as any),
        id: (ordonnanceMiseAJour as any).$id || ordonnanceId,
        pharmacienId,
        statut: "dispensee",
        montantTotal,
        statutPaiement: "facture",
      },
      pharmacienId,
    });

    if (facture && (facture.montantCouvert || 0) > 0) {
      await creerPriseEnChargeDepuisFacture({
        facture: {
          ...(facture as any),
          id: (facture as any).$id || (facture as any).id,
        },
      });
    }
  } catch (error) {
    console.error(
      "Erreur création facture / prise en charge tiers payant :",
      error,
    );
  }

  return ordonnanceMiseAJour;
}
