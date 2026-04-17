import { ID, Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type {
  CouvertureOrdonnance,
  FactureTiersPayant,
  Ordonnance,
  PriseEnCharge,
  ReglementTiersPayant,
  ModeReglement,
  RecuPaiement,
} from "@/types";
import { getContratActifByAssure } from "@/lib/services/contrat.service";
import { createJournalCaisseEntry } from "@/lib/services/caisse.service";

function getDocId(doc: { $id?: string; id?: string }) {
  return doc.$id || doc.id || "";
}

export async function calculerCouvertureOrdonnance(
  ordonnance: Ordonnance,
): Promise<CouvertureOrdonnance> {
  const montantTotal = ordonnance.montantTotal || 0;
  const contrat = await getContratActifByAssure(ordonnance.assureId);

  if (!contrat) {
    return {
      contratId: null,
      assureurId: null,
      contratStatut: "introuvable",
      tauxCouverture: 0,
      montantTotal,
      montantCouvert: 0,
      montantPatient: montantTotal,
      tiersPayantApplicable: false,
      motifBlocage: "Aucun contrat actif trouvé",
    };
  }

  const tauxCouverture = contrat.tauxCouverture || 0;
  const montantCouvert = Math.round(montantTotal * (tauxCouverture / 100));
  const montantPatient = Math.max(0, montantTotal - montantCouvert);

  return {
    contratId: contrat.id,
    assureurId: contrat.assureurId,
    typeAssurance: contrat.typeAssurance,
    contratStatut: "trouve",
    tauxCouverture,
    montantTotal,
    montantCouvert,
    montantPatient,
    tiersPayantApplicable: tauxCouverture > 0,
  };
}

export async function getFactureByOrdonnanceId(ordonnanceId: string) {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    [Query.equal("ordonnanceId", ordonnanceId), Query.limit(1)],
  );

  return (res.documents[0] || null) as unknown as FactureTiersPayant | null;
}

export async function creerFactureTiersPayantDepuisOrdonnance(params: {
  ordonnance: Ordonnance;
  pharmacienId: string;
}) {
  const existing = await getFactureByOrdonnanceId(params.ordonnance.id);

  if (existing) return existing;

  const couverture = await calculerCouvertureOrdonnance(params.ordonnance);

  const payload = {
    organisationId: params.ordonnance.organisationId || null,
    ordonnanceId: params.ordonnance.id,
    consultationId: params.ordonnance.consultationId,
    assureId: params.ordonnance.assureId,
    patientNom: params.ordonnance.patientNom || "",
    pharmacienId: params.pharmacienId,
    assureurId: couverture.assureurId || null,
    contratId: couverture.contratId || null,
    montantTotal: couverture.montantTotal,
    tauxCouverture: couverture.tauxCouverture,
    montantCouvert: couverture.montantCouvert,
    montantPatient: couverture.montantPatient,
    montantPayePatient: 0,
    montantPayeAssureur: 0,
    soldePatient: couverture.montantPatient,
    soldeAssureur: couverture.montantCouvert,
    statut: "emise",
    dateCreation: new Date().toISOString(),
    dateValidation: "",
    datePaiement: "",
    motifRejet: "",
  };

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    ID.unique(),
    payload,
  );

  return doc as unknown as FactureTiersPayant;
}

export async function creerPriseEnChargeDepuisFacture(params: {
  facture: FactureTiersPayant;
}) {
  const facture = params.facture;

  const factureId = getDocId(facture);

  if (
    !facture.assureurId ||
    !facture.contratId ||
    (facture.montantCouvert || 0) <= 0
  ) {
    return null;
  }

  const existing = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    [Query.equal("factureId", factureId), Query.limit(1)],
  );

  if (existing.documents.length > 0) {
    return existing.documents[0];
  }

  return await databases.createDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    ID.unique(),
    {
      organisationId: facture.organisationId || null,
      factureId,
      ordonnanceId: facture.ordonnanceId,
      assureId: facture.assureId,
      patientNom: facture.patientNom || "",
      assureurId: facture.assureurId,
      contratId: facture.contratId,
      tauxCouverture: facture.tauxCouverture,
      montantDemande: facture.montantCouvert,
      montantValide: 0,
      montantRejete: 0,
      statut: "en_attente",
      commentaire: "",
      dateCreation: new Date().toISOString(),
      dateTraitement: "",
      traitePar: "",
    },
  );
}

export async function getFacturesTiersPayantPharmacien(
  organisationId?: string | null,
) {
  const queries = [Query.orderDesc("dateCreation"), Query.limit(200)];

  if (organisationId) {
    queries.unshift(Query.equal("organisationId", organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    queries,
  );

  return res.documents as unknown as FactureTiersPayant[];
}

export async function getPriseEnChargeByFactureId(factureId: string) {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    [Query.equal("factureId", factureId), Query.limit(1)],
  );

  return (res.documents[0] || null) as unknown as PriseEnCharge | null;
}

export async function getDossiersTiersPayantPharmacien(
  organisationId?: string | null,
) {
  const factures = await getFacturesTiersPayantPharmacien(organisationId);

  const dossiers = await Promise.all(
    factures.map(async (facture) => {
      const factureId = getDocId(facture);
      const priseEnCharge = await getPriseEnChargeByFactureId(factureId);

      return {
        ...facture,
        id: factureId,
        priseEnCharge,
      };
    }),
  );

  return dossiers;
}

export async function getFactureTiersPayantById(id: string) {
  const res = await databases.getDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    id,
  );

  return res as unknown as FactureTiersPayant;
}

export async function getReglementsByFactureId(factureId: string) {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.REGLEMENTS_TIERS_PAYANT,
    [
      Query.equal("factureId", factureId),
      Query.orderDesc("datePaiement"),
      Query.limit(200),
    ],
  );

  return res.documents as unknown as ReglementTiersPayant[];
}

