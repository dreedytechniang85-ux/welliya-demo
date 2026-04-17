"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

export default function PatientDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();

  const patientId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<any>(null);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [ordonnances, setOrdonnances] = useState<any[]>([]);

  useEffect(() => {
    const loadPatientData = async () => {
      if (!user?.organisationId || !patientId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // 1. Charger le patient
        const patientRes = await databases.getDocument(
          DB_ID,
          COLLECTIONS.USERS,
          patientId,
        );

        // sécurité simple : même organisation
        if (patientRes.organisationId !== user.organisationId) {
          alert("Accès non autorisé à ce patient");
          router.push("/medecin/patients");
          return;
        }

        setPatient(patientRes);

        // 2. Charger les consultations du patient
        const consultationsRes = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.CONSULTATIONS,
          [Query.equal("assureId", patientId), Query.orderDesc("date")],
        );

        setConsultations(consultationsRes.documents);

        // 3. Charger les ordonnances du patient
        const ordonnancesRes = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.ORDONNANCES,
          [Query.equal("assureId", patientId), Query.orderDesc("date")],
        );

        setOrdonnances(ordonnancesRes.documents);
      } catch (error) {
        console.error("Erreur chargement fiche patient :", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.organisationId && patientId) {
      loadPatientData();
    }
  }, [user?.organisationId, patientId, router]);

  const handleNewConsultation = () => {
    router.push(`/medecin/nouvelle-consultation?patientId=${patientId}`);
  };

  const handleBack = () => {
    router.push("/medecin/patients");
  };

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Fiche patient</h1>
            <p className="text-muted-foreground">
              Informations générales, historique et ordonnances
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={handleBack}>
              Retour
            </Button>
            <Button onClick={handleNewConsultation}>
              Nouvelle consultation
            </Button>
          </div>
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : !patient ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Patient introuvable.
            </CardContent>
          </Card>
        ) : (
          <>
            {/* INFOS PATIENT */}
            <Card>
              <CardHeader>
                <CardTitle>Informations patient</CardTitle>
              </CardHeader>

              <CardContent className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nom complet</p>
                  <p className="font-medium">
                    {patient.prenom} {patient.nom}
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
                  <p className="text-sm text-muted-foreground">Actif</p>
                  <p className="font-medium">{patient.actif ? "Oui" : "Non"}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">ID patient</p>
                  <p className="font-medium">{patient.$id}</p>
                </div>
              </CardContent>
            </Card>

            {/* HISTORIQUE CONSULTATIONS */}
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
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-medium">
                          {consultation.motif || "Consultation"}
                        </p>
                        <span className="text-xs px-2 py-1 rounded bg-gray-100">
                          {consultation.statut || "Sans statut"}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground">
                        Date : {consultation.date?.slice(0, 10) || "-"}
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
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* ORDONNANCES */}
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
                  ordonnances.map((ordonnance) => (
                    <div
                      key={ordonnance.$id}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-medium">
                          Ordonnance du {ordonnance.date?.slice(0, 10) || "-"}
                        </p>
                        <span className="text-xs px-2 py-1 rounded bg-gray-100">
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

                      <div className="text-sm">
                        <span className="font-medium">Médicaments :</span>
                        <pre className="mt-2 text-xs bg-gray-50 p-3 rounded overflow-x-auto whitespace-pre-wrap">
                          {ordonnance.medicaments || "Aucun médicament"}
                        </pre>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
