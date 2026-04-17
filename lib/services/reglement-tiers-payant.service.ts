import { ID, Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type {
  FactureTiersPayant,
  ReglementTiersPayant,
  TypePayeur,
  ModeReglement,
} from "@/types";
import {
  genererNumeroRecu,
  createRecuPaiement,
} from "@/lib/services/recu-paiement.service";
import { createJournalCaisseEntry } from "@/lib/services/caisse.service";
export async function getReglementsByFactureId(factureId: string) {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.REGLEMENTS_TIERS_PAYANT,
    [Query.equal("factureId", factureId), Query.orderDesc("datePaiement")],
  );

  return res.documents as unknown as ReglementTiersPayant[];
}

export async function getFactureTiersPayantById(id: string) {
  const res = await databases.getDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    id,
  );

  return res as unknown as FactureTiersPayant;
}

export async function recalculerStatutFactureTiersPayant(factureId: string) {
  const facture = await getFactureTiersPayantById(factureId);
  const reglements = await getReglementsByFactureId(factureId);

  const totalPayePatient = reglements
    .filter((item) => item.payeur === "patient")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalPayeAssureur = reglements
    .filter((item) => item.payeur === "assureur")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const montantPatient = facture.montantPatient || 0;
  const montantCouvert = facture.montantCouvert || 0;

  const soldePatient = Math.max(0, montantPatient - totalPayePatient);
  const soldeAssureur = Math.max(0, montantCouvert - totalPayeAssureur);

  let statut: FactureTiersPayant["statut"] = facture.statut;

  if (soldePatient === 0 && soldeAssureur === 0) {
    statut = "payee";
  } else if (totalPayePatient > 0 || totalPayeAssureur > 0) {
    statut = "payee_partiellement";
  } else if (facture.statut === "brouillon") {
    statut = "emise";
  }

  const updated = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    factureId,
    {
      montantPayePatient: totalPayePatient,
      montantPayeAssureur: totalPayeAssureur,
      soldePatient,
      soldeAssureur,
      statut,
      datePaiement:
        statut === "payee"
          ? new Date().toISOString()
          : facture.datePaiement || "",
    },
  );

  return updated as unknown as FactureTiersPayant;
}

export async function enregistrerReglementTiersPayant(params: {
  factureId: string;
  ordonnanceId?: string;
  organisationId?: string | null;
  payeur: TypePayeur;
  montant: number;
  modePaiement?: ModeReglement;
  reference?: string;
  utilisateurId: string;
  commentaire?: string;
}) {
  if (!params.factureId) {
    throw new Error("Facture introuvable");
  }

  if (!params.payeur) {
    throw new Error("Le payeur est obligatoire");
  }

  if (!params.montant || params.montant <= 0) {
    throw new Error("Le montant doit être supérieur à 0");
  }

  const facture = await getFactureTiersPayantById(params.factureId);
  const reglements = await getReglementsByFactureId(params.factureId);

  const totalPayePatient = reglements
    .filter((item) => item.payeur === "patient")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalPayeAssureur = reglements
    .filter((item) => item.payeur === "assureur")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  if (params.payeur === "patient") {
    const restePatient = Math.max(
      0,
      (facture.montantPatient || 0) - totalPayePatient,
    );

    if (params.montant > restePatient) {
      throw new Error(
        `Le montant dépasse le reste à payer du patient (${restePatient} F)`,
      );
    }
  }

  if (params.payeur === "assureur") {
    const resteAssureur = Math.max(
      0,
      (facture.montantCouvert || 0) - totalPayeAssureur,
    );

    if (params.montant > resteAssureur) {
      throw new Error(
        `Le montant dépasse le reste à payer de l'assureur (${resteAssureur} F)`,
      );
    }
  }

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.REGLEMENTS_TIERS_PAYANT,
    ID.unique(),
    {
      organisationId: params.organisationId || facture.organisationId || null,
      factureId: params.factureId,
      ordonnanceId: params.ordonnanceId || facture.ordonnanceId || "",
      payeur: params.payeur,
      montant: params.montant,
      modePaiement: params.modePaiement || "",
      reference: params.reference || "",
      datePaiement: new Date().toISOString(),
      utilisateurId: params.utilisateurId,
      commentaire: params.commentaire || "",
    },
  );

  await recalculerStatutFactureTiersPayant(params.factureId);

  return doc as unknown as ReglementTiersPayant;
}
export async function enregistrerReglementPatient(params: {
  factureId: string;
  ordonnanceId?: string;
  organisationId?: string | null;
  montant: number;
  modePaiement?: ModeReglement;
  reference?: string;
  utilisateurId: string;
  commentaire?: string;
}) {
  if (!params.factureId) {
    throw new Error("Facture introuvable");
  }

  if (!params.montant || params.montant <= 0) {
    throw new Error("Le montant doit être supérieur à 0");
  }

  const facture = await getFactureTiersPayantById(params.factureId);
  const reglements = await getReglementsByFactureId(params.factureId);

  const totalPayePatient = reglements
    .filter((item) => item.payeur === "patient")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const restePatient = Math.max(
    0,
    (facture.montantPatient || 0) - totalPayePatient,
  );

  if (params.montant > restePatient) {
    throw new Error(
      `Le montant dépasse le reste à payer du patient (${restePatient} F)`,
    );
  }

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.REGLEMENTS_TIERS_PAYANT,
    ID.unique(),
    {
      organisationId: params.organisationId || facture.organisationId || null,
      factureId: params.factureId,
      ordonnanceId: params.ordonnanceId || facture.ordonnanceId || "",
      payeur: "patient",
      montant: params.montant,
      modePaiement: params.modePaiement || "",
      reference: params.reference || "",
      datePaiement: new Date().toISOString(),
      utilisateurId: params.utilisateurId,
      commentaire: params.commentaire || "",
    },
  );

  const reglement = doc as unknown as ReglementTiersPayant;
  const factureMiseAJour = await recalculerStatutFactureTiersPayant(
    params.factureId,
  );

  const numeroRecu = await genererNumeroRecu();

  const recu = await createRecuPaiement({
    organisationId: params.organisationId || facture.organisationId || null,
    factureId: params.factureId,
    ordonnanceId: params.ordonnanceId || facture.ordonnanceId || "",
    reglementId: (reglement as any).$id || (reglement as any).id,
    numeroRecu,
    patientNom: (facture as any).patientNom || "",
    assureId: facture.assureId || "",
    montantPaye: params.montant,
    modePaiement: params.modePaiement || "",
    reference: params.reference || "",
    datePaiement: (reglement as any).datePaiement || new Date().toISOString(),
    soldeRestant: factureMiseAJour.soldePatient || 0,
    commentaire: params.commentaire || "",
    utilisateurId: params.utilisateurId,
  });
  const recuId = (recu as any).$id || (recu as any).id || "";

  await createJournalCaisseEntry({
    organisationId: params.organisationId || facture.organisationId || null,
    factureId: params.factureId,
    ordonnanceId: params.ordonnanceId || facture.ordonnanceId || "",
    reglementId: (reglement as any).$id || (reglement as any).id,
    recuId,
    typeMouvement: "encaissement",
    libelle: "Paiement patient",
    montant: params.montant,
    modePaiement: params.modePaiement || "",
    reference: params.reference || numeroRecu,
    utilisateurId: params.utilisateurId,
    patientNom: (facture as any).patientNom || "",
    assureId: facture.assureId || "",
    commentaire: params.commentaire || "",
  });

  return {
    reglement,
    facture: factureMiseAJour,
    recu,
  };
}
