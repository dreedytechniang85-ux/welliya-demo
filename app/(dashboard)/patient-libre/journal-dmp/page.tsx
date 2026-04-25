"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Loader2,
  Eye,
  Download,
  Pencil,
  Share2,
  UserX,
  ChevronRight,
  FileText,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type JournalItem = {
  id: string;
  patientId: string;
  utilisateurId: string;
  utilisateurNom: string;
  roleUtilisateur: string;
  action:
    | "lecture"
    | "modification"
    | "telechargement"
    | "partage"
    | "revocation";
  ressource:
    | "dossier_medical"
    | "document_medical"
    | "ordonnance"
    | "consultation"
    | "acces_dmp";
  ressourceId: string;
  dateAction: string;
  details: string;
};

type JournalResponse = {
  items: JournalItem[];
};

type FilterType =
  | "all"
  | "lecture"
  | "modification"
  | "telechargement"
  | "partage"
  | "revocation";

export default function PatientLibreJournalDMPPage() {
  const [data, setData] = useState<JournalResponse>({ items: [] });
  const [filter, setFilter] = useState<FilterType>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadJournal = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/journal-dmp", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger le journal.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement journal DMP :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadJournal();
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === "all") return data.items;
    return data.items.filter((item) => item.action === filter);
  }, [data.items, filter]);

  const stats = useMemo(() => {
    return {
      total: data.items.length,
      lectures: data.items.filter((i) => i.action === "lecture").length,
      modifications: data.items.filter((i) => i.action === "modification")
        .length,
      telechargements: data.items.filter((i) => i.action === "telechargement")
        .length,
    };
  }, [data.items]);

  const getActionIcon = (action: JournalItem["action"]) => {
    switch (action) {
      case "lecture":
        return <Eye className="h-5 w-5" />;
      case "modification":
        return <Pencil className="h-5 w-5" />;
      case "telechargement":
        return <Download className="h-5 w-5" />;
      case "partage":
        return <Share2 className="h-5 w-5" />;
      case "revocation":
        return <UserX className="h-5 w-5" />;
      default:
        return <ShieldCheck className="h-5 w-5" />;
    }
  };

  const getActionBadge = (action: JournalItem["action"]) => {
    switch (action) {
      case "lecture":
        return "bg-blue-100 text-blue-700";
      case "modification":
        return "bg-amber-100 text-amber-700";
      case "telechargement":
        return "bg-emerald-100 text-emerald-700";
      case "partage":
        return "bg-purple-100 text-purple-700";
      case "revocation":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const getActionLabel = (action: JournalItem["action"]) => {
    switch (action) {
      case "lecture":
        return "Lecture";
      case "modification":
        return "Modification";
      case "telechargement":
        return "Téléchargement";
      case "partage":
        return "Partage";
      case "revocation":
        return "Révocation";
      default:
        return action;
    }
  };

  const getRessourceLabel = (ressource: JournalItem["ressource"]) => {
    switch (ressource) {
      case "dossier_medical":
        return "Dossier médical";
      case "document_medical":
        return "Document médical";
      case "ordonnance":
        return "Ordonnance";
      case "consultation":
        return "Consultation";
      case "acces_dmp":
        return "Autorisation DMP";
      default:
        return ressource;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Journal d’accès DMP
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Suivez les accès et actions réalisés sur votre dossier médical.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/confidentialite">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Confidentialité DMP
              </Button>
            </Link>

            <Link href="/patient-libre/documents">
              <Button className="rounded-xl">
                <FileText className="mr-2 h-4 w-4" />
                Mes documents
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
              <span>Chargement du journal d'accès...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Total actions</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.total}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Lectures</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.lectures}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Modifications</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.modifications}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Téléchargements</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.telechargements}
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
                    { key: "lecture", label: "Lectures" },
                    { key: "modification", label: "Modifications" },
                    { key: "telechargement", label: "Téléchargements" },
                    { key: "partage", label: "Partages" },
                    { key: "revocation", label: "Révocations" },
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
                <CardTitle className="text-lg">Historique des accès</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredItems.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                    Aucun événement à afficher pour le moment.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="flex items-start gap-3">
                            <div
                              className={`rounded-2xl p-3 ${getActionBadge(item.action)}`}
                            >
                              {getActionIcon(item.action)}
                            </div>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-slate-900">
                                  {item.utilisateurNom}
                                </p>
                                <span
                                  className={`rounded-xl px-2 py-1 text-xs font-semibold ${getActionBadge(
                                    item.action,
                                  )}`}
                                >
                                  {getActionLabel(item.action)}
                                </span>
                              </div>

                              <p className="mt-1 text-sm text-slate-700">
                                Rôle : {item.roleUtilisateur}
                              </p>

                              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                                <span>
                                  {item.dateAction
                                    ? new Date(item.dateAction).toLocaleString()
                                    : "-"}
                                </span>
                                <span>•</span>
                                <span>{getRessourceLabel(item.ressource)}</span>
                              </div>

                              {item.details ? (
                                <p className="mt-3 text-sm text-slate-700">
                                  {item.details}
                                </p>
                              ) : null}
                            </div>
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
