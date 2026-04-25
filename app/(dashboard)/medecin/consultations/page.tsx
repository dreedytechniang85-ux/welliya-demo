"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

export default function MedecinConsultationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const createdConsultationId = searchParams.get("created");
  const createdOrdonnanceId = searchParams.get("ordonnance");

  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchConsultations = async () => {
    if (!user?.id) {
      setConsultations([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const res = await databases.listDocuments(
        DB_ID,
        COLLECTIONS.CONSULTATIONS,
        [Query.equal("medecinId", user.id), Query.orderDesc("date")],
      );

      setConsultations(res.documents);
    } catch (error) {
      console.error("Erreur chargement consultations :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    fetchConsultations();
  }, [user?.id]);

  const filteredConsultations = useMemo(() => {
    let data = [...consultations];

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
  }, [consultations, typeFilter, statusFilter, search]);

  const stats = useMemo(() => {
    return {
      total: consultations.length,
      today: consultations.filter((c) =>
        c.date?.startsWith(new Date().toISOString().slice(0, 10)),
      ).length,
      teleconsultations: consultations.filter(
        (c) => c.type === "teleconsultation",
      ).length,
      terminees: consultations.filter((c) => c.statut === "terminee").length,
    };
  }, [consultations]);

  const handleNewConsultation = () => {
    router.push("/medecin/nouvelle-consultation");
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

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Mes consultations</h1>
            <p className="text-muted-foreground">
              Historique et suivi de vos consultations
            </p>
          </div>

          <Button onClick={handleNewConsultation}>Nouvelle consultation</Button>
        </div>

        {(createdConsultationId || createdOrdonnanceId) && (
          <Card>
            <CardContent className="py-4">
              {createdOrdonnanceId ? (
                <p className="text-sm text-green-700">
                  ✅ Ordonnance créée avec succès.
                </p>
              ) : (
                <p className="text-sm text-green-700">
                  ✅ Consultation créée avec succès.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Aujourd’hui</p>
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
              <p className="text-sm text-muted-foreground">Terminées</p>
              <p className="text-2xl font-bold">{stats.terminees}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-wrap gap-3">
            <Input
              placeholder="Rechercher patient, motif, diagnostic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />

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
              <option value="terminee">Terminée</option>
              <option value="en_attente">En attente</option>
              <option value="annulee">Annulée</option>
            </select>
          </CardContent>
        </Card>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredConsultations.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune consultation trouvée.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredConsultations.map((consultation) => (
              <Card
                key={consultation.$id}
                className={
                  consultation.$id === createdConsultationId
                    ? "border-green-500"
                    : ""
                }
              >
                <CardContent className="py-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-lg">
                        {consultation.patientNom || "Patient"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {consultation.date?.slice(0, 16).replace("T", " ") ||
                          "-"}
                      </p>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <span className="text-xs px-2 py-1 rounded bg-gray-100">
                        {consultation.type || "-"}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">
                        {consultation.statut || "Sans statut"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Motif :</span>{" "}
                      {consultation.motif || "-"}
                    </p>
                    <p>
                      <span className="font-medium">Diagnostic :</span>{" "}
                      {consultation.diagnostic || "-"}
                    </p>
                    <p>
                      <span className="font-medium">Notes :</span>{" "}
                      {consultation.notes || "-"}
                    </p>
                    <p>
                      <span className="font-medium">Montant :</span>{" "}
                      {consultation.montant || 0} F
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleOpenPatient(consultation.assureId)}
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
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
