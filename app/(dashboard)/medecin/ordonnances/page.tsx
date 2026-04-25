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

interface MedicamentItem {
  nom: string;
  dosage: string;
  posologie: string;
  duree: string;
  quantite: number;
}

interface OrdonnanceItem {
  $id: string;
  organisationId?: string | null;
  consultationId: string;
  medecinId: string;
  medecinNom?: string;
  assureId: string;
  patientNom?: string;
  date: string;
  dateDispensation?: string;
  medicaments: string;
  statut: "emise" | "en_cours" | "dispensee" | "expiree" | string;
  statutPaiement?: "facture" | "paye" | "en_attente" | string;
  montantTotal?: number;
  consultationMotif?: string;
  consultationDiagnostic?: string;
}

export default function MedecinOrdonnancesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const createdOrdonnanceId = searchParams.get("created");

  const [ordonnances, setOrdonnances] = useState<OrdonnanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const fetchOrdonnances = async () => {
    if (!user?.id) {
      setOrdonnances([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await databases.listDocuments(
        DB_ID,
        COLLECTIONS.ORDONNANCES,
        [Query.equal("medecinId", user.id), Query.orderDesc("date")],
      );

      setOrdonnances(res.documents as unknown as OrdonnanceItem[]);
    } catch (err) {
      console.error("Erreur chargement ordonnances médecin :", err);
      setError("Impossible de charger les ordonnances du médecin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchOrdonnances();
    }
  }, [user?.id]);

  const parseMedicaments = (value?: string): MedicamentItem[] => {
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const filteredOrdonnances = useMemo(() => {
    let data = [...ordonnances];

    if (statusFilter !== "all") {
      data = data.filter((o) => o.statut === statusFilter);
    }

    if (paymentFilter !== "all") {
      data = data.filter((o) => (o.statutPaiement || "") === paymentFilter);
    }

    if (search.trim()) {
      const value = search.toLowerCase();

      data = data.filter(
        (o) =>
          (o.patientNom || "").toLowerCase().includes(value) ||
          (o.consultationMotif || "").toLowerCase().includes(value) ||
          (o.consultationDiagnostic || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [ordonnances, search, statusFilter, paymentFilter]);

  const stats = useMemo(() => {
    return {
      total: ordonnances.length,
      emises: ordonnances.filter((o) => o.statut === "emise").length,
      enCours: ordonnances.filter((o) => o.statut === "en_cours").length,
      dispensees: ordonnances.filter((o) => o.statut === "dispensee").length,
      payees: ordonnances.filter((o) => o.statutPaiement === "paye").length,
    };
  }, [ordonnances]);

  const getStatusClass = (statut?: string) => {
    switch (statut) {
      case "dispensee":
        return "bg-green-100 text-green-700";
      case "en_cours":
        return "bg-blue-100 text-blue-700";
      case "expiree":
        return "bg-red-100 text-red-700";
      case "emise":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const getPaymentClass = (statutPaiement?: string) => {
    switch (statutPaiement) {
      case "paye":
        return "bg-green-100 text-green-700";
      case "facture":
        return "bg-blue-100 text-blue-700";
      case "en_attente":
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const handleOpenPatient = (patientId: string) => {
    router.push(`/medecin/patients/${patientId}`);
  };

  const handleCreateOrdonnance = () => {
    router.push("/medecin/consultations");
  };

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Mes ordonnances</h1>
            <p className="text-muted-foreground">
              Historique des ordonnances prescrites par le médecin
            </p>
          </div>

          <Button onClick={handleCreateOrdonnance}>
            Nouvelle ordonnance via consultation
          </Button>
        </div>

        {createdOrdonnanceId && (
          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-green-700">
                ✅ Ordonnance créée avec succès.
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Émises</p>
              <p className="text-2xl font-bold">{stats.emises}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">En cours</p>
              <p className="text-2xl font-bold">{stats.enCours}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Dispensées</p>
              <p className="text-2xl font-bold">{stats.dispensees}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Payées</p>
              <p className="text-2xl font-bold">{stats.payees}</p>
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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tous les statuts</option>
              <option value="emise">Émise</option>
              <option value="en_cours">En cours</option>
              <option value="dispensee">Dispensée</option>
              <option value="expiree">Expirée</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tous les paiements</option>
              <option value="en_attente">En attente</option>
              <option value="facture">Facturé</option>
              <option value="paye">Payé</option>
            </select>

            <Button variant="outline" onClick={fetchOrdonnances}>
              Actualiser
            </Button>
          </CardContent>
        </Card>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement des ordonnances...
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : filteredOrdonnances.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune ordonnance trouvée.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredOrdonnances.map((ordonnance) => {
              const medicaments = parseMedicaments(ordonnance.medicaments);

              return (
                <Card
                  key={ordonnance.$id}
                  className={
                    ordonnance.$id === createdOrdonnanceId
                      ? "border-green-500"
                      : ""
                  }
                >
                  <CardContent className="py-4 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-lg">
                          {ordonnance.patientNom || "Patient"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {ordonnance.date?.slice(0, 16).replace("T", " ") ||
                            "-"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`text-xs px-2 py-1 rounded ${getStatusClass(
                            ordonnance.statut,
                          )}`}
                        >
                          {ordonnance.statut || "Sans statut"}
                        </span>

                        <span
                          className={`text-xs px-2 py-1 rounded ${getPaymentClass(
                            ordonnance.statutPaiement,
                          )}`}
                        >
                          {ordonnance.statutPaiement || "Paiement inconnu"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="font-medium">
                          Motif consultation :
                        </span>{" "}
                        {ordonnance.consultationMotif || "-"}
                      </p>
                      <p>
                        <span className="font-medium">Diagnostic :</span>{" "}
                        {ordonnance.consultationDiagnostic || "-"}
                      </p>
                      <p>
                        <span className="font-medium">Montant total :</span>{" "}
                        {ordonnance.montantTotal || 0} F
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Médicaments</p>

                      {medicaments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          Aucun médicament exploitable.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {medicaments.map((med, index) => (
                            <div
                              key={index}
                              className="rounded-md border p-3 bg-gray-50 text-sm"
                            >
                              <p className="font-medium">{med.nom || "-"}</p>
                              <p className="text-muted-foreground">
                                Dosage : {med.dosage || "-"} | Posologie :{" "}
                                {med.posologie || "-"} | Durée :{" "}
                                {med.duree || "-"} | Quantité :{" "}
                                {med.quantite || 0}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenPatient(ordonnance.assureId)}
                      >
                        Voir fiche patient
                      </Button>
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
