"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Loader2,
  Stethoscope,
  Video,
  FileText,
  CreditCard,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type HistoriqueItem = {
  id: string;
  kind: "consultation" | "teleconsultation" | "ordonnance" | "paiement";
  date: string;
  title: string;
  subtitle: string;
  statut: string;
  montant: number;
  details: Record<string, any>;
};

type HistoriqueResponse = {
  summary: {
    totalItems: number;
    consultations: number;
    teleconsultations: number;
    ordonnances: number;
    paiements: number;
  };
  items: HistoriqueItem[];
};

type FilterType =
  | "all"
  | "consultation"
  | "teleconsultation"
  | "ordonnance"
  | "paiement";

export default function PatientLibreHistoriquePage() {
  const [data, setData] = useState<HistoriqueResponse>({
    summary: {
      totalItems: 0,
      consultations: 0,
      teleconsultations: 0,
      ordonnances: 0,
      paiements: 0,
    },
    items: [],
  });
  const [filter, setFilter] = useState<FilterType>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistorique = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/historique", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger l'historique.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement historique :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadHistorique();
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === "all") return data.items;
    return data.items.filter((item) => item.kind === filter);
  }, [data.items, filter]);

  const getIcon = (kind: HistoriqueItem["kind"]) => {
    switch (kind) {
      case "consultation":
        return <Stethoscope className="h-5 w-5" />;
      case "teleconsultation":
        return <Video className="h-5 w-5" />;
      case "ordonnance":
        return <FileText className="h-5 w-5" />;
      case "paiement":
        return <CreditCard className="h-5 w-5" />;
      default:
        return <Activity className="h-5 w-5" />;
    }
  };

  const getBadge = (kind: HistoriqueItem["kind"]) => {
    switch (kind) {
      case "consultation":
        return "bg-blue-100 text-blue-700";
      case "teleconsultation":
        return "bg-cyan-100 text-cyan-700";
      case "ordonnance":
        return "bg-amber-100 text-amber-700";
      case "paiement":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const getKindLabel = (kind: HistoriqueItem["kind"]) => {
    switch (kind) {
      case "consultation":
        return "Consultation";
      case "teleconsultation":
        return "Téléconsultation";
      case "ordonnance":
        return "Ordonnance";
      case "paiement":
        return "Paiement";
      default:
        return kind;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Historique global
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Retrouvez en un seul endroit toutes vos consultations, ordonnances
              et transactions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/dmp">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Mon DMP
              </Button>
            </Link>

            <Link href="/patient-libre/consultations">
              <Button className="rounded-xl">
                <CalendarDays className="mr-2 h-4 w-4" />
                Mes consultations
              </Button>
            </Link>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <div className="flex items-center gap-3 text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Chargement de l'historique...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Éléments</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {data.summary.totalItems}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Consultations</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {data.summary.consultations}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Téléconsultations</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {data.summary.teleconsultations}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Ordonnances</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {data.summary.ordonnances}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Paiements</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {data.summary.paiements}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Filtres</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: "all", label: "Tout" },
                    { key: "consultation", label: "Consultations" },
                    { key: "teleconsultation", label: "Téléconsultations" },
                    { key: "ordonnance", label: "Ordonnances" },
                    { key: "paiement", label: "Paiements" },
                  ].map((item) => (
                    <Button
                      key={item.key}
                      variant={filter === item.key ? "default" : "outline"}
                      className="rounded-xl"
                      onClick={() => setFilter(item.key as FilterType)}
                    >
                      {item.label}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Timeline patient</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredItems.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                    Aucun élément à afficher pour ce filtre.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="flex items-start gap-3">
                            <div
                              className={`rounded-2xl p-3 ${getBadge(item.kind)}`}
                            >
                              {getIcon(item.kind)}
                            </div>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-slate-900">
                                  {item.title}
                                </p>
                                <span
                                  className={`rounded-xl px-2 py-1 text-xs font-semibold ${getBadge(
                                    item.kind,
                                  )}`}
                                >
                                  {getKindLabel(item.kind)}
                                </span>
                              </div>

                              <p className="mt-1 text-sm text-slate-700">
                                {item.subtitle}
                              </p>

                              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                                <span>
                                  {item.date
                                    ? new Date(item.date).toLocaleString()
                                    : "-"}
                                </span>
                                <span>•</span>
                                <span>Statut : {item.statut}</span>
                              </div>

                              {item.details?.motif ? (
                                <p className="mt-3 text-sm text-slate-700">
                                  <span className="font-medium">Motif :</span>{" "}
                                  {item.details.motif}
                                </p>
                              ) : null}

                              {item.kind === "ordonnance" &&
                              Array.isArray(item.details?.medicaments) &&
                              item.details.medicaments.length > 0 ? (
                                <div className="mt-3">
                                  <p className="mb-2 text-sm font-medium text-slate-900">
                                    Médicaments
                                  </p>
                                  <div className="space-y-2">
                                    {item.details.medicaments.map(
                                      (medicament: any, index: number) => (
                                        <div
                                          key={index}
                                          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                                        >
                                          {typeof medicament === "string"
                                            ? medicament
                                            : (medicament?.nom ?? "Médicament")}
                                        </div>
                                      ),
                                    )}
                                  </div>
                                </div>
                              ) : null}

                              {item.kind === "paiement" ? (
                                <div className="mt-3 text-sm text-slate-700">
                                  <p>
                                    <span className="font-medium">
                                      Référence :
                                    </span>{" "}
                                    {item.details?.reference || "-"}
                                  </p>
                                  <p>
                                    <span className="font-medium">
                                      Téléphone :
                                    </span>{" "}
                                    {item.details?.telephone || "-"}
                                  </p>
                                </div>
                              ) : null}
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-sm font-medium text-slate-900">
                              {item.montant
                                ? `${Number(item.montant).toLocaleString("fr-FR")} F`
                                : "-"}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
