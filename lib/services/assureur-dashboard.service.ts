import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import type { Contrat, PriseEnCharge } from "@/types";

type RepartitionProduit = {
  label: string;
  count: number;
  pct: number;
  color: string;
};

type DemandeRecente = PriseEnCharge & {
  id: string;
};

export async function getAssureurDashboardData(params: {
  assureurId: string;
  organisationId?: string | null;
}) {
  const { assureurId, organisationId } = params;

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

  const contrats = contratsRes.documents as unknown as Contrat[];
  const prisesEnCharge = pecRes.documents as unknown as PriseEnCharge[];

  const now = new Date();

  const contratsActifs = contrats.filter((contrat) => {
    const debut = new Date(contrat.dateDebut);
    const fin = new Date(contrat.dateFin);

    return contrat.statut === "actif" && now >= debut && now <= fin;
  });

  const assureIds = new Set(
    contratsActifs.map((contrat) => contrat.assureId).filter(Boolean),
  );

  const demandesEnAttente = prisesEnCharge.filter((item) =>
    ["en_attente", "en_etude", "acceptee", "partiellement_acceptee"].includes(
      item.statut,
    ),
  );

  const totalARembourser = prisesEnCharge.reduce((sum, item) => {
    if (item.statut === "rejetee" || item.statut === "remboursee") {
      return sum;
    }

    const montantDemande = item.montantDemande || 0;
    const montantValide = item.montantValide || 0;

    const base = montantValide > 0 ? montantValide : montantDemande;
    return sum + base;
  }, 0);

  const rembourseeCount = prisesEnCharge.filter(
    (item) => item.statut === "remboursee",
  ).length;

  const repartitionBase = [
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

  const totalContrats = contrats.length || 1;

  const repartitionParProduit: RepartitionProduit[] = repartitionBase.map(
    (item) => {
      const count = contrats.filter(
        (contrat) => contrat.typeAssurance === item.type,
      ).length;

      const pct = Math.round((count / totalContrats) * 100);

      return {
        label: item.label,
        count,
        pct,
        color: item.color,
      };
    },
  );

  const demandesRecentes: DemandeRecente[] = prisesEnCharge
    .slice(0, 6)
    .map((item: any) => ({
      ...item,
      id: item.$id || item.id,
    }));

  return {
    nbContratsActifs: contratsActifs.length,
    nbAssures: assureIds.size,
    nbDemandesEnAttente: demandesEnAttente.length,
    nbDemandesRemboursees: rembourseeCount,
    montantTotalARembourser: totalARembourser,
    repartitionParProduit,
    demandesRecentes,
  };
}
