import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { FactureTiersPayant, PriseEnCharge } from "@/types";
import { enregistrerReglementTiersPayant } from "@/lib/services/reglement-tiers-payant.service";

export async function getDemandesPriseEnChargeAssureur(
  assureurId: string,
  organisationId?: string | null,
) {
  const queries = [
    Query.equal("assureurId", assureurId),
    Query.orderDesc("dateCreation"),
  ];

  if (organisationId) {
    queries.unshift(Query.equal("organisationId", organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    queries,
  );

  return res.documents as unknown as PriseEnCharge[];
}

export async function getPriseEnChargeById(id: string) {
  const res = await databases.getDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    id,
  );

  return res as unknown as PriseEnCharge;
}

export async function getFactureTiersPayantById(id: string) {
  const res = await databases.getDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    id,
  );

  return res as unknown as FactureTiersPayant;
}

export async function accepterPriseEnCharge(params: {
  priseEnChargeId: string;
  utilisateurId: string;
  commentaire?: string;
}) {
  const priseEnCharge = await getPriseEnChargeById(params.priseEnChargeId);

  const montantDemande = priseEnCharge.montantDemande || 0;

  const updatedPEC = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    params.priseEnChargeId,
    {
      statut: "acceptee",
      montantValide: montantDemande,
      montantRejete: 0,
      commentaire: params.commentaire || "",
      dateTraitement: new Date().toISOString(),
      traitePar: params.utilisateurId,
    },
  );

  await databases.updateDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    priseEnCharge.factureId,
    {
      statut: "validee",
    },
  );

  return updatedPEC as unknown as PriseEnCharge;
}

export async function rejeterPriseEnCharge(params: {
  priseEnChargeId: string;
  utilisateurId: string;
  commentaire?: string;
}) {
  const priseEnCharge = await getPriseEnChargeById(params.priseEnChargeId);

  const montantDemande = priseEnCharge.montantDemande || 0;

  const updatedPEC = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    params.priseEnChargeId,
    {
      statut: "rejetee",
      montantValide: 0,
      montantRejete: montantDemande,
      commentaire: params.commentaire || "",
      dateTraitement: new Date().toISOString(),
      traitePar: params.utilisateurId,
    },
  );

  await databases.updateDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    priseEnCharge.factureId,
    {
      statut: "rejetee",
      motifRejet: params.commentaire || "Prise en charge rejetée",
    },
  );

  return updatedPEC as unknown as PriseEnCharge;
}

export async function accepterPartiellementPriseEnCharge(params: {
  priseEnChargeId: string;
  utilisateurId: string;
  montantValide: number;
  commentaire?: string;
}) {
  const priseEnCharge = await getPriseEnChargeById(params.priseEnChargeId);

  const montantDemande = priseEnCharge.montantDemande || 0;

  if (params.montantValide < 0) {
    throw new Error("Le montant validé ne peut pas être négatif");
  }

  if (params.montantValide > montantDemande) {
    throw new Error(
      "Le montant validé ne peut pas dépasser le montant demandé",
    );
  }

  const montantRejete = Math.max(0, montantDemande - params.montantValide);

  const updatedPEC = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    params.priseEnChargeId,
    {
      statut: "partiellement_acceptee",
      montantValide: params.montantValide,
      montantRejete,
      commentaire: params.commentaire || "",
      dateTraitement: new Date().toISOString(),
      traitePar: params.utilisateurId,
    },
  );

  await databases.updateDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    priseEnCharge.factureId,
    {
      statut: "validee",
    },
  );

  return updatedPEC as unknown as PriseEnCharge;
}
export async function enregistrerRemboursementAssureur(params: {
  priseEnChargeId: string;
  utilisateurId: string;
  montant: number;
  modePaiement?:
    | "especes"
    | "wave"
    | "orange_money"
    | "free_money"
    | "virement"
    | "cheque";
  reference?: string;
  commentaire?: string;
}) {
  const priseEnCharge = await getPriseEnChargeById(params.priseEnChargeId);

  if (!priseEnCharge) {
    throw new Error("Prise en charge introuvable");
  }

  const facture = await getFactureTiersPayantById(priseEnCharge.factureId);

  if (!facture) {
    throw new Error("Facture introuvable");
  }

  if (!params.montant || params.montant <= 0) {
    throw new Error("Le montant du remboursement doit être supérieur à 0");
  }

  const reglement = await enregistrerReglementTiersPayant({
    factureId: priseEnCharge.factureId,
    ordonnanceId: priseEnCharge.ordonnanceId,
    organisationId:
      priseEnCharge.organisationId || facture.organisationId || null,
    payeur: "assureur",
    montant: params.montant,
    modePaiement: params.modePaiement || "virement",
    reference: params.reference || "",
    utilisateurId: params.utilisateurId,
    commentaire: params.commentaire || "Remboursement assureur",
  });

  const factureMiseAJour = await getFactureTiersPayantById(
    priseEnCharge.factureId,
  );

  const montantPayeAssureur = factureMiseAJour.montantPayeAssureur || 0;
  const montantCouvert = factureMiseAJour.montantCouvert || 0;
  const soldeAssureur = Math.max(0, montantCouvert - montantPayeAssureur);

  let statutPEC = priseEnCharge.statut;

  if (soldeAssureur === 0 && montantCouvert > 0) {
    statutPEC = "remboursee";
  } else if (
    montantPayeAssureur > 0 &&
    montantPayeAssureur < montantCouvert &&
    priseEnCharge.statut !== "remboursee"
  ) {
    statutPEC = priseEnCharge.statut;
  }

  const priseEnChargeMiseAJour = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    params.priseEnChargeId,
    {
      statut: statutPEC,
      dateTraitement: new Date().toISOString(),
      traitePar: params.utilisateurId,
      commentaire: params.commentaire || priseEnCharge.commentaire || "",
      montantValide:
        priseEnCharge.montantValide && priseEnCharge.montantValide > 0
          ? priseEnCharge.montantValide
          : priseEnCharge.montantDemande,
    },
  );

  return {
    reglement,
    facture: factureMiseAJour,
    priseEnCharge: priseEnChargeMiseAJour,
  };
}
