import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { Contrat, PriseEnCharge, TypeAssurance } from "@/types";

type AppwriteDocument<T> = T & {
  $id: string;
  $createdAt?: string;
  $updatedAt?: string;
};

type RepartitionProduit = {
  label: string;
  type: TypeAssurance;
  count: number;
  pct: number;
  color: string;
};

type DemandeRecente = AppwriteDocument<PriseEnCharge> & {
  id: string;
};

export type AssureurDashboardData = {
  nbContratsActifs: number;
  nbAssures: number;
  nbDemandesEnAttente: number;
  nbDemandesRemboursees: number;
  montantTotalARembourser: number;
  repartitionParProduit: RepartitionProduit[];
  demandesRecentes: DemandeRecente[];
};

function isContratActif(contrat: Contrat) {
  const now = new Date();
  const debut = contrat.dateDebut ? new Date(contrat.dateDebut) : null;
  const fin = contrat.dateFin ? new Date(contrat.dateFin) : null;

  if (!debut || !fin) return contrat.statut === "actif";

  return contrat.statut === "actif" && now >= debut && now <= fin;
}

function getMontantARembourser(item: PriseEnCharge) {
  if (item.statut === "rejetee" || item.statut === "remboursee") {
    return 0;
  }

  if (item.statut === "acceptee" || item.statut === "partiellement_acceptee") {
    return item.montantValide || item.montantDemande || 0;
  }

  return item.montantDemande || 0;
}

export async function getAssureurDashboardData(params: {
  assureurId: string;
  organisationId?: string | null;
}): Promise<AssureurDashboardData> {
  const { assureurId, organisationId } = params;

  if (!assureurId) {
    throw new Error("assureurId manquant");
  }

  const contratQueries = [
    Query.equal("assureurId", assureurId),
    Query.limit(500),
  ];

  const pecQueries = [
    Query.equal("assureurId", assureurId),
    Query.orderDesc("dateCreation"),
    Query.limit(500),
  ];

  if (organisationId) {
    contratQueries.unshift(Query.equal("organisationId", organisationId));
    pecQueries.unshift(Query.equal("organisationId", organisationId));
  }

  const [contratsRes, pecRes] = await Promise.all([
    databases.listDocuments(DB_ID, COLLECTIONS.CONTRATS, contratQueries),
    databases.listDocuments(DB_ID, COLLECTIONS.PRISES_EN_CHARGE, pecQueries),
  ]);

  const contrats =
    contratsRes.documents as unknown as AppwriteDocument<Contrat>[];
  const prisesEnCharge =
    pecRes.documents as unknown as AppwriteDocument<PriseEnCharge>[];

  const contratsActifs = contrats.filter(isContratActif);

  const assureIds = new Set(
    contratsActifs
      .map((contrat) => contrat.assureId)
      .filter((id): id is string => Boolean(id)),
  );

  const demandesEnAttente = prisesEnCharge.filter((item) =>
    ["en_attente", "en_etude"].includes(item.statut),
  );

  const montantTotalARembourser = prisesEnCharge.reduce((sum, item) => {
    return sum + getMontantARembourser(item);
  }, 0);

  const nbDemandesRemboursees = prisesEnCharge.filter(
    (item) => item.statut === "remboursee",
  ).length;

  const repartitionBase: Array<{
    label: string;
    type: TypeAssurance;
    color: string;
  }> = [
    {
      label: "CMU",
      type: "cmu",
      color: "bg-portal-assure",
    },
    {
      label: "Mutuelle de santé",
      type: "mutuelle",
      color: "bg-portal-medecin",
    },
    {
      label: "Assurance privée",
      type: "privee",
      color: "bg-portal-assureur",
    },
  ];

  const totalContrats = contrats.length;

  const repartitionParProduit: RepartitionProduit[] = repartitionBase.map(
    (item) => {
      const count = contrats.filter(
        (contrat) => contrat.typeAssurance === item.type,
      ).length;

      const pct =
        totalContrats > 0 ? Math.round((count / totalContrats) * 100) : 0;

      return {
        label: item.label,
        type: item.type,
        count,
        pct,
        color: item.color,
      };
    },
  );

  const demandesRecentes: DemandeRecente[] = prisesEnCharge
    .slice(0, 6)
    .map((item) => ({
      ...item,
      id: item.$id,
    }));

  return {
    nbContratsActifs: contratsActifs.length,
    nbAssures: assureIds.size,
    nbDemandesEnAttente: demandesEnAttente.length,
    nbDemandesRemboursees,
    montantTotalARembourser,
    repartitionParProduit,
    demandesRecentes,
  };
}
