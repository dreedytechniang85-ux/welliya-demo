import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { Contrat } from "@/types";

export async function getContratsByAssure(assureId: string) {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.CONTRATS, [
    Query.equal("assureId", assureId),
    Query.orderDesc("dateDebut"),
  ]);

  return res.documents as unknown as Contrat[];
}

export function isContratActif(contrat: Contrat) {
  const now = new Date();
  const debut = new Date(contrat.dateDebut);
  const fin = new Date(contrat.dateFin);

  return contrat.statut === "actif" && now >= debut && now <= fin;
}

export async function getContratActifByAssure(assureId: string) {
  const contrats = await getContratsByAssure(assureId);
  return contrats.find(isContratActif) || null;
}
