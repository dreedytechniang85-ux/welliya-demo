"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import {
  Receipt,
  Search,
  CalendarDays,
  Shield,
  CreditCard,
  FileText,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { getAssureData } from "@/lib/services/assure.service";

type PriseEnChargeItem = {
  $id?: string;
  id?: string;
  factureId?: string;
  ordonnanceId?: string;
  assureId?: string;
  patientNom?: string;
  assureurId?: string;
  contratId?: string | null;
  tauxCouverture?: number;
  montantDemande?: number;
  montantValide?: number;
  montantRejete?: number;
  statut?:
    | "en_attente"
    | "en_etude"
    | "acceptee"
    | "rejetee"
    | "partiellement_acceptee"
    | "remboursee";
  commentaire?: string;
  dateCreation?: string;
  dateTraitement?: string;
  traitePar?: string;
};

type AssureDataResponse = {
  prisesEnCharge?: PriseEnChargeItem[];
};

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 10);
}

function formatDateTime(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
}

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function getDocId(doc: { $id?: string; id?: string }) {
  return doc.$id || doc.id || "";
}

function labelStatutPEC(statut?: string) {
  switch (statut) {
    case "en_attente":
      return "En attente";
    case "en_etude":
      return "En étude";
    case "acceptee":
      return "Acceptée";
    case "rejetee":
      return "Rejetée";
    case "partiellement_acceptee":
      return "Partiellement acceptée";
    case "remboursee":
      return "Remboursée";
    default:
      return statut || "-";
  }
}

function getBadgeClass(statut?: string) {
  switch (statut) {
    case "acceptee":
    case "remboursee":
      return "bg-green-100 text-green-700";
    case "en_attente":
    case "en_etude":
      return "bg-yellow-100 text-yellow-700";
    case "partiellement_acceptee":
      return "bg-orange-100 text-orange-700";
    case "rejetee":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function AssurePrisesEnChargePage() {
  const { user } = useAuth();

  const [prisesEnCharge, setPrisesEnCharge] = useState<PriseEnChargeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadPrisesEnCharge = useCallback(
    async (showLoader = false, silent = false) => {
      try {
        if (showLoader) setLoading(true);
        if (!showLoader && !silent) setRefreshing(true);
        if (!silent) setError("");

        const data = (await getAssureData()) as AssureDataResponse;
        setPrisesEnCharge(data.prisesEnCharge || []);
      } catch (err) {
        console.error("Erreur chargement prises en charge assuré :", err);
        if (!silent) {
          setError("Impossible de charger vos prises en charge");
        }
      } finally {
        if (showLoader) setLoading(false);
        if (!showLoader && !silent) setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!user) return;
    loadPrisesEnCharge(true);
  }, [user, loadPrisesEnCharge]);

  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      loadPrisesEnCharge(false, true);
    }, 15000);

    return () => clearInterval(interval);
  }, [user, loadPrisesEnCharge]);

  useEffect(() => {
    if (!user) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadPrisesEnCharge(false, true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user, loadPrisesEnCharge]);

  const filteredPrisesEnCharge = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return prisesEnCharge;

    return prisesEnCharge.filter((pec) => {
      const id = getDocId(pec).toLowerCase();
      const assureurId = String(pec.assureurId || "").toLowerCase();
      const factureId = String(pec.factureId || "").toLowerCase();
      const ordonnanceId = String(pec.ordonnanceId || "").toLowerCase();
      const statut = String(pec.statut || "").toLowerCase();
      const commentaire = String(pec.commentaire || "").toLowerCase();

      return (
        id.includes(value) ||
        assureurId.includes(value) ||
        factureId.includes(value) ||
        ordonnanceId.includes(value) ||
        statut.includes(value) ||
        commentaire.includes(value)
      );
    });
  }, [prisesEnCharge, search]);

  return (
    <ProtectedRoute allowedRoles={["assure"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Mes prises en charge
            </h1>
            <p className="text-muted-foreground mt-1">
              Suivez l’état des demandes envoyées à votre assureur
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => loadPrisesEnCharge(false)}
              disabled={refreshing}
            >
              {refreshing ? "Actualisation..." : "Actualiser"}
            </Button>

            <Link href="/assure">
              <Button variant="outline">Retour au tableau de bord</Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Rechercher par assureur, facture, ordonnance, statut..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <p>Chargement...</p>
        ) : error ? (
          <Card>
            <CardContent className="py-6">
              <p className="text-red-600">{error}</p>
            </CardContent>
          </Card>
        ) : filteredPrisesEnCharge.length === 0 ? (
          <Card>
            <CardContent className="py-10 flex flex-col items-center text-center">
              <Receipt className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="font-medium">Aucune prise en charge trouvée</p>
              <p className="text-sm text-muted-foreground mt-1">
                Vous n’avez pas encore de demande de prise en charge ou aucun
                résultat ne correspond à votre recherche.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPrisesEnCharge.map((pec, index) => {
              const pecId = getDocId(pec);

              return (
                <Card key={pecId || index}>
                  <CardContent className="py-5 space-y-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-base">
                            Demande de prise en charge
                          </p>

                          <span
                            className={`text-xs px-2 py-1 rounded ${getBadgeClass(
                              pec.statut,
                            )}`}
                          >
                            {labelStatutPEC(pec.statut)}
                          </span>
                        </div>

                        <div className="grid gap-2 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            Assureur : {pec.assureurId || "-"}
                          </p>

                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            Date création : {formatDateTime(pec.dateCreation)}
                          </p>

                          <p className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Facture : {pec.factureId || "-"}
                          </p>

                          <p className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Ordonnance : {pec.ordonnanceId || "-"}
                          </p>
                        </div>
                      </div>

                      <div className="text-left lg:text-right space-y-2">
                        <p className="text-sm text-muted-foreground">
                          ID : {pecId || "-"}
                        </p>
                        <p className="text-sm font-semibold">
                          Taux couverture : {pec.tauxCouverture || 0}%
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Date traitement : {formatDateTime(pec.dateTraitement)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Traité par : {pec.traitePar || "-"}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-lg border p-3">
                        <p className="text-sm text-muted-foreground">
                          Montant demandé
                        </p>
                        <p className="text-lg font-bold">
                          {formatMontant(pec.montantDemande)}
                        </p>
                      </div>

                      <div className="rounded-lg border p-3">
                        <p className="text-sm text-muted-foreground">
                          Montant validé
                        </p>
                        <p className="text-lg font-bold text-green-700">
                          {formatMontant(pec.montantValide)}
                        </p>
                      </div>

                      <div className="rounded-lg border p-3">
                        <p className="text-sm text-muted-foreground">
                          Montant rejeté
                        </p>
                        <p className="text-lg font-bold text-red-700">
                          {formatMontant(pec.montantRejete)}
                        </p>
                      </div>
                    </div>

                    {pec.commentaire ? (
                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-sm font-medium">Commentaire</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {pec.commentaire}
                        </p>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Link href="/assure/ordonnances">
                        <Button variant="outline" size="sm">
                          Voir mes ordonnances
                        </Button>
                      </Link>

                      <Link href="/assure/paiements">
                        <Button variant="outline" size="sm">
                          Voir mes paiements
                        </Button>
                      </Link>

                      <Link href="/assure/recus">
                        <Button variant="outline" size="sm">
                          Voir mes reçus
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
