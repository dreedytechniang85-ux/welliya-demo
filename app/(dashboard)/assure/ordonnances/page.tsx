"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import {
  Pill,
  Search,
  CalendarDays,
  User2,
  CreditCard,
  PackageCheck,
  BadgeDollarSign,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { getAssureData } from "@/lib/services/assure.service";

type OrdonnanceItem = {
  $id?: string;
  id?: string;
  consultationId?: string;
  medecinId?: string;
  medecinNom?: string;
  assureId?: string;
  patientNom?: string;
  pharmacienId?: string;
  assureurId?: string;
  date?: string;
  dateDispensation?: string;
  medicaments?: string;
  statut?: "emise" | "en_cours" | "dispensee" | "expiree";
  statutPaiement?: "facture" | "paye" | "en_attente";
  montantTotal?: number;
  consultationMotif?: string;
  consultationDiagnostic?: string;
};

type AssureDataResponse = {
  ordonnances?: OrdonnanceItem[];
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

function parseMedicaments(value?: string) {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function labelStatutOrdonnance(statut?: string) {
  switch (statut) {
    case "emise":
      return "Émise";
    case "en_cours":
      return "En cours pharmacie";
    case "dispensee":
      return "Dispensée";
    case "expiree":
      return "Expirée";
    default:
      return statut || "-";
  }
}

function labelStatutPaiement(statut?: string) {
  switch (statut) {
    case "facture":
      return "Facturé";
    case "paye":
      return "Payé";
    case "en_attente":
      return "En attente";
    default:
      return statut || "-";
  }
}

function getOrdonnanceBadgeClass(statut?: string) {
  switch (statut) {
    case "dispensee":
      return "bg-green-100 text-green-700";
    case "emise":
    case "en_cours":
      return "bg-yellow-100 text-yellow-700";
    case "expiree":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getPaiementBadgeClass(statut?: string) {
  switch (statut) {
    case "paye":
      return "bg-green-100 text-green-700";
    case "facture":
    case "en_attente":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function AssureOrdonnancesPage() {
  const { user } = useAuth();

  const [ordonnances, setOrdonnances] = useState<OrdonnanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadOrdonnances = useCallback(
    async (showLoader = false, silent = false) => {
      try {
        if (showLoader) setLoading(true);
        if (!showLoader && !silent) setRefreshing(true);
        if (!silent) setError("");

        const data = (await getAssureData()) as AssureDataResponse;
        setOrdonnances(data.ordonnances || []);
      } catch (err) {
        console.error("Erreur chargement ordonnances assuré :", err);
        if (!silent) {
          setError("Impossible de charger vos ordonnances");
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
    loadOrdonnances(true);
  }, [user, loadOrdonnances]);

  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      loadOrdonnances(false, true);
    }, 15000);

    return () => clearInterval(interval);
  }, [user, loadOrdonnances]);

  useEffect(() => {
    if (!user) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        loadOrdonnances(false, true);
      }
    };

    window.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user, loadOrdonnances]);

  const filteredOrdonnances = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return ordonnances;

    return ordonnances.filter((ord) => {
      const id = getDocId(ord).toLowerCase();
      const medecin = String(
        ord.medecinNom || ord.medecinId || "",
      ).toLowerCase();
      const pharmacien = String(ord.pharmacienId || "").toLowerCase();
      const motif = String(ord.consultationMotif || "").toLowerCase();
      const diagnostic = String(ord.consultationDiagnostic || "").toLowerCase();
      const statut = String(ord.statut || "").toLowerCase();
      const statutPaiement = String(ord.statutPaiement || "").toLowerCase();

      return (
        id.includes(value) ||
        medecin.includes(value) ||
        pharmacien.includes(value) ||
        motif.includes(value) ||
        diagnostic.includes(value) ||
        statut.includes(value) ||
        statutPaiement.includes(value)
      );
    });
  }, [ordonnances, search]);

  return (
    <ProtectedRoute allowedRoles={["assure"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Mes ordonnances
            </h1>
            <p className="text-muted-foreground mt-1">
              Suivez vos prescriptions, leur traitement par la pharmacie et
              l’état du paiement
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => loadOrdonnances(false)}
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
                placeholder="Rechercher par médecin, pharmacien, motif, diagnostic, statut ou ID..."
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
        ) : filteredOrdonnances.length === 0 ? (
          <Card>
            <CardContent className="py-10 flex flex-col items-center text-center">
              <Pill className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="font-medium">Aucune ordonnance trouvée</p>
              <p className="text-sm text-muted-foreground mt-1">
                Vous n’avez pas encore d’ordonnance ou aucun résultat ne
                correspond à votre recherche.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredOrdonnances.map((ord, index) => {
              const medicaments = parseMedicaments(ord.medicaments);
              const ordonnanceId = getDocId(ord);

              return (
                <Card key={ordonnanceId || index}>
                  <CardContent className="py-5 space-y-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-base">
                            {ord.consultationMotif || "Ordonnance médicale"}
                          </p>

                          <span
                            className={`text-xs px-2 py-1 rounded ${getOrdonnanceBadgeClass(
                              ord.statut,
                            )}`}
                          >
                            {labelStatutOrdonnance(ord.statut)}
                          </span>

                          <span
                            className={`text-xs px-2 py-1 rounded ${getPaiementBadgeClass(
                              ord.statutPaiement,
                            )}`}
                          >
                            {labelStatutPaiement(ord.statutPaiement)}
                          </span>
                        </div>

                        <div className="grid gap-2 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <User2 className="h-4 w-4" />
                            Médecin : {ord.medecinNom || ord.medecinId || "-"}
                          </p>

                          <p className="flex items-center gap-2">
                            <PackageCheck className="h-4 w-4" />
                            Pharmacien :{" "}
                            {ord.pharmacienId || "En attente de traitement"}
                          </p>

                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            Date émission : {formatDateTime(ord.date)}
                          </p>

                          <p className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4" />
                            Date dispensation :{" "}
                            {formatDateTime(ord.dateDispensation)}
                          </p>

                          <p className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4" />
                            Paiement : {labelStatutPaiement(ord.statutPaiement)}
                          </p>

                          <p className="flex items-center gap-2">
                            <BadgeDollarSign className="h-4 w-4" />
                            Montant total : {formatMontant(ord.montantTotal)}
                          </p>
                        </div>
                      </div>

                      <div className="text-left lg:text-right space-y-2">
                        <p className="text-sm text-muted-foreground">
                          ID : {ordonnanceId || "-"}
                        </p>
                        <p className="text-lg font-bold">
                          {formatMontant(ord.montantTotal)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Assureur : {ord.assureurId || "-"}
                        </p>
                      </div>
                    </div>

                    {ord.consultationDiagnostic ? (
                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-sm font-medium">Diagnostic</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {ord.consultationDiagnostic}
                        </p>
                      </div>
                    ) : null}

                    <div>
                      <p className="text-sm font-medium mb-2">
                        Médicaments prescrits ({medicaments.length})
                      </p>

                      {medicaments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          Aucun médicament lisible dans cette ordonnance.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm border-collapse">
                            <thead>
                              <tr className="border-b text-left">
                                <th className="py-2 pr-4 font-medium">Nom</th>
                                <th className="py-2 pr-4 font-medium">
                                  Dosage
                                </th>
                                <th className="py-2 pr-4 font-medium">
                                  Posologie
                                </th>
                                <th className="py-2 pr-4 font-medium">Durée</th>
                                <th className="py-2 pr-4 font-medium">Qté</th>
                              </tr>
                            </thead>
                            <tbody>
                              {medicaments.map((med: any, i: number) => (
                                <tr
                                  key={`${med.nom}-${med.dosage}-${i}`}
                                  className="border-b"
                                >
                                  <td className="py-2 pr-4">
                                    {med.nom || "-"}
                                  </td>
                                  <td className="py-2 pr-4">
                                    {med.dosage || "-"}
                                  </td>
                                  <td className="py-2 pr-4">
                                    {med.posologie || "-"}
                                  </td>
                                  <td className="py-2 pr-4">
                                    {med.duree || "-"}
                                  </td>
                                  <td className="py-2 pr-4">
                                    {med.quantite || 0}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Link href="/assure/paiements">
                        <Button variant="outline" size="sm">
                          Voir mes paiements
                        </Button>
                      </Link>

                      <Link href="/assure/prises-en-charge">
                        <Button variant="outline" size="sm">
                          Voir mes prises en charge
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
