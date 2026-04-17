"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Query, ID } from "appwrite";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

export default function NouvelleConsultationPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const patientIdFromUrl = searchParams.get("patientId");

  const [patients, setPatients] = useState<any[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedPatientId, setSelectedPatientId] = useState(
    patientIdFromUrl || "",
  );
  const [typeConsultation, setTypeConsultation] = useState("presentiel");
  const [motif, setMotif] = useState("");
  const [diagnostic, setDiagnostic] = useState("");
  const [notes, setNotes] = useState("");
  const [montant, setMontant] = useState("");
  const [statut, setStatut] = useState("terminee");

  useEffect(() => {
    const loadPatients = async () => {
      if (!user?.organisationId) {
        setPatients([]);
        setLoadingPatients(false);
        return;
      }

      try {
        setLoadingPatients(true);

        const res = await databases.listDocuments(DB_ID, COLLECTIONS.USERS, [
          Query.equal("organisationId", user.organisationId),
          Query.equal("role", ["assure", "patient_libre"]),
        ]);

        setPatients(res.documents);
      } catch (error) {
        console.error("Erreur chargement patients :", error);
      } finally {
        setLoadingPatients(false);
      }
    };

    if (user?.organisationId) {
      loadPatients();
    }
  }, [user?.organisationId]);

  useEffect(() => {
    if (patientIdFromUrl) {
      setSelectedPatientId(patientIdFromUrl);
    }
  }, [patientIdFromUrl]);

  const selectedPatient = useMemo(() => {
    return patients.find((p) => p.$id === selectedPatientId) || null;
  }, [patients, selectedPatientId]);

  const handleSaveConsultation = async () => {
    if (!user) {
      alert("Utilisateur non connecté");
      return;
    }

    if (!selectedPatientId || !motif.trim() || !diagnostic.trim()) {
      alert("Veuillez remplir les champs obligatoires");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        organisationId: user.organisationId || null,
        medecinId: user.id,
        assureId: selectedPatientId,
        patientNom: selectedPatient
          ? `${selectedPatient.prenom} ${selectedPatient.nom}`
          : "",
        date: new Date().toISOString(),
        type: typeConsultation,
        motif,
        diagnostic,
        notes,
        statut,
        montant: montant ? Number(montant) : 0,
      };

      const consultation = await databases.createDocument(
        DB_ID,
        COLLECTIONS.CONSULTATIONS,
        ID.unique(),
        payload,
      );

      alert("✅ Consultation enregistrée avec succès");

      router.push(
        `/medecin/consultations?created=${consultation.$id}&patientId=${selectedPatientId}`,
      );
    } catch (error) {
      console.error("Erreur création consultation :", error);
      alert("Erreur lors de la création de la consultation");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndCreateOrdonnance = async () => {
    if (!user) {
      alert("Utilisateur non connecté");
      return;
    }

    if (!selectedPatientId || !motif.trim() || !diagnostic.trim()) {
      alert("Veuillez remplir les champs obligatoires");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        organisationId: user.organisationId || null,
        medecinId: user.id,
        assureId: selectedPatientId,
        patientNom: selectedPatient
          ? `${selectedPatient.prenom} ${selectedPatient.nom}`
          : "",
        date: new Date().toISOString(),
        type: typeConsultation,
        motif,
        diagnostic,
        notes,
        statut,
        montant: montant ? Number(montant) : 0,
      };

      const consultation = await databases.createDocument(
        DB_ID,
        COLLECTIONS.CONSULTATIONS,
        ID.unique(),
        payload,
      );

      alert("✅ Consultation enregistrée");

      router.push(
        `/medecin/ordonnances/nouvelle?consultationId=${consultation.$id}&patientId=${selectedPatientId}`,
      );
    } catch (error) {
      console.error("Erreur création consultation + ordonnance :", error);
      alert("Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Nouvelle consultation</h1>
          <p className="text-muted-foreground">
            Renseignez les informations de la consultation du patient
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Patient</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {loadingPatients ? (
              <p>Chargement des patients...</p>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Sélectionner un patient
                  </label>
                  <select
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="w-full border rounded-md p-2"
                  >
                    <option value="">Choisir un patient</option>
                    {patients.map((patient) => (
                      <option key={patient.$id} value={patient.$id}>
                        {patient.prenom} {patient.nom} —{" "}
                        {patient.role === "assure" ? "Assuré" : "Patient libre"}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPatient && (
                  <div className="rounded-lg border p-3 bg-gray-50 space-y-1">
                    <p className="font-medium">
                      {selectedPatient.prenom} {selectedPatient.nom}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Email : {selectedPatient.email || "Non renseigné"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Téléphone : {selectedPatient.telephone || "Non renseigné"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Type :{" "}
                      {selectedPatient.role === "assure"
                        ? "Assuré"
                        : "Patient libre"}
                    </p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Détails de la consultation</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Type de consultation
                </label>
                <select
                  value={typeConsultation}
                  onChange={(e) => setTypeConsultation(e.target.value)}
                  className="w-full border rounded-md p-2"
                >
                  <option value="presentiel">Présentiel</option>
                  <option value="teleconsultation">Téléconsultation</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Statut</label>
                <select
                  value={statut}
                  onChange={(e) => setStatut(e.target.value)}
                  className="w-full border rounded-md p-2"
                >
                  <option value="terminee">Terminée</option>
                  <option value="en_attente">En attente</option>
                  <option value="annulee">Annulée</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Motif</label>
              <Input
                placeholder="Motif de la consultation"
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Diagnostic</label>
              <textarea
                className="w-full min-h-[120px] border rounded-md p-3"
                placeholder="Diagnostic médical"
                value={diagnostic}
                onChange={(e) => setDiagnostic(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Notes</label>
              <textarea
                className="w-full min-h-[120px] border rounded-md p-3"
                placeholder="Observations, recommandations, détails complémentaires"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="space-y-2 max-w-xs">
              <label className="text-sm font-medium">Montant</label>
              <Input
                type="number"
                placeholder="Montant de la consultation"
                value={montant}
                onChange={(e) => setMontant(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => router.push("/medecin/patients")}
            disabled={saving}
          >
            Retour aux patients
          </Button>

          <Button onClick={handleSaveConsultation} disabled={saving}>
            {saving ? "Enregistrement..." : "Enregistrer la consultation"}
          </Button>

          <Button
            variant="outline"
            onClick={handleSaveAndCreateOrdonnance}
            disabled={saving}
          >
            {saving
              ? "Enregistrement..."
              : "Enregistrer et créer une ordonnance"}
          </Button>
        </div>
      </div>
    </ProtectedRoute>
  );
}
