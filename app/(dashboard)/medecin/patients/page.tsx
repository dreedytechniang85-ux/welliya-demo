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

interface PatientItem {
  $id: string;
  $createdAt?: string;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  role?: "assure" | "patient_libre" | string;
  actif?: boolean;
  organisationId?: string | null;
  dateCreation?: string;
  statutValidation?: "en_attente" | "valide" | "rejete" | string;
}

export default function MedecinPatientsPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");

  const fetchPatients = async () => {
    if (!user?.organisationId) {
      setPatients([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await databases.listDocuments(DB_ID, COLLECTIONS.USERS, [
        Query.equal("organisationId", user.organisationId),
        Query.equal("role", ["assure", "patient_libre"]),
        Query.orderDesc("$createdAt"),
      ]);

      setPatients(res.documents as unknown as PatientItem[]);
    } catch (err) {
      console.error("Erreur chargement patients médecin :", err);
      setError("Impossible de charger la liste des patients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.organisationId) {
      fetchPatients();
    }
  }, [user?.organisationId]);

  const filteredPatients = useMemo(() => {
    let data = [...patients];

    if (typeFilter !== "all") {
      data = data.filter((p) => p.role === typeFilter);
    }

    if (statusFilter !== "all") {
      if (statusFilter === "actif") {
        data = data.filter((p) => p.actif === true);
      } else if (statusFilter === "inactif") {
        data = data.filter((p) => p.actif === false);
      } else if (statusFilter === "valide") {
        data = data.filter((p) => p.statutValidation === "valide");
      } else if (statusFilter === "en_attente") {
        data = data.filter((p) => p.statutValidation === "en_attente");
      } else if (statusFilter === "rejete") {
        data = data.filter((p) => p.statutValidation === "rejete");
      }
    }

    if (search.trim()) {
      const value = search.toLowerCase();

      data = data.filter((p) => {
        const fullName = `${p.prenom || ""} ${p.nom || ""}`.toLowerCase();

        return (
          fullName.includes(value) ||
          (p.email || "").toLowerCase().includes(value) ||
          (p.telephone || "").toLowerCase().includes(value) ||
          (p.$id || "").toLowerCase().includes(value)
        );
      });
    }

    return data;
  }, [patients, search, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: patients.length,
      assures: patients.filter((p) => p.role === "assure").length,
      patientsLibres: patients.filter((p) => p.role === "patient_libre").length,
      actifs: patients.filter((p) => p.actif).length,
    };
  }, [patients]);

  const handleOpenPatient = (patientId: string) => {
    router.push(`/medecin/patients/${patientId}`);
  };

  const handleNewConsultation = (patientId: string) => {
    router.push(`/medecin/nouvelle-consultation?patientId=${patientId}`);
  };

  const handleOpenDMP = (patientId: string) => {
    router.push(`/dmp?patientId=${patientId}`);
  };

  const getValidationBadgeClass = (statut?: string) => {
    switch (statut) {
      case "valide":
        return "bg-green-100 text-green-700";
      case "rejete":
        return "bg-red-100 text-red-700";
      case "en_attente":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Mes patients</h1>
            <p className="text-muted-foreground">
              Liste des patients liés à votre structure
            </p>
          </div>

          <Button onClick={() => router.push("/medecin/nouvelle-consultation")}>
            Nouvelle consultation
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Total patients</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Assurés</p>
              <p className="text-2xl font-bold">{stats.assures}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Patients libres</p>
              <p className="text-2xl font-bold">{stats.patientsLibres}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Actifs</p>
              <p className="text-2xl font-bold">{stats.actifs}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-wrap gap-3">
            <Input
              placeholder="Rechercher par nom, email, téléphone ou ID..."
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
              <option value="assure">Assurés</option>
              <option value="patient_libre">Patients libres</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tous les statuts</option>
              <option value="actif">Actifs</option>
              <option value="inactif">Inactifs</option>
              <option value="valide">Validés</option>
              <option value="en_attente">En attente</option>
              <option value="rejete">Rejetés</option>
            </select>
          </CardContent>
        </Card>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement des patients...
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : filteredPatients.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucun patient trouvé.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredPatients.map((patient) => (
              <Card key={patient.$id}>
                <CardContent className="py-4 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-lg font-semibold">
                        {patient.prenom || "Prénom"} {patient.nom || "Nom"}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs px-2 py-1 rounded bg-gray-100">
                          {patient.role === "assure"
                            ? "Assuré"
                            : "Patient libre"}
                        </span>

                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            patient.actif
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {patient.actif ? "Actif" : "Inactif"}
                        </span>

                        {patient.statutValidation && (
                          <span
                            className={`text-xs px-2 py-1 rounded ${getValidationBadgeClass(
                              patient.statutValidation,
                            )}`}
                          >
                            {patient.statutValidation}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      Créé le{" "}
                      {(patient.dateCreation || patient.$createdAt || "").slice(
                        0,
                        10,
                      ) || "-"}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Email</p>
                      <p className="font-medium">
                        {patient.email || "Non renseigné"}
                      </p>
                    </div>

                    <div>
                      <p className="text-muted-foreground">Téléphone</p>
                      <p className="font-medium">
                        {patient.telephone || "Non renseigné"}
                      </p>
                    </div>

                    <div>
                      <p className="text-muted-foreground">ID patient</p>
                      <p className="font-medium break-all">{patient.$id}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleOpenPatient(patient.$id)}
                    >
                      Voir fiche patient
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => handleOpenDMP(patient.$id)}
                    >
                      Ouvrir DMP
                    </Button>

                    <Button onClick={() => handleNewConsultation(patient.$id)}>
                      Nouvelle consultation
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
