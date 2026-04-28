"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Mail,
  Phone,
  Search,
  Stethoscope,
  XCircle,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { COLLECTIONS } from "@/lib/constants/collections";
import { DB_ID } from "@/lib/constants/db";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type StatutRdv = "demande_rdv" | "confirme" | "refuse";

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

export default function RendezVousMedecinLibrePage() {
  const { user } = useAuth();

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | StatutRdv>("all");

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadRendezVous = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setErrorMessage("");

      const res = await databases.listDocuments(
        DB_ID,
        COLLECTIONS.CONSULTATIONS,
        [
          Query.equal("medecinId", user.id),
          Query.equal("source", "annuaire"),
          Query.orderDesc("date"),
        ],
      );

      setItems(res.documents || []);
    } catch (error: any) {
      console.error("Erreur chargement rendez-vous :", error);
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

  const updateRdvStatus = async (rdvId: string, statut: StatutRdv) => {
    try {
      setActionLoading(rdvId);
      setErrorMessage("");
      setSuccessMessage("");

      const res = await fetch(`/api/medecin/rendez-vous/${rdvId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ statut }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erreur mise à jour rendez-vous.");
      }

      setSuccessMessage(
        statut === "confirme"
          ? "Rendez-vous confirmé avec succès. Un email a été envoyé au patient."
          : statut === "refuse"
            ? "Rendez-vous refusé. Un email a été envoyé au patient."
            : "Rendez-vous remis en attente.",
      );

      await loadRendezVous();
    } catch (error: any) {
      console.error("Erreur mise à jour rendez-vous :", error);
      setErrorMessage(
        error?.message || "Erreur lors de la mise à jour du rendez-vous.",
      );
    } finally {
      setActionLoading(null);
    }
  };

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
          (item.patientTelephone || "").toLowerCase().includes(value) ||
          (item.patientEmail || "").toLowerCase().includes(value) ||
          (item.motif || "").toLowerCase().includes(value),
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
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Rendez-vous patients
          </h1>
          <p className="text-muted-foreground mt-1">
            Gérez les demandes de rendez-vous reçues depuis l’annuaire WELIYA.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMessage}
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
              <Stethoscope className="h-5 w-5 text-emerald-700" />
              Demandes de rendez-vous
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-3 md:grid-cols-[1fr_220px]">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Rechercher patient, téléphone, email, motif..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | StatutRdv)
                }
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
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-bold text-slate-900">
                              {rdv.patientNom || "Patient"}
                            </h2>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(
                                rdv.statut,
                              )}`}
                            >
                              {badgeLabel(rdv.statut)}
                            </span>
                          </div>

                          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                            <CalendarDays className="h-4 w-4" />
                            {formatDate(rdv.date)}
                          </p>
                        </div>

                        <div className="grid gap-2 text-sm text-slate-700 md:grid-cols-2">
                          <p className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-slate-400" />
                            {rdv.patientTelephone || "Téléphone non renseigné"}
                          </p>

                          <p className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-slate-400" />
                            {rdv.patientEmail || "Email non renseigné"}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-4 text-sm">
                          <p className="font-semibold text-slate-800">Motif</p>
                          <p className="mt-1 leading-6 text-slate-600">
                            {rdv.motif || "Motif non renseigné"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                            {rdv.type === "teleconsultation"
                              ? "Téléconsultation"
                              : "Présentiel"}
                          </span>

                          {rdv.rdvPublic && (
                            <span className="rounded-full bg-purple-50 px-3 py-1 font-medium text-purple-700">
                              Réservation publique
                            </span>
                          )}

                          {rdv.montant ? (
                            <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                              {Number(rdv.montant).toLocaleString("fr-FR")} FCFA
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex min-w-[220px] flex-col gap-2">
                        <Button
                          onClick={() => updateRdvStatus(rdv.$id, "confirme")}
                          disabled={
                            actionLoading === rdv.$id ||
                            rdv.statut === "confirme"
                          }
                          className="rounded-xl"
                        >
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          Confirmer RDV
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() => updateRdvStatus(rdv.$id, "refuse")}
                          disabled={
                            actionLoading === rdv.$id || rdv.statut === "refuse"
                          }
                          className="rounded-xl"
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Refuser RDV
                        </Button>

                        {rdv.statut !== "demande_rdv" && (
                          <Button
                            variant="ghost"
                            onClick={() =>
                              updateRdvStatus(rdv.$id, "demande_rdv")
                            }
                            disabled={actionLoading === rdv.$id}
                            className="rounded-xl"
                          >
                            Remettre en attente
                          </Button>
                        )}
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
