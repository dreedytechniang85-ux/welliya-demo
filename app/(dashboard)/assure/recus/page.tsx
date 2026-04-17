"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  CalendarDays,
  CreditCard,
  Receipt,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { getAssureData } from "@/lib/services/assure.service";

type RecuItem = {
  $id?: string;
  id?: string;
  numeroRecu?: string;
  factureId?: string;
  ordonnanceId?: string;
  reglementId?: string;
  patientNom?: string;
  assureId?: string;
  montantPaye?: number;
  modePaiement?: string;
  reference?: string;
  datePaiement?: string;
  soldeRestant?: number;
  commentaire?: string;
  pdfUrl?: string;
};

type AssureDataResponse = {
  recus?: RecuItem[];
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

function labelModePaiement(mode?: string) {
  switch (mode) {
    case "especes":
      return "Espèces";
    case "wave":
      return "Wave";
    case "orange_money":
      return "Orange Money";
    case "free_money":
      return "Free Money";
    case "virement":
      return "Virement";
    case "cheque":
      return "Chèque";
    default:
      return mode || "-";
  }
}

export default function AssureRecusPage() {
  const { user } = useAuth();

  const [recus, setRecus] = useState<RecuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadRecus = useCallback(async (showLoader = false, silent = false) => {
    try {
      if (showLoader) setLoading(true);
      if (!showLoader && !silent) setRefreshing(true);
      if (!silent) setError("");

      const data = (await getAssureData()) as AssureDataResponse;
      setRecus(data.recus || []);
    } catch (err) {
      console.error("Erreur chargement reçus assuré :", err);
      if (!silent) {
        setError("Impossible de charger vos reçus");
      }
    } finally {
      if (showLoader) setLoading(false);
      if (!showLoader && !silent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    loadRecus(true);
  }, [user, loadRecus]);

  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      loadRecus(false, true);
    }, 15000);

    return () => clearInterval(interval);
  }, [user, loadRecus]);

  useEffect(() => {
    if (!user) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadRecus(false, true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user, loadRecus]);

  const filteredRecus = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return recus;

    return recus.filter((r) => {
      const numero = String(r.numeroRecu || "").toLowerCase();
      const reference = String(r.reference || "").toLowerCase();
      const mode = String(r.modePaiement || "").toLowerCase();
      const facture = String(r.factureId || "").toLowerCase();
      const ordonnance = String(r.ordonnanceId || "").toLowerCase();

      return (
        numero.includes(value) ||
        reference.includes(value) ||
        mode.includes(value) ||
        facture.includes(value) ||
        ordonnance.includes(value)
      );
    });
  }, [recus, search]);

  return (
    <ProtectedRoute allowedRoles={["assure"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Mes reçus de paiement
            </h1>
            <p className="text-muted-foreground mt-1">
              Consultez l’historique de vos paiements et justificatifs
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => loadRecus(false)}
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
                placeholder="Rechercher par numéro, référence, mode de paiement..."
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
        ) : filteredRecus.length === 0 ? (
          <Card>
            <CardContent className="py-10 flex flex-col items-center text-center">
              <Receipt className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="font-medium">Aucun reçu disponible</p>
              <p className="text-sm text-muted-foreground mt-1">
                Vous n’avez pas encore effectué de paiement ou aucun résultat ne
                correspond à votre recherche.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredRecus.map((recu, index) => {
              const recuId = getDocId(recu);

              return (
                <Card key={recuId || index}>
                  <CardContent className="py-5 space-y-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-base">
                            Reçu #{recu.numeroRecu || recuId}
                          </p>
                        </div>

                        <div className="grid gap-2 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            Date : {formatDateTime(recu.datePaiement)}
                          </p>

                          <p className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4" />
                            Mode : {labelModePaiement(recu.modePaiement)}
                          </p>

                          <p className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Référence : {recu.reference || "-"}
                          </p>

                          <p className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Ordonnance : {recu.ordonnanceId || "-"}
                          </p>
                        </div>
                      </div>

                      <div className="text-left lg:text-right space-y-2">
                        <p className="text-lg font-bold text-green-700">
                          {formatMontant(recu.montantPaye)}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          Solde restant : {formatMontant(recu.soldeRestant)}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          Facture : {recu.factureId || "-"}
                        </p>
                      </div>
                    </div>

                    {recu.commentaire ? (
                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-sm font-medium">Commentaire</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {recu.commentaire}
                        </p>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap gap-2 pt-2">
                      {recu.pdfUrl ? (
                        <a href={recu.pdfUrl} target="_blank" rel="noreferrer">
                          <Button size="sm">Télécharger reçu</Button>
                        </a>
                      ) : (
                        <Button size="sm" disabled>
                          PDF non disponible
                        </Button>
                      )}

                      <Link href="/assure/paiements">
                        <Button variant="outline" size="sm">
                          Voir paiements
                        </Button>
                      </Link>

                      <Link href="/assure/ordonnances">
                        <Button variant="outline" size="sm">
                          Voir ordonnances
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
