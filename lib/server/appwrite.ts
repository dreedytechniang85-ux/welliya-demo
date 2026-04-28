// lib/server/appwrite.ts

import { cookies } from "next/headers";
import {
  Account,
  Client,
  Databases,
  ID,
  Permission,
  Role,
  Storage,
  Users,
} from "node-appwrite";

const endpoint = process.env.APPWRITE_ENDPOINT!;
const projectId = process.env.APPWRITE_PROJECT_ID!;
const apiKey = process.env.APPWRITE_KEY!;
const databaseId = process.env.APPWRITE_DATABASE_ID!;

const usersCollectionId = process.env.APPWRITE_USERS_COLLECTION_ID!;
const profilsCollectionId = process.env.APPWRITE_PROFILS_COLLECTION_ID!;
const consultationsCollectionId =
  process.env.APPWRITE_CONSULTATIONS_COLLECTION_ID!;
const organisationsCollectionId =
  process.env.APPWRITE_ORGANISATIONS_COLLECTION_ID!;
const contratsCollectionId = process.env.APPWRITE_CONTRATS_COLLECTION_ID!;
const sinistresCollectionId = process.env.APPWRITE_SINISTRES_COLLECTION_ID!;
const paiementsCollectionId = process.env.APPWRITE_PAIEMENTS_COLLECTION_ID!;
const ordonnancesCollectionId = process.env.APPWRITE_ORDONNANCES_COLLECTION_ID!;
const stocksCollectionId = process.env.APPWRITE_STOCKS_COLLECTION_ID!;
const facturesTiersPayantCollectionId =
  process.env.APPWRITE_FACTURES_TIERS_PAYANT_COLLECTION_ID!;
const prisesEnChargeCollectionId =
  process.env.APPWRITE_PRISES_EN_CHARGE_COLLECTION_ID!;
const reglementsTiersPayantCollectionId =
  process.env.APPWRITE_REGLEMENTS_TIERS_PAYANT_COLLECTION_ID!;
const mouvementsStockCollectionId =
  process.env.APPWRITE_MOUVEMENTS_STOCK_COLLECTION_ID!;
const recuPaiementsCollectionId =
  process.env.APPWRITE_RECU_PAIEMENTS_COLLECTION_ID!;
const caisseJournalCollectionId =
  process.env.APPWRITE_CAISSE_JOURNAL_COLLECTION_ID!;
const sessionsCaisseCollectionId =
  process.env.APPWRITE_SESSIONS_CAISSE_COLLECTION_ID!;

// NOUVEAU
const dossiersMedicauxCollectionId =
  process.env.APPWRITE_DOSSIERS_MEDICAUX_COLLECTION_ID!;

const documentsMedicauxCollectionId =
  process.env.APPWRITE_DOCUMENTS_MEDICAUX_COLLECTION_ID!;
const accesDmpCollectionId = process.env.APPWRITE_ACCES_DMP_COLLECTION_ID!;
const journalAccesDmpCollectionId =
  process.env.APPWRITE_JOURNAL_ACCES_DMP_COLLECTION_ID!;
const antecedentsCollectionId = process.env.APPWRITE_ANTECEDENTS_COLLECTION_ID!;
const disponibilitesMedecinsCollectionId =
  process.env.APPWRITE_DISPONIBILITES_MEDECINS_COLLECTION_ID!;
const produitsAssuranceCollectionId =
  process.env.APPWRITE_PRODUITS_ASSURANCE_COLLECTION_ID!;

export const SESSION_COOKIE = "weliya-session";

export const COLLECTIONS = {
  USERS: usersCollectionId,
  PROFILS: profilsCollectionId,
  CONSULTATIONS: consultationsCollectionId,
  ORGANISATIONS: organisationsCollectionId,
  CONTRATS: contratsCollectionId,
  SINISTRES: sinistresCollectionId,
  PAIEMENTS: paiementsCollectionId,
  ORDONNANCES: ordonnancesCollectionId,
  STOCKS: stocksCollectionId,
  FACTURES_TIERS_PAYANT: facturesTiersPayantCollectionId,
  PRISES_EN_CHARGE: prisesEnChargeCollectionId,
  REGLEMENTS_TIERS_PAYANT: reglementsTiersPayantCollectionId,
  MOUVEMENTS_STOCK: mouvementsStockCollectionId,
  RECU_PAIEMENTS: recuPaiementsCollectionId,
  CAISSE_JOURNAL: caisseJournalCollectionId,
  SESSIONS_CAISSE: sessionsCaisseCollectionId,
  JOURNAL_CAISSE_DMP: journalAccesDmpCollectionId,

  // NOUVEAU
  DOSSIERS_MEDICAUX: dossiersMedicauxCollectionId,
  DOCUMENTS_MEDICAUX: documentsMedicauxCollectionId,
  ACCES_DMP: accesDmpCollectionId,
  JOURNAL_ACCES_DMP: journalAccesDmpCollectionId,
  ANTECEDENTS: antecedentsCollectionId,
  DISPONIBILITES_MEDECINS: disponibilitesMedecinsCollectionId,
  PRODUITS_ASSURANCE: produitsAssuranceCollectionId,
} as const;

// Client admin : API key, seulement côté serveur
export function createAdminClient() {
  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId)
    .setKey(apiKey);

  return {
    client,
    account: new Account(client),
    databases: new Databases(client),
    storage: new Storage(client),
    users: new Users(client),
  };
}

// Client session : basé sur le cookie de session
export async function createSessionClient(sessionSecret?: string) {
  const cookieStore = await cookies();
  const secret = sessionSecret || cookieStore.get(SESSION_COOKIE)?.value;

  if (!secret) {
    throw new Error("Aucune session trouvée");
  }

  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId)
    .setSession(secret);

  return {
    client,
    account: new Account(client),
    databases: new Databases(client),
    storage: new Storage(client),
  };
}

export function buildPermissions(userId: string) {
  return [
    Permission.read(Role.user(userId)),
    Permission.update(Role.user(userId)),
    Permission.delete(Role.user(userId)),
  ];
}

export { ID, databaseId };
