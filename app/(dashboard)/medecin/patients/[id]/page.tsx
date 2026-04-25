"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

interface Patient {
  $id: string;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  role?: "assure" | "patient_libre" | string;
  actif?: boolean;
  organisationId?: string | null;
}

interface Consultation {
  $id: string;
  date?: string;
  type?: string;
  motif?: string;
  diagnostic?: string;
  notes?: string;
  statut?: string;
  montant?: number;
  medecinId?: string;
  assureId?: string;
  organisationId?: string | null;
}

interface MedicamentItem {
  nom: string;
  dosage: string;
  posologie: string;
  duree: string;
  quantite: number;
}

interface Ordonnance {
  $id: string;
  date?: string;
  statut?: string;
  statutPaiement?: string;
  montantTotal?: number;
  medicaments?: string;
  consultationId?: string;
  assureId?: string;
  organisationId?: string | null;
}

export default function PatientDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();

  const patientId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [ordonnances, setOrdonnances] = useState<Ordonnance[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPatientData = async () => {
      if (!user?.organisationId || !patientId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const patientRes = await databases.getDocument(
          DB_ID,
          COLLECTIONS.USERS,
          patientId,
        );

        if (patientRes.organisationId !== user.organisationId) {
          setError("Accès non autorisé à ce patient.");
          router.push("/medecin/patients");
          return;
        }

        setPatient(patientRes as Patient);

        const consultationsRes = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.CONSULTATIONS,
          [
            Query.equal("assureId", patientId),
            Query.equal("organisationId", user.organisationId),
            Query.orderDesc("date"),
          ],
        );

        setConsultations(
          consultationsRes.documents as unknown as Consultation[],
        );

        const ordonnancesRes = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.ORDONNANCES,
          [
            Query.equal("assureId", patientId),
            Query.equal("organisationId", user.organisationId),
            Query.orderDesc("date"),
          ],
        );

        setOrdonnances(ordonnancesRes.documents as unknown as Ordonnance[]);
      } catch (error) {
        console.error("Erreur chargement fiche patient :", error);
        setError("Impossible de charger la fiche patient.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.organisationId && patientId) {
      loadPatientData();
    }
  }, [user?.organisationId, patientId, router]);

  const stats = useMemo(() => {
    return {
      totalConsultations: consultations.length,
      totalOrdonnances: ordonnances.length,
      derniereConsultation: consultations[0]?.date || null,
      derniereOrdonnance: ordonnances[0]?.date || null,
    };
  }, [consultations, ordonnances]);

  const handleNewConsultation = () => {
    router.push(`/medecin/nouvelle-consultation?patientId=${patientId}`);
  };

  const handleOpenDMP = () => {
    router.push(`/dmp?patientId=${patientId}`);
  };

  const handleBack = () => {
    router.push("/medecin/patients");
  };

  const handleCreateOrdonnance = (consultationId: string) => {
    router.push(
      `/medecin/ordonnances/nouvelle?consultationId=${consultationId}&patientId=${patientId}`,
    );
  };

  const parseMedicaments = (value?: string): MedicamentItem[] => {
    if (!value) return [];

    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const getConsultationStatusClass = (statut?: string) => {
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

  const getOrdonnanceStatusClass = (statut?: string) => {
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

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Fiche patient</h1>
            <p className="text-muted-foreground">
              Informations générales, historique, ordonnances et accès DMP
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleBack}>
              Retour
            </Button>
            <Button variant="outline" onClick={handleOpenDMP}>
              Ouvrir le DMP
            </Button>
            <Button onClick={handleNewConsultation}>
              Nouvelle consultation
            </Button>
          </div>
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : !patient ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Patient introuvable.
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="py-5">
                  <p className="text-sm text-muted-foreground">Consultations</p>
                  <p className="text-2xl font-bold">
                    {stats.totalConsultations}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-5">
                  <p className="text-sm text-muted-foreground">Ordonnances</p>
                  <p className="text-2xl font-bold">{stats.totalOrdonnances}</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-5">
                  <p className="text-sm text-muted-foreground">
                    Dernière consultation
                  </p>
                  <p className="text-sm font-medium">
                    {stats.derniereConsultation
                      ? stats.derniereConsultation.slice(0, 10)
                      : "Aucune"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-5">
                  <p className="text-sm text-muted-foreground">
                    Dernière ordonnance
                  </p>
                  <p className="text-sm font-medium">
                    {stats.derniereOrdonnance
                      ? stats.derniereOrdonnance.slice(0, 10)
                      : "Aucune"}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Informations patient</CardTitle>
              </CardHeader>

              <CardContent className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nom complet</p>
                  <p className="font-medium">
                    {patient.prenom || "-"} {patient.nom || ""}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">
                    {patient.role === "assure" ? "Assuré" : "Patient libre"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">
                    {patient.email || "Non renseigné"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Téléphone</p>
                  <p className="font-medium">
                    {patient.telephone || "Non renseigné"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <p className="font-medium">
                    {patient.actif ? "Actif" : "Inactif"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">ID patient</p>
                  <p className="font-medium break-all">{patient.$id}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Historique des consultations</CardTitle>
                <span className="text-sm text-muted-foreground">
                  {consultations.length} consultation(s)
                </span>
              </CardHeader>

              <CardContent className="space-y-4">
                {consultations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucune consultation trouvée.
                  </p>
                ) : (
                  consultations.map((consultation) => (
                    <div
                      key={consultation.$id}
                      className="border rounded-lg p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-medium">
                          {consultation.motif || "Consultation"}
                        </p>
                        <span
                          className={`text-xs px-2 py-1 rounded ${getConsultationStatusClass(
                            consultation.statut,
                          )}`}
                        >
                          {consultation.statut || "Sans statut"}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground">
                        Date :{" "}
                        {consultation.date?.slice(0, 16).replace("T", " ") ||
                          "-"}
                      </p>

                      <p className="text-sm">
                        <span className="font-medium">Type :</span>{" "}
                        {consultation.type || "-"}
                      </p>

                      <p className="text-sm">
                        <span className="font-medium">Diagnostic :</span>{" "}
                        {consultation.diagnostic || "-"}
                      </p>

                      <p className="text-sm">
                        <span className="font-medium">Notes :</span>{" "}
                        {consultation.notes || "-"}
                      </p>

                      <p className="text-sm">
                        <span className="font-medium">Montant :</span>{" "}
                        {consultation.montant || 0} F
                      </p>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button
                          variant="outline"
                          onClick={() =>
                            handleCreateOrdonnance(consultation.$id)
                          }
                        >
                          Créer ordonnance
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Ordonnances</CardTitle>
                <span className="text-sm text-muted-foreground">
                  {ordonnances.length} ordonnance(s)
                </span>
              </CardHeader>

              <CardContent className="space-y-4">
                {ordonnances.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucune ordonnance trouvée.
                  </p>
                ) : (
                  ordonnances.map((ordonnance) => {
                    const medicaments = parseMedicaments(
                      ordonnance.medicaments,
                    );

                    return (
                      <div
                        key={ordonnance.$id}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-medium">
                            Ordonnance du {ordonnance.date?.slice(0, 10) || "-"}
                          </p>
                          <span
                            className={`text-xs px-2 py-1 rounded ${getOrdonnanceStatusClass(
                              ordonnance.statut,
                            )}`}
                          >
                            {ordonnance.statut || "Sans statut"}
                          </span>
                        </div>

                        <p className="text-sm">
                          <span className="font-medium">Statut paiement :</span>{" "}
                          {ordonnance.statutPaiement || "-"}
                        </p>

                        <p className="text-sm">
                          <span className="font-medium">Montant :</span>{" "}
                          {ordonnance.montantTotal || 0} F
                        </p>

                        <div className="text-sm space-y-2">
                          <span className="font-medium">Médicaments :</span>

                          {medicaments.length === 0 ? (
                            <p className="text-muted-foreground">
                              Aucun médicament exploitable.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {medicaments.map((med, index) => (
                                <div
                                  key={index}
                                  className="rounded-md border p-3 bg-gray-50"
                                >
                                  <p className="font-medium">
                                    {med.nom || "-"}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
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
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
