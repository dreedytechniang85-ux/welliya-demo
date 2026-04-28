import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type {
  Contrat,
  PriseEnCharge,
  User,
  StatutPriseEnCharge,
} from "@/types";

type AppDoc<T> = T & {
  id: string;
  $id: string;
  $createdAt?: string;
  $updatedAt?: string;
};

function toAppDoc<T>(doc: any): AppDoc<T> {
  return {
    ...doc,
    id: doc.$id || doc.id,
  } as unknown as AppDoc<T>;
}

export async function getDemandesAssureur(params: {
  assureurId: string;
  organisationId?: string | null;
}) {
  const queries = [
    Query.equal("assureurId", params.assureurId),
    Query.orderDesc("dateCreation"),
    Query.limit(200),
  ];

  if (params.organisationId) {
    queries.unshift(Query.equal("organisationId", params.organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    queries,
  );

  return res.documents.map((doc) => toAppDoc<PriseEnCharge>(doc));
}

export async function getDemandeAssureurById(id: string) {
  const doc = await databases.getDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    id,
  );

  return toAppDoc<PriseEnCharge>(doc);
}

export async function traiterDemandePriseEnCharge(params: {
  id: string;
  statut: StatutPriseEnCharge;
  montantValide?: number;
  commentaire?: string;
  traitePar: string;
}) {
  const payload: Partial<PriseEnCharge> = {
    statut: params.statut,
    commentaire: params.commentaire || "",
    dateTraitement: new Date().toISOString(),
    traitePar: params.traitePar,
  };

  if (
    params.statut === "acceptee" ||
    params.statut === "partiellement_acceptee" ||
    params.statut === "remboursee"
  ) {
    payload.montantValide = params.montantValide || 0;
  }

  if (params.statut === "rejetee") {
    payload.montantValide = 0;
  }

  const doc = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    params.id,
    payload,
  );

  return toAppDoc<PriseEnCharge>(doc);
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

export async function getAssuresAssureur(params: {
  assureurId: string;
  organisationId?: string | null;
}) {
  const contrats = await getContratsAssureur(params);

  const assureIds = Array.from(
    new Set(contrats.map((contrat) => contrat.assureId).filter(Boolean)),
  );

  if (assureIds.length === 0) return [];

  const res = await databases.listDocuments(DB_ID, COLLECTIONS.USERS, [
    Query.equal("$id", assureIds),
    Query.limit(200),
  ]);

  return res.documents.map((doc) => toAppDoc<User>(doc));
}

export async function getRemboursementsAssureur(params: {
  assureurId: string;
  organisationId?: string | null;
}) {
  const queries = [
    Query.equal("assureurId", params.assureurId),
    Query.equal("statut", ["acceptee", "partiellement_acceptee", "remboursee"]),
    Query.orderDesc("dateCreation"),
    Query.limit(200),
  ];

  if (params.organisationId) {
    queries.unshift(Query.equal("organisationId", params.organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.PRISES_EN_CHARGE,
    queries,
  );

  return res.documents.map((doc) => toAppDoc<PriseEnCharge>(doc));
}
