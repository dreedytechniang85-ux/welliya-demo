import { ID, Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { JournalCaisse, SessionCaisse } from "@/types";

export async function getJournalCaisse(organisationId?: string | null) {
  const queries = [Query.orderDesc("dateOperation"), Query.limit(300)];

  if (organisationId) {
    queries.unshift(Query.equal("organisationId", organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.CAISSE_JOURNAL,
    queries,
  );

  return res.documents as unknown as JournalCaisse[];
}

export async function getJournalCaisseByDay(
  organisationId?: string | null,
  date?: string,
) {
  const all = await getJournalCaisse(organisationId);

  const target = date || new Date().toISOString().slice(0, 10);

  return all.filter(
    (item) => String(item.dateOperation || "").slice(0, 10) === target,
  );
}

export async function getCaisseDashboard(organisationId?: string | null) {
  const journal = await getJournalCaisse(organisationId);
  const today = new Date().toISOString().slice(0, 10);

  const journalToday = journal.filter(
    (item) => String(item.dateOperation || "").slice(0, 10) === today,
  );

  const totalEncaisse = journalToday
    .filter((item) => item.typeMouvement === "encaissement")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalDecaisse = journalToday
    .filter((item) => item.typeMouvement === "decaissement")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const soldeJour = totalEncaisse - totalDecaisse;

  const parModeMap = new Map<
    string,
    { mode: string; montant: number; count: number }
  >();

  for (const item of journalToday) {
    const mode = item.modePaiement || "non_renseigne";
    const current = parModeMap.get(mode) || {
      mode,
      montant: 0,
      count: 0,
    };

    current.montant += item.montant || 0;
    current.count += 1;

    parModeMap.set(mode, current);
  }

  const repartitionParMode = Array.from(parModeMap.values()).sort(
    (a, b) => b.montant - a.montant,
  );

  return {
    date: today,
    totalEncaisse,
    totalDecaisse,
    soldeJour,
    nbOperations: journalToday.length,
    repartitionParMode,
    journalToday,
  };
}

export async function getSessionCaisseOuverte(params: {
  organisationId?: string | null;
  utilisateurId?: string;
}) {
  const queries = [Query.equal("statut", "ouverte"), Query.limit(20)];

  if (params.organisationId) {
    queries.unshift(Query.equal("organisationId", params.organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.SESSIONS_CAISSE,
    queries,
  );

  const sessions = res.documents as unknown as SessionCaisse[];

  if (params.utilisateurId) {
    return (
      sessions.find((item) => item.utilisateurId === params.utilisateurId) ||
      null
    );
  }

  return sessions[0] || null;
}

export async function ouvrirSessionCaisse(params: {
  organisationId?: string | null;
  utilisateurId: string;
  montantInitial: number;
  commentaireOuverture?: string;
}) {
  if (params.montantInitial < 0) {
    throw new Error("Le montant initial ne peut pas être négatif");
  }

  const sessionExistante = await getSessionCaisseOuverte({
    organisationId: params.organisationId || null,
    utilisateurId: params.utilisateurId,
  });

  if (sessionExistante) {
    throw new Error(
      "Une session de caisse est déjà ouverte pour cet utilisateur",
    );
  }

  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.SESSIONS_CAISSE,
    ID.unique(),
    {
      organisationId: params.organisationId || null,
      utilisateurId: params.utilisateurId,
      dateOuverture: new Date().toISOString(),
      dateCloture: "",
      montantInitial: params.montantInitial,
      totalEncaisseTheorique: 0,
      totalDecaisseTheorique: 0,
      soldeTheorique: params.montantInitial,
      montantPhysiqueCloture: 0,
      ecartCaisse: 0,
      statut: "ouverte",
      commentaireOuverture: params.commentaireOuverture || "",
      commentaireCloture: "",
    },
  );

  return doc as unknown as SessionCaisse;
}

export async function getJournalCaisseBySession(sessionCaisseId: string) {
  const res = await databases.listDocuments(DB_ID, COLLECTIONS.CAISSE_JOURNAL, [
    Query.equal("sessionCaisseId", sessionCaisseId),
    Query.orderDesc("dateOperation"),
    Query.limit(500),
  ]);

  return res.documents as unknown as JournalCaisse[];
}

export async function recalculerSessionCaisse(sessionCaisseId: string) {
  const session = (await databases.getDocument(
    DB_ID,
    COLLECTIONS.SESSIONS_CAISSE,
    sessionCaisseId,
  )) as unknown as SessionCaisse;

  const journal = await getJournalCaisseBySession(sessionCaisseId);

  const totalEncaisseTheorique = journal
    .filter((item) => item.typeMouvement === "encaissement")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalDecaisseTheorique = journal
    .filter((item) => item.typeMouvement === "decaissement")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const soldeTheorique =
    (session.montantInitial || 0) +
    totalEncaisseTheorique -
    totalDecaisseTheorique;

  const updated = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.SESSIONS_CAISSE,
    sessionCaisseId,
    {
      totalEncaisseTheorique,
      totalDecaisseTheorique,
      soldeTheorique,
    },
  );

  return updated as unknown as SessionCaisse;
}

export async function cloturerSessionCaisse(params: {
  sessionCaisseId: string;
  montantPhysiqueCloture: number;
  commentaireCloture?: string;
}) {
  if (params.montantPhysiqueCloture < 0) {
    throw new Error("Le montant physique de clôture ne peut pas être négatif");
  }

  const session = await recalculerSessionCaisse(params.sessionCaisseId);

  const soldeTheorique = session.soldeTheorique || 0;
  const ecartCaisse = params.montantPhysiqueCloture - soldeTheorique;

  const updated = await databases.updateDocument(
    DB_ID,
    COLLECTIONS.SESSIONS_CAISSE,
    params.sessionCaisseId,
    {
      dateCloture: new Date().toISOString(),
      montantPhysiqueCloture: params.montantPhysiqueCloture,
      ecartCaisse,
      statut: "cloturee",
      commentaireCloture: params.commentaireCloture || "",
    },
  );

  return updated as unknown as SessionCaisse;
}

export async function createJournalCaisseEntry(payload: {
  organisationId?: string | null;
  sessionCaisseId?: string;
  factureId?: string;
  ordonnanceId?: string;
  reglementId?: string;
  recuId?: string;
  typeMouvement: "encaissement" | "decaissement";
  libelle: string;
  montant: number;
  modePaiement?: string;
  reference?: string;
  dateOperation?: string;
  utilisateurId: string;
  patientNom?: string;
  assureId?: string;
  commentaire?: string;
}) {
  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.CAISSE_JOURNAL,
    ID.unique(),
    {
      organisationId: payload.organisationId || null,
      sessionCaisseId: payload.sessionCaisseId || "",
      factureId: payload.factureId || "",
      ordonnanceId: payload.ordonnanceId || "",
      reglementId: payload.reglementId || "",
      recuId: payload.recuId || "",
      typeMouvement: payload.typeMouvement,
      libelle: payload.libelle,
      montant: payload.montant,
      modePaiement: payload.modePaiement || "",
      reference: payload.reference || "",
      dateOperation: payload.dateOperation || new Date().toISOString(),
      utilisateurId: payload.utilisateurId,
      patientNom: payload.patientNom || "",
      assureId: payload.assureId || "",
      commentaire: payload.commentaire || "",
    },
  );

  if (payload.sessionCaisseId) {
    await recalculerSessionCaisse(payload.sessionCaisseId);
  }

  return doc as unknown as JournalCaisse;
}
export async function getSessionsCaisse(organisationId?: string | null) {
  const queries = [Query.orderDesc("dateOuverture"), Query.limit(300)];

  if (organisationId) {
    queries.unshift(Query.equal("organisationId", organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.SESSIONS_CAISSE,
    queries,
  );

  return res.documents as unknown as SessionCaisse[];
}

export async function getSessionsCaisseCloturees(
  organisationId?: string | null,
) {
  const sessions = await getSessionsCaisse(organisationId);
  return sessions.filter((item) => item.statut === "cloturee");
}

export async function getSessionCaisseById(sessionCaisseId: string) {
  const res = await databases.getDocument(
    DB_ID,
    COLLECTIONS.SESSIONS_CAISSE,
    sessionCaisseId,
  );

  return res as unknown as SessionCaisse;
}

export async function getRapportClotureSession(sessionCaisseId: string) {
  const session = await getSessionCaisseById(sessionCaisseId);
  const journal = await getJournalCaisseBySession(sessionCaisseId);

  const encaissements = journal.filter(
    (item) => item.typeMouvement === "encaissement",
  );

  const decaissements = journal.filter(
    (item) => item.typeMouvement === "decaissement",
  );

  const totalEncaisse = encaissements.reduce(
    (sum, item) => sum + (item.montant || 0),
    0,
  );

  const totalDecaisse = decaissements.reduce(
    (sum, item) => sum + (item.montant || 0),
    0,
  );

  const soldeTheorique =
    (session.montantInitial || 0) + totalEncaisse - totalDecaisse;

  const totalEspeces = journal
    .filter((item) => item.modePaiement === "especes")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalWave = journal
    .filter((item) => item.modePaiement === "wave")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalOrangeMoney = journal
    .filter((item) => item.modePaiement === "orange_money")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalFreeMoney = journal
    .filter((item) => item.modePaiement === "free_money")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalVirement = journal
    .filter((item) => item.modePaiement === "virement")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  const totalCheque = journal
    .filter((item) => item.modePaiement === "cheque")
    .reduce((sum, item) => sum + (item.montant || 0), 0);

  return {
    session,
    journal,
    encaissements,
    decaissements,
    totalEncaisse,
    totalDecaisse,
    soldeTheorique,
    totalParMode: {
      especes: totalEspeces,
      wave: totalWave,
      orange_money: totalOrangeMoney,
      free_money: totalFreeMoney,
      virement: totalVirement,
      cheque: totalCheque,
    },
  };
}
export async function enregistrerDecaissementCaisse(params: {
  organisationId?: string | null;
  utilisateurId: string;
  sessionCaisseId: string;
  montant: number;
  libelle: string;
  modePaiement?: string;
  reference?: string;
  commentaire?: string;
}) {
  if (!params.sessionCaisseId) {
    throw new Error("Session de caisse introuvable");
  }

  if (!params.libelle.trim()) {
    throw new Error("Le libellé est obligatoire");
  }

  if (!params.montant || params.montant <= 0) {
    throw new Error("Le montant doit être supérieur à 0");
  }

  const mouvement = await createJournalCaisseEntry({
    organisationId: params.organisationId || null,
    sessionCaisseId: params.sessionCaisseId,
    typeMouvement: "decaissement",
    libelle: params.libelle.trim(),
    montant: params.montant,
    modePaiement: params.modePaiement || "especes",
    reference: params.reference || "",
    utilisateurId: params.utilisateurId,
    commentaire: params.commentaire || "",
  });

  const session = await recalculerSessionCaisse(params.sessionCaisseId);

  return {
    mouvement,
    session,
  };
}
