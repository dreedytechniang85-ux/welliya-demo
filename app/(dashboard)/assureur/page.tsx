"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Users, Wallet, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { getAssureurDashboardData } from "@/lib/services/assureur-dashboard.service";

type DashboardData = {
  nbContratsActifs: number;
  nbAssures: number;
  nbDemandesEnAttente: number;
  nbDemandesRemboursees: number;
  montantTotalARembourser: number;
  repartitionParProduit: Array<{
    label: string;
    count: number;
    pct: number;
    color: string;
  }>;
  demandesRecentes: Array<{
    id: string;
    patientNom?: string;
    assureId: string;
    montantDemande: number;
    montantValide?: number;
    statut: string;
    dateCreation: string;
  }>;
};

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
}

function labelStatutPEC(statut?: string) {
  switch (statut) {
    case "remboursee":
      return "Remboursée";
    case "acceptee":
      return "Acceptée";
    case "partiellement_acceptee":
      return "Partiellement acceptée";
    case "rejetee":
      return "Rejetée";
    case "en_etude":
      return "En étude";
    case "en_attente":
      return "En attente";
    default:
      return statut || "-";
  }
}

function getPECBadgeClass(statut?: string) {
  switch (statut) {
    case "remboursee":
      return "bg-blue-100 text-blue-700";
    case "acceptee":
      return "bg-green-100 text-green-700";
    case "partiellement_acceptee":
      return "bg-orange-100 text-orange-700";
    case "rejetee":
      return "bg-red-100 text-red-700";
    case "en_etude":
      return "bg-purple-100 text-purple-700";
    case "en_attente":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function AssureurDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);

      const result = await getAssureurDashboardData({
        assureurId: user.id,
        organisationId: user.organisationId || null,
      });

      setData(result);
    } catch (error) {
      console.error("Erreur chargement dashboard assureur :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    loadDashboard();
  }, [user?.id]);

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord Assureur
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestion des contrats, prises en charge et remboursements
          </p>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement du tableau de bord...
            </CardContent>
          </Card>
        ) : !data ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Impossible de charger les données du tableau de bord.
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Contrats actifs"
                value={data.nbContratsActifs}
                icon={<FileText className="h-5 w-5 text-portal-assureur" />}
              />
              <StatCard
                title="Assurés"
                value={data.nbAssures}
                icon={<Users className="h-5 w-5 text-blue-500" />}
              />
              <StatCard
                title="Demandes en attente"
                value={data.nbDemandesEnAttente}
                icon={<Wallet className="h-5 w-5 text-weliya-accent-500" />}
              />
              <StatCard
                title="À rembourser"
                value={formatMontant(data.montantTotalARembourser)}
                subtitle={`${data.nbDemandesRemboursees} dossiers remboursés`}
                icon={<CheckCircle2 className="h-5 w-5 text-weliya-gold-500" />}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Répartition par produit
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.repartitionParProduit.map((product) => (
                      <div key={product.label} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{product.label}</span>
                          <span className="text-muted-foreground">
                            {product.count} contrats ({product.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${product.color}`}
                            style={{ width: `${product.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">
                    Demandes de prise en charge récentes
                  </CardTitle>
                  <Link href="/assureur/demandes">
                    <Button variant="outline" size="sm">
                      Voir tout
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.demandesRecentes.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Aucune demande récente.
                      </p>
                    ) : (
                      data.demandesRecentes.map((demande) => (
                        <div
                          key={demande.id}
                          className="flex items-center justify-between py-2 border-b last:border-0"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">
                                {demande.patientNom || demande.assureId}
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(demande.dateCreation)} —{" "}
                              {formatMontant(
                                demande.montantValide || demande.montantDemande,
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${getPECBadgeClass(
                                demande.statut,
                              )}`}
                            >
                              {labelStatutPEC(demande.statut)}
                            </span>

                            <Link href={`/assureur/demandes/${demande.id}`}>
                              <Button variant="outline" size="sm">
                                Ouvrir
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
