"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  RefreshCcw,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { getAssureurDashboardData } from "@/lib/services/assureur-dashboard.service";
import type { StatutPriseEnCharge } from "@/types";

type DashboardData = Awaited<ReturnType<typeof getAssureurDashboardData>>;

function formatMontant(value?: number | null) {
  return new Intl.NumberFormat("fr-FR").format(value || 0) + " F CFA";
}

function formatDate(value?: string) {
  if (!value) return "-";

  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value.slice(0, 16).replace("T", " ");
  }
}

function labelStatutPEC(statut?: StatutPriseEnCharge | string) {
  switch (statut) {
    case "remboursee":
      return "Remboursée";
    case "acceptee":
      return "Acceptée";
    case "partiellement_acceptee":
      return "Acceptée partiellement";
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

function getPECBadgeClass(statut?: StatutPriseEnCharge | string) {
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

export default function AssureurDashboardPage() {
  const { user, isLoading: authLoading } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getAssureurDashboardData({
        assureurId: user.id,
        organisationId: user.organisationId || null,
      });

      setData(result);
    } catch (err) {
      console.error("Erreur chargement dashboard assureur :", err);
      setError("Impossible de charger le tableau de bord assureur.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.id, user?.organisationId]);

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Tableau de bord Assureur
            </h1>
            <p className="text-muted-foreground mt-1">
              Gestion des contrats, prises en charge et remboursements.
            </p>
          </div>

          <Button variant="outline" onClick={loadDashboard} disabled={loading}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            Actualiser
          </Button>
        </div>

        {authLoading || loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement du tableau de bord...
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="space-y-4 py-8 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <Button variant="outline" onClick={loadDashboard}>
                Réessayer
              </Button>
            </CardContent>
          </Card>
        ) : !data ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune donnée disponible pour le moment.
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Contrats actifs"
                value={data.nbContratsActifs}
                icon={<FileText className="h-5 w-5 text-portal-assureur" />}
              />

              <StatCard
                title="Assurés couverts"
                value={data.nbAssures}
                icon={<Users className="h-5 w-5 text-blue-500" />}
              />

              <StatCard
                title="Demandes en attente"
                value={data.nbDemandesEnAttente}
                icon={<Wallet className="h-5 w-5 text-yellow-500" />}
              />

              <StatCard
                title="Montant à rembourser"
                value={formatMontant(data.montantTotalARembourser)}
                subtitle={`${data.nbDemandesRemboursees} dossier(s) remboursé(s)`}
                icon={<CheckCircle2 className="h-5 w-5 text-green-600" />}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Répartition par produit
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  {data.repartitionParProduit.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Aucun contrat trouvé.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {data.repartitionParProduit.map((product) => (
                        <div key={product.label} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">{product.label}</span>
                            <span className="text-muted-foreground">
                              {product.count} contrat(s) — {product.pct}%
                            </span>
                          </div>

                          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                            <div
                              className={`h-full rounded-full ${product.color}`}
                              style={{ width: `${product.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">Demandes récentes</CardTitle>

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
                          className="flex flex-col gap-3 border-b py-3 last:border-0 md:flex-row md:items-center md:justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <ShieldCheck className="h-4 w-4 text-portal-assureur" />
                              <p className="text-sm font-medium">
                                {demande.patientNom || demande.assureId}
                              </p>
                            </div>

                            <p className="mt-1 text-xs text-muted-foreground">
                              {formatDate(demande.dateCreation)} —{" "}
                              {formatMontant(
                                demande.montantValide || demande.montantDemande,
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-1 text-xs ${getPECBadgeClass(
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
