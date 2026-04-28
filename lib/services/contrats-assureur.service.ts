import { ID, Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { Contrat, TypeAssurance } from "@/types";

type AppDoc<T> = T & {
  id: string;
  $id: string;
};

function toAppDoc<T>(doc: any): AppDoc<T> {
  return {
    ...doc,
    id: doc.$id || doc.id,
  } as unknown as AppDoc<T>;
}

export type ProduitAssurance = {
  id: string;
  $id?: string;
  organisationId: string;
  nom: string;
  typeAssurance: TypeAssurance;
  description?: string;
  tauxCouvertureConsultation?: number;
  tauxCouverturePharmacie?: number;
  tauxCouvertureHospitalisation?: number;
  plafondAnnuel?: number;
  plafondParActe?: number;
  primeMensuelle?: number;
  statut: "actif" | "inactif";
  dateCreation: string;
  creePar: string;
};

export async function getProduitsActifsAssureur(organisationId: string) {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.PRODUITS_ASSURANCE,
    [
      Query.equal("organisationId", organisationId),
      Query.equal("statut", "actif"),
      Query.orderDesc("dateCreation"),
      Query.limit(100),
    ],
  );

  return res.documents.map((doc) => toAppDoc<ProduitAssurance>(doc));
}

export async function getProduitAssuranceById(produitId: string) {
  const doc = await databases.getDocument(
    DB_ID,
    COLLECTIONS.PRODUITS_ASSURANCE,
    produitId,
  );

  return toAppDoc<ProduitAssurance>(doc);
}

export async function getContratsAssureur(params: {
  assureurId: string;
  organisationId?: string | null;
}) {
  const queries = [
    Query.equal("assureurId", params.assureurId),
    Query.orderDesc("dateDebut"),
    Query.limit(200),
  ];

  if (params.organisationId) {
    queries.unshift(Query.equal("organisationId", params.organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.CONTRATS,
    queries,
  );

  return res.documents.map((doc) => toAppDoc<Contrat>(doc));
}

export async function createContratAssureur(params: {
  organisationId: string;
  assureurId: string;
  assureId: string;
  produitId: string;
  dateDebut: string;
  dateFin: string;
}) {
  const produit = await getProduitAssuranceById(params.produitId);

  const numeroContrat = `CTR-${Date.now()}`;

  const payload = {
    organisationId: params.organisationId,
    assureurId: params.assureurId,
    assureId: params.assureId,

    produitId: params.produitId,
    numeroContrat,

    typeAssurance: produit.typeAssurance,
    statut: "actif",

    dateDebut: params.dateDebut,
    dateFin: params.dateFin,

    prime: produit.primeMensuelle || 0,

    // Pour l’instant on utilise pharmacie comme taux global
    tauxCouverture: produit.tauxCouverturePharmacie || 0,

    plafondAnnuel: produit.plafondAnnuel || 0,
    plafondParActe: produit.plafondParActe || 0,
    consommationAnnuelle: 0,
    statutPaiementPrime: "a_jour",
  };

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.CONTRATS,
    ID.unique(),
    payload,
  );

  return toAppDoc<Contrat>(doc);
}

export async function getContratById(contratId: string) {
  const doc = await databases.getDocument(
    DB_ID,
    COLLECTIONS.CONTRATS,
    contratId,
  );

  return toAppDoc<Contrat>(doc);
}