export async function getRecuByReglementId(reglementId: string) {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.RECU_PAIEMENTS, [
    Query.equal("reglementId", reglementId),
    Query.limit(1),
  ]);

  return (res.documents[0] || null) as unknown as RecuPaiement | null;
}

export async function creerRecuPaiementDepuisReglement(params: {
  facture: FactureTiersPayant;
  reglement: ReglementTiersPayant;
  utilisateurId: string;
}) {
  const reglementId = getDocId(params.reglement);
  const existing = await getRecuByReglementId(reglementId);

  if (existing) return existing;

  const factureId = getDocId(params.facture);
  const numeroRecu = `RC-${Date.now()}`;

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.RECU_PAIEMENTS,
    ID.unique(),
    {
      organisationId: params.facture.organisationId || null,
      factureId,
      ordonnanceId: params.facture.ordonnanceId || "",
      reglementId,
      numeroRecu,
      patientNom: params.facture.patientNom || "",
      assureId: params.facture.assureId || "",
      montantPaye: params.reglement.montant,
      modePaiement: params.reglement.modePaiement || "",
      reference: params.reglement.reference || "",
      datePaiement: params.reglement.datePaiement,
      soldeRestant: params.facture.soldePatient || 0,
      commentaire: params.reglement.commentaire || "",
      pdfUrl: "",
      utilisateurId: params.utilisateurId,
    },
  );

  return doc as unknown as RecuPaiement;
}

export async function mettreAJourStatutPaiementOrdonnance(params: {
  ordonnanceId: string;
  statutPaiement: "facture" | "paye" | "en_attente";
}) {
  return await databases.updateDocument(
    DB_ID,
    COLLECTIONS.ORDONNANCES,
    params.ordonnanceId,
    {
      statutPaiement: params.statutPaiement,
    },
  );
}

export async function enregistrerReglementPatient(params: {
  factureId: string;
  sessionCaisseId?: string;
  utilisateurId: string;
  montant: number;
  modePaiement: ModeReglement;
  reference?: string;
  commentaire?: string;
}) {
  if (!params.factureId) {
    throw new Error("Facture introuvable");
  }

  if (!params.utilisateurId) {
    throw new Error("Utilisateur introuvable");
  }

  if (!params.montant || params.montant <= 0) {
    throw new Error("Le montant doit être supérieur à 0");
  }

  const facture = await getFactureTiersPayantById(params.factureId);
  const factureId = getDocId(facture);

  const soldePatientActuel = Number(facture.soldePatient || 0);

  if (soldePatientActuel <= 0) {
    throw new Error("Cette facture ne présente plus de solde patient");
  }

  if (params.montant > soldePatientActuel) {
    throw new Error(
      `Le montant dépasse le solde patient restant (${soldePatientActuel} F)`,
    );
  }

  const datePaiement = new Date().toISOString();

  const reglement = await databases.createDocument(
    DB_ID,
    COLLECTIONS.REGLEMENTS_TIERS_PAYANT,
    ID.unique(),
    {
      organisationId: facture.organisationId || null,
      factureId,
      ordonnanceId: facture.ordonnanceId || "",
      payeur: "patient",
      montant: params.montant,
      modePaiement: params.modePaiement,
      reference: params.reference || "",
      datePaiement,
      utilisateurId: params.utilisateurId,
      commentaire: params.commentaire || "",
    },
  );

  const nouveauMontantPayePatient =
    Number(facture.montantPayePatient || 0) + params.montant;
  const nouveauSoldePatient = Math.max(
    0,
    Number(facture.montantPatient || 0) - nouveauMontantPayePatient,
  );

  const nouveauStatutFacture =
    nouveauSoldePatient <= 0
      ? Number(facture.soldeAssureur || 0) > 0
        ? "payee_partiellement"
        : "payee"
      : "payee_partiellement";

  const factureMiseAJour = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.FACTURES_TIERS_PAYANT,
    factureId,
    {
      montantPayePatient: nouveauMontantPayePatient,
      soldePatient: nouveauSoldePatient,
      statut: nouveauStatutFacture,
      datePaiement: datePaiement,
    },
  );

  if (params.sessionCaisseId) {
    await createJournalCaisseEntry({
      organisationId: facture.organisationId || null,
      sessionCaisseId: params.sessionCaisseId,
      factureId,
      ordonnanceId: facture.ordonnanceId || "",
      reglementId: getDocId(reglement),
      typeMouvement: "encaissement",
      libelle: `Paiement patient - ${facture.patientNom || facture.assureId}`,
      montant: params.montant,
      modePaiement: params.modePaiement,
      reference: params.reference || "",
      dateOperation: datePaiement,
      utilisateurId: params.utilisateurId,
      patientNom: facture.patientNom || "",
      assureId: facture.assureId,
      commentaire: params.commentaire || "",
    });
  }

  const recu = await creerRecuPaiementDepuisReglement({
    facture: {
      ...(facture as any),
      ...(factureMiseAJour as any),
      id: factureId,
    },
    reglement: {
      ...(reglement as any),
      id: getDocId(reglement),
    } as ReglementTiersPayant,
    utilisateurId: params.utilisateurId,
  });

  if (facture.ordonnanceId) {
    await mettreAJourStatutPaiementOrdonnance({
      ordonnanceId: facture.ordonnanceId,
      statutPaiement: nouveauSoldePatient <= 0 ? "paye" : "en_attente",
    });
  }

  return {
    facture: factureMiseAJour as unknown as FactureTiersPayant,
    reglement: reglement as unknown as ReglementTiersPayant,
    recu,
  };
}
