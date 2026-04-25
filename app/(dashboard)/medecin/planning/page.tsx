"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

interface ConsultationPlanningItem {
  $id: string;
  organisationId?: string | null;
  medecinId: string;
  assureId: string;
  patientNom?: string;
  date: string;
  type: "presentiel" | "teleconsultation" | string;
  motif: string;
  diagnostic?: string;
  notes?: string;
  statut?: "en_attente" | "terminee" | "annulee" | string;
  montant?: number;
}

const todayDateInput = new Date().toISOString().slice(0, 10);

export default function MedecinPlanningPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [consultations, setConsultations] = useState<
    ConsultationPlanningItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayDateInput);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("day");

  const fetchConsultations = async () => {
    if (!user?.id) {
      setConsultations([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const queries = [
        Query.equal("medecinId", user.id),
        Query.orderAsc("date"),
      ];

      const res = await databases.listDocuments(
        DB_ID,
        COLLECTIONS.CONSULTATIONS,
        queries,
      );

      setConsultations(res.documents as unknown as ConsultationPlanningItem[]);
    } catch (err) {
      console.error("Erreur chargement planning médecin :", err);
      setError("Impossible de charger le planning du médecin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchConsultations();
    }
  }, [user?.id]);

  const filteredConsultations = useMemo(() => {
    let data = [...consultations];

    if (periodFilter === "day") {
      data = data.filter((c) => c.date?.slice(0, 10) === selectedDate);
    } else if (periodFilter === "future") {
      data = data.filter((c) => c.date?.slice(0, 10) >= selectedDate);
    } else if (periodFilter === "past") {
      data = data.filter((c) => c.date?.slice(0, 10) < selectedDate);
    }

    if (typeFilter !== "all") {
      data = data.filter((c) => c.type === typeFilter);
    }

    if (statusFilter !== "all") {
      data = data.filter((c) => (c.statut || "") === statusFilter);
    }

    if (search.trim()) {
      const value = search.toLowerCase();

      data = data.filter(
        (c) =>
          (c.patientNom || "").toLowerCase().includes(value) ||
          (c.motif || "").toLowerCase().includes(value) ||
          (c.diagnostic || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [
    consultations,
    periodFilter,
    selectedDate,
    typeFilter,
    statusFilter,
    search,
  ]);

  const stats = useMemo(() => {
    const today = consultations.filter(
      (c) => c.date?.slice(0, 10) === selectedDate,
    );

    return {
      total: consultations.length,
      today: today.length,
      teleconsultations: today.filter((c) => c.type === "teleconsultation")
        .length,
      enAttente: today.filter((c) => c.statut === "en_attente").length,
      terminees: today.filter((c) => c.statut === "terminee").length,
    };
  }, [consultations, selectedDate]);

  const groupedByDate = useMemo(() => {
    return filteredConsultations.reduce<
      Record<string, ConsultationPlanningItem[]>
    >((acc, consultation) => {
      const key = consultation.date?.slice(0, 10) || "Sans date";
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(consultation);
      return acc;
    }, {});
  }, [filteredConsultations]);

  const sortedDates = useMemo(() => {
    return Object.keys(groupedByDate).sort((a, b) => a.localeCompare(b));
  }, [groupedByDate]);

  const getStatusClass = (statut?: string) => {
    switch (statut) {
      case "terminee":
        return "bg-green-100 text-green-700";
      case "annulee":
        return "bg-red-100 text-red-700";
      case "en_attente":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const getTypeClass = (type?: string) => {
    switch (type) {
      case "teleconsultation":
        return "bg-blue-100 text-blue-700";
      case "presentiel":
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const handleOpenPatient = (patientId: string) => {
    router.push(`/medecin/patients/${patientId}`);
  };

  const handleCreateOrdonnance = (
    consultationId: string,
    patientId: string,
  ) => {
    router.push(
      `/medecin/ordonnances/nouvelle?consultationId=${consultationId}&patientId=${patientId}`,
    );
  };

  const handleNewConsultation = () => {
    router.push("/medecin/nouvelle-consultation");
  };

  const handleGoToConsultations = () => {
    router.push("/medecin/consultations");
  };

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Mon planning</h1>
            <p className="text-muted-foreground">
              Suivi des consultations, téléconsultations et rendez-vous du
              médecin
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleGoToConsultations}>
              Voir les consultations
            </Button>
            <Button onClick={handleNewConsultation}>
              Nouvelle consultation
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Jour sélectionné</p>
              <p className="text-2xl font-bold">{stats.today}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Téléconsultations</p>
              <p className="text-2xl font-bold">{stats.teleconsultations}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">En attente</p>
              <p className="text-2xl font-bold">{stats.enAttente}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Terminées</p>
              <p className="text-2xl font-bold">{stats.terminees}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtres du planning</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-wrap gap-3">
            <Input
              placeholder="Rechercher patient, motif, diagnostic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />

            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="max-w-[220px]"
            />

            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="day">Jour sélectionné</option>
              <option value="future">À venir</option>
              <option value="past">Passées</option>
              <option value="all">Toutes</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tous les types</option>
              <option value="presentiel">Présentiel</option>
              <option value="teleconsultation">Téléconsultation</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tous les statuts</option>
              <option value="en_attente">En attente</option>
              <option value="terminee">Terminée</option>
              <option value="annulee">Annulée</option>
            </select>

            <Button variant="outline" onClick={fetchConsultations}>
              Actualiser
            </Button>
          </CardContent>
        </Card>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement du planning...
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : filteredConsultations.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune consultation trouvée pour ce filtre.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {sortedDates.map((dateKey) => (
              <Card key={dateKey}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>
                    {dateKey === "Sans date"
                      ? "Sans date"
                      : `Date : ${dateKey}`}
                  </CardTitle>
                  <span className="text-sm text-muted-foreground">
                    {groupedByDate[dateKey].length} consultation(s)
                  </span>
                </CardHeader>

                <CardContent className="space-y-4">
                  {groupedByDate[dateKey].map((consultation) => (
                    <div
                      key={consultation.$id}
                      className="border rounded-lg p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="font-semibold text-lg">
                            {consultation.patientNom || "Patient"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Heure :{" "}
                            {consultation.date?.slice(11, 16) || "--:--"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <span
                            className={`text-xs px-2 py-1 rounded ${getTypeClass(
                              consultation.type,
                            )}`}
                          >
                            {consultation.type || "-"}
                          </span>

                          <span
                            className={`text-xs px-2 py-1 rounded ${getStatusClass(
                              consultation.statut,
                            )}`}
                          >
                            {consultation.statut || "Sans statut"}
                          </span>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-3 text-sm">
                        <p>
                          <span className="font-medium">Motif :</span>{" "}
                          {consultation.motif || "-"}
                        </p>

                        <p>
                          <span className="font-medium">Montant :</span>{" "}
                          {consultation.montant || 0} F
                        </p>

                        <p className="md:col-span-2">
                          <span className="font-medium">Diagnostic :</span>{" "}
                          {consultation.diagnostic || "-"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button
                          variant="outline"
                          onClick={() =>
                            handleOpenPatient(consultation.assureId)
                          }
                        >
                          Voir fiche patient
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            handleCreateOrdonnance(
                              consultation.$id,
                              consultation.assureId,
                            )
                          }
                        >
                          Créer ordonnance
                        </Button>

                        {consultation.type === "teleconsultation" && (
                          <Button variant="outline" disabled>
                            Lancer téléconsultation bientôt
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
