"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ID } from "appwrite";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

interface MedicamentForm {
  nom: string;
  dosage: string;
  posologie: string;
  duree: string;
  quantite: number | "";
}

interface ConsultationItem {
  $id: string;
  organisationId?: string | null;
  medecinId?: string;
  assureId?: string;
  patientNom?: string;
  date?: string;
  type?: string;
  motif?: string;
  diagnostic?: string;
  notes?: string;
  statut?: string;
  montant?: number;
}

interface PatientItem {
  $id: string;
  organisationId?: string | null;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  role?: string;
  actif?: boolean;
}

export default function NouvelleOrdonnancePage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const consultationId = searchParams.get("consultationId");
  const patientId = searchParams.get("patientId");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [consultation, setConsultation] = useState<ConsultationItem | null>(
    null,
  );
  const [patient, setPatient] = useState<PatientItem | null>(null);

  const [statutPaiement, setStatutPaiement] = useState("en_attente");
  const [montantTotal, setMontantTotal] = useState("");

  const [medicaments, setMedicaments] = useState<MedicamentForm[]>([
    {
      nom: "",
      dosage: "",
      posologie: "",
      duree: "",
      quantite: "",
    },
  ]);

  useEffect(() => {
    const loadData = async () => {
      if (!consultationId || !patientId || !user?.id) {
        setLoading(false);
        setError("Consultation, patient ou utilisateur manquant.");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const consultationRes = await databases.getDocument(
          DB_ID,
          COLLECTIONS.CONSULTATIONS,
          consultationId,
        );

        const patientRes = await databases.getDocument(
          DB_ID,
          COLLECTIONS.USERS,
          patientId,
        );

        const consultationData = consultationRes as unknown as ConsultationItem;
        const patientData = patientRes as unknown as PatientItem;

        if (consultationData.medecinId !== user.id) {
          setError(
            "Cette consultation n’est pas rattachée à votre compte médecin.",
          );
          return;
        }

        if (consultationData.assureId !== patientId) {
          setError("Le patient fourni ne correspond pas à la consultation.");
          return;
        }

        if (
          user.organisationId &&
          consultationData.organisationId &&
          consultationData.organisationId !== user.organisationId
        ) {
          setError("Cette consultation appartient à une autre organisation.");
          return;
        }

        setConsultation(consultationData);
        setPatient(patientData);
      } catch (err) {
        console.error("Erreur chargement ordonnance :", err);
        setError("Impossible de charger les informations de la consultation.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [consultationId, patientId, user?.id, user?.organisationId]);

  const addMedicament = () => {
    setMedicaments((prev) => [
      ...prev,
      {
        nom: "",
        dosage: "",
        posologie: "",
        duree: "",
        quantite: "",
      },
    ]);
  };

  const removeMedicament = (index: number) => {
    setMedicaments((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMedicament = (
    index: number,
    field: keyof MedicamentForm,
    value: string,
  ) => {
    setMedicaments((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]:
                field === "quantite" ? (value ? Number(value) : "") : value,
            }
          : item,
      ),
    );
  };

  const isValidMedicament = (m: MedicamentForm) => {
    return (
      m.nom.trim() &&
      m.dosage.trim() &&
      m.posologie.trim() &&
      m.duree.trim() &&
      m.quantite !== "" &&
      Number(m.quantite) > 0
    );
  };

  const validMedicaments = useMemo(() => {
    return medicaments.filter(isValidMedicament);
  }, [medicaments]);

  const totalQuantites = useMemo(() => {
    return validMedicaments.reduce(
      (sum, m) => sum + Number(m.quantite || 0),
      0,
    );
  }, [validMedicaments]);

  const handleSaveOrdonnance = async () => {
    if (!user) {
      alert("Utilisateur non connecté");
      return;
    }

    if (!consultationId || !patientId || !consultation) {
      alert("Consultation ou patient manquant");
      return;
    }

    if (validMedicaments.length === 0) {
      alert("Veuillez renseigner au moins un médicament valide");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        organisationId: user.organisationId || null,
        consultationId,
        medecinId: user.id,
        medecinNom: `${user.prenom || ""} ${user.nom || ""}`.trim(),
        assureId: patientId,
        patientNom: patient
          ? `${patient.prenom || ""} ${patient.nom || ""}`.trim()
          : consultation.patientNom || "",
        consultationMotif: consultation?.motif || "",
        consultationDiagnostic: consultation?.diagnostic || "",
        date: new Date().toISOString(),
        medicaments: JSON.stringify(validMedicaments),
        statut: "emise",
        statutPaiement,
        montantTotal: montantTotal ? Number(montantTotal) : 0,
      };

      const ordonnance = await databases.createDocument(
        DB_ID,
        COLLECTIONS.ORDONNANCES,
        ID.unique(),
        payload,
      );

      alert("✅ Ordonnance créée avec succès");
      router.push(
        `/medecin/ordonnances?created=${ordonnance.$id}&consultationId=${consultationId}`,
      );
    } catch (err) {
      console.error("Erreur création ordonnance :", err);
      alert("Erreur lors de la création de l'ordonnance");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Nouvelle ordonnance</h1>
          <p className="text-muted-foreground">
            Ajoutez les médicaments prescrits pour cette consultation
          </p>
        </div>

        {!consultationId || !patientId ? (
          <Card>
            <CardContent className="py-8">
              <p className="text-sm text-red-600">
                Consultation ou patient manquant dans l’URL.
              </p>
            </CardContent>
          </Card>
        ) : loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement...
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Informations consultation</CardTitle>
              </CardHeader>

              <CardContent className="space-y-2">
                <p>
                  <span className="font-medium">Patient :</span>{" "}
                  {patient
                    ? `${patient.prenom || ""} ${patient.nom || ""}`.trim()
                    : "Non trouvé"}
                </p>
                <p>
                  <span className="font-medium">Motif :</span>{" "}
                  {consultation?.motif || "-"}
                </p>
                <p>
                  <span className="font-medium">Diagnostic :</span>{" "}
                  {consultation?.diagnostic || "-"}
                </p>
                <p>
                  <span className="font-medium">Type :</span>{" "}
                  {consultation?.type || "-"}
                </p>
                <p>
                  <span className="font-medium">Date :</span>{" "}
                  {consultation?.date?.slice(0, 16).replace("T", " ") || "-"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Détails ordonnance</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Statut initial
                    </label>
                    <div className="w-full border rounded-md p-2 bg-gray-50 text-sm">
                      Émise
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Statut paiement
                    </label>
                    <select
                      value={statutPaiement}
                      onChange={(e) => setStatutPaiement(e.target.value)}
                      className="w-full border rounded-md p-2"
                    >
                      <option value="en_attente">En attente</option>
                      <option value="facture">Facturé</option>
                      <option value="paye">Payé</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Montant total</label>
                    <Input
                      type="number"
                      placeholder="Montant total"
                      value={montantTotal}
                      onChange={(e) => setMontantTotal(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Médicaments</CardTitle>
                <Button type="button" variant="outline" onClick={addMedicament}>
                  Ajouter un médicament
                </Button>
              </CardHeader>

              <CardContent className="space-y-6">
                {medicaments.map((medicament, index) => (
                  <div
                    key={index}
                    className="border rounded-lg p-4 space-y-4 bg-gray-50"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium">Médicament #{index + 1}</p>

                      {medicaments.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => removeMedicament(index)}
                        >
                          Supprimer
                        </Button>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Nom</label>
                        <Input
                          placeholder="Nom du médicament"
                          value={medicament.nom}
                          onChange={(e) =>
                            updateMedicament(index, "nom", e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Dosage</label>
                        <Input
                          placeholder="Ex: 500mg"
                          value={medicament.dosage}
                          onChange={(e) =>
                            updateMedicament(index, "dosage", e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Posologie</label>
                        <Input
                          placeholder="Ex: 1 comprimé matin et soir"
                          value={medicament.posologie}
                          onChange={(e) =>
                            updateMedicament(index, "posologie", e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Durée</label>
                        <Input
                          placeholder="Ex: 7 jours"
                          value={medicament.duree}
                          onChange={(e) =>
                            updateMedicament(index, "duree", e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2 md:col-span-2 max-w-xs">
                        <label className="text-sm font-medium">Quantité</label>
                        <Input
                          type="number"
                          placeholder="Quantité"
                          value={medicament.quantite}
                          onChange={(e) =>
                            updateMedicament(index, "quantite", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <div className="rounded-lg border p-4 bg-blue-50 text-sm space-y-1">
                  <p>
                    <span className="font-medium">Médicaments valides :</span>{" "}
                    {validMedicaments.length}
                  </p>
                  <p>
                    <span className="font-medium">Quantité totale :</span>{" "}
                    {totalQuantites}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => router.back()}
                disabled={saving}
              >
                Retour
              </Button>

              <Button onClick={handleSaveOrdonnance} disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer l’ordonnance"}
              </Button>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
