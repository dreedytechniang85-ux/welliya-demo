"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Search,
  Stethoscope,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { COLLECTIONS } from "@/lib/constants/collections";
import { DB_ID } from "@/lib/constants/db";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function formatDate(value?: string) {
  if (!value) return "-";

  return new Date(value).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function badgeClass(statut?: string) {
  if (statut === "confirme") return "bg-green-100 text-green-700";
  if (statut === "refuse") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
}

function badgeLabel(statut?: string) {
  if (statut === "confirme") return "Confirmé";
  if (statut === "refuse") return "Refusé";
  return "En attente";
}

function statusIcon(statut?: string) {
  if (statut === "confirme") {
    return <CheckCircle2 className="h-5 w-5 text-green-600" />;
  }

  if (statut === "refuse") {
    return <XCircle className="h-5 w-5 text-red-600" />;
  }

  return <Clock className="h-5 w-5 text-yellow-600" />;
}

export default function PatientLibreMesRendezVousPage() {
  const { user } = useAuth();

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [errorMessage, setErrorMessage] = useState("");

  const loadRendezVous = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setErrorMessage("");

      const queries = [
        Query.equal("source", "annuaire"),
        Query.orderDesc("date"),
      ];

      if (user.telephone) {
        queries.push(Query.equal("patientTelephone", user.telephone));
      }

      const res = await databases.listDocuments(
        DB_ID,
        COLLECTIONS.CONSULTATIONS,
        queries,
      );

      setItems(res.documents || []);
    } catch (error: any) {
      console.error("Erreur chargement rendez-vous patient :", error);
      setErrorMessage(
        error?.message || "Erreur lors du chargement des rendez-vous.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRendezVous();
  }, [user]);

  const filteredItems = useMemo(() => {
    let data = [...items];

    if (statusFilter !== "all") {
      data = data.filter((item) => item.statut === statusFilter);
    }

    const value = search.toLowerCase().trim();

    if (value) {
      data = data.filter(
        (item) =>
          (item.patientNom || "").toLowerCase().includes(value) ||
          (item.motif || "").toLowerCase().includes(value) ||
          (item.type || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [items, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: items.length,
      pending: items.filter((i) => i.statut === "demande_rdv").length,
      confirmed: items.filter((i) => i.statut === "confirme").length,
      refused: items.filter((i) => i.statut === "refuse").length,
    };
  }, [items]);

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes rendez-vous</h1>
          <p className="text-muted-foreground mt-1">
            Suivez vos demandes envoyées depuis l’annuaire des médecins.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-2xl">
            <CardContent className="p-5">
              <p className="text-sm text-slate-500">Total demandes</p>
              <p className="mt-1 text-3xl font-black">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardContent className="p-5">
              <p className="text-sm text-slate-500">En attente</p>
              <p className="mt-1 text-3xl font-black text-yellow-600">
                {stats.pending}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardContent className="p-5">
              <p className="text-sm text-slate-500">Confirmés</p>
              <p className="mt-1 text-3xl font-black text-green-600">
                {stats.confirmed}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardContent className="p-5">
              <p className="text-sm text-slate-500">Refusés</p>
              <p className="mt-1 text-3xl font-black text-red-600">
                {stats.refused}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarDays className="h-5 w-5 text-portal-patient-libre" />
              Historique des rendez-vous
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-3 md:grid-cols-[1fr_220px]">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Rechercher par motif ou type..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="all">Tous statuts</option>
                <option value="demande_rdv">En attente</option>
                <option value="confirme">Confirmés</option>
                <option value="refuse">Refusés</option>
              </select>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Chargement...</p>
            ) : filteredItems.length === 0 ? (
              <div className="rounded-2xl border bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucun rendez-vous trouvé.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredItems.map((rdv) => (
                  <div
                    key={rdv.$id}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          {statusIcon(rdv.statut)}

                          <div>
                            <h2 className="font-bold text-slate-900">
                              {rdv.type === "teleconsultation"
                                ? "Téléconsultation"
                                : "Consultation présentielle"}
                            </h2>

                            <p className="text-sm text-slate-500">
                              {formatDate(rdv.date)}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-4 text-sm">
                          <p className="font-semibold text-slate-800">Motif</p>
                          <p className="mt-1 leading-6 text-slate-600">
                            {rdv.motif || "Motif non renseigné"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs">
                          <span
                            className={`rounded-full px-3 py-1 font-semibold ${badgeClass(
                              rdv.statut,
                            )}`}
                          >
                            {badgeLabel(rdv.statut)}
                          </span>

                          <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                            {rdv.type === "teleconsultation"
                              ? "Téléconsultation"
                              : "Présentiel"}
                          </span>

                          {rdv.montant ? (
                            <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                              {Number(rdv.montant).toLocaleString("fr-FR")} FCFA
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="rounded-2xl border bg-slate-50 p-4 text-sm md:min-w-[220px]">
                        <p className="flex items-center gap-2 font-semibold text-slate-800">
                          <Stethoscope className="h-4 w-4 text-emerald-700" />
                          Demande envoyée
                        </p>
                        <p className="mt-2 text-slate-500">
                          Le médecin traitera votre demande depuis son espace.
                        </p>
                        <Link
                          href={`/patient-libre/mes-rendez-vous/${rdv.$id}`}
                        >
                          <Button
                            variant="outline"
                            className="mt-4 w-full rounded-xl"
                          >
                            Voir détail
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
