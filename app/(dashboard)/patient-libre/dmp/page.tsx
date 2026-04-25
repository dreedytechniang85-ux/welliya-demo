"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Heart,
  Loader2,
  Save,
  ShieldCheck,
  UserRound,
  AlertTriangle,
  Activity,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type DmpResponse = {
  user: {
    id: string;
    prenom: string;
    nom: string;
    email: string;
    telephone: string;
  };
  profil: {
    dateNaissance: string;
    sexe: string;
    adresse: string;
    numeroCNI: string;
    contactUrgenceNom: string;
    contactUrgenceTelephone: string;
  };
  dmp: {
    patientId: string;
    groupeSanguin: string;
    allergies: string;
    maladiesChroniques: string;
    traitementsEnCours: string;
    taille: string;
    poids: string;
    contactUrgenceNom: string;
    contactUrgenceTelephone: string;
    medecinTraitantId: string;
    dateCreation: string;
    dateMiseAJour: string;
  };
};

type DmpForm = {
  groupeSanguin: string;
  allergies: string;
  maladiesChroniques: string;
  traitementsEnCours: string;
  taille: string;
  poids: string;
  contactUrgenceNom: string;
  contactUrgenceTelephone: string;
};

const initialForm: DmpForm = {
  groupeSanguin: "",
  allergies: "",
  maladiesChroniques: "",
  traitementsEnCours: "",
  taille: "",
  poids: "",
  contactUrgenceNom: "",
  contactUrgenceTelephone: "",
};

export default function PatientLibreDMPPage() {
  const [data, setData] = useState<DmpResponse | null>(null);
  const [form, setForm] = useState<DmpForm>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const completion = useMemo(() => {
    const values = Object.values(form);
    const filled = values.filter((v) => v.trim() !== "").length;
    return Math.round((filled / values.length) * 100);
  }, [form]);

  useEffect(() => {
    const loadDmp = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/dmp", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger le DMP.");
          return;
        }

        setData(payload);
        setForm({
          groupeSanguin: payload.dmp.groupeSanguin ?? "",
          allergies: payload.dmp.allergies ?? "",
          maladiesChroniques: payload.dmp.maladiesChroniques ?? "",
          traitementsEnCours: payload.dmp.traitementsEnCours ?? "",
          taille: payload.dmp.taille ?? "",
          poids: payload.dmp.poids ?? "",
          contactUrgenceNom: payload.dmp.contactUrgenceNom ?? "",
          contactUrgenceTelephone: payload.dmp.contactUrgenceTelephone ?? "",
        });
      } catch (err) {
        console.error("Erreur chargement DMP :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadDmp();
  }, []);

  const updateField = <K extends keyof DmpForm>(
    field: K,
    value: DmpForm[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setIsSaving(true);

      const res = await fetch("/api/patient/dmp", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible de sauvegarder le DMP.");
        return;
      }

      setSuccess("Dossier médical mis à jour avec succès.");
      setData((prev) =>
        prev
          ? {
              ...prev,
              dmp: {
                ...prev.dmp,
                ...form,
                dateMiseAJour:
                  payload.dmp?.dateMiseAJour ?? new Date().toISOString(),
              },
            }
          : prev,
      );
    } catch (err) {
      console.error("Erreur sauvegarde DMP :", err);
      setError("Une erreur est survenue lors de la sauvegarde.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mon Dossier Médical Personnel
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Centralisez vos informations médicales essentielles et gardez le
              contrôle sur votre santé.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <p className="text-sm font-semibold text-emerald-800">
              Dossier complété à {completion}%
            </p>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        ) : null}

        {isLoading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <div className="flex items-center gap-3 text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Chargement du dossier médical...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Heart className="h-5 w-5 text-red-600" />
                    Informations médicales
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSave} className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Groupe sanguin
                        </label>
                        <Input
                          value={form.groupeSanguin}
                          onChange={(e) =>
                            updateField("groupeSanguin", e.target.value)
                          }
                          placeholder="Ex: O+, A-, AB+"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Taille
                        </label>
                        <Input
                          value={form.taille}
                          onChange={(e) =>
                            updateField("taille", e.target.value)
                          }
                          placeholder="Ex: 1m75"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Poids
                        </label>
                        <Input
                          value={form.poids}
                          onChange={(e) => updateField("poids", e.target.value)}
                          placeholder="Ex: 72 kg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Allergies
                      </label>
                      <textarea
                        value={form.allergies}
                        onChange={(e) =>
                          updateField("allergies", e.target.value)
                        }
                        rows={4}
                        placeholder="Mentionnez vos allergies connues..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Maladies chroniques
                      </label>
                      <textarea
                        value={form.maladiesChroniques}
                        onChange={(e) =>
                          updateField("maladiesChroniques", e.target.value)
                        }
                        rows={4}
                        placeholder="Ex: diabète, hypertension..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Traitements en cours
                      </label>
                      <textarea
                        value={form.traitementsEnCours}
                        onChange={(e) =>
                          updateField("traitementsEnCours", e.target.value)
                        }
                        rows={4}
                        placeholder="Listez les médicaments ou traitements suivis actuellement..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <h3 className="mb-3 text-base font-semibold text-slate-900">
                        Contact d’urgence
                      </h3>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700">
                            Nom du contact
                          </label>
                          <Input
                            value={form.contactUrgenceNom}
                            onChange={(e) =>
                              updateField("contactUrgenceNom", e.target.value)
                            }
                            placeholder="Nom complet"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700">
                            Téléphone du contact
                          </label>
                          <Input
                            value={form.contactUrgenceTelephone}
                            onChange={(e) =>
                              updateField(
                                "contactUrgenceTelephone",
                                e.target.value,
                              )
                            }
                            placeholder="77 000 00 00"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        className="rounded-xl"
                        disabled={isSaving}
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Enregistrer les modifications
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <UserRound className="h-5 w-5 text-slate-700" />
                      Identité patient
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div>
                      <p className="text-slate-500">Nom complet</p>
                      <p className="font-medium text-slate-900">
                        {data?.user.prenom} {data?.user.nom}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Email</p>
                      <p className="font-medium text-slate-900">
                        {data?.user.email || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Téléphone</p>
                      <p className="font-medium text-slate-900">
                        {data?.user.telephone || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Date de naissance</p>
                      <p className="font-medium text-slate-900">
                        {data?.profil.dateNaissance || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Sexe</p>
                      <p className="font-medium text-slate-900">
                        {data?.profil.sexe || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Adresse</p>
                      <p className="font-medium text-slate-900">
                        {data?.profil.adresse || "-"}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <ShieldCheck className="h-5 w-5 text-emerald-700" />
                      Bonnes pratiques
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Renseignez vos allergies pour aider le médecin à mieux
                      vous prendre en charge.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Gardez votre contact d’urgence à jour.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Mettez à jour vos traitements en cours après chaque
                      consultation importante.
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                      Dernière mise à jour
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-700">
                    {data?.dmp.dateMiseAJour
                      ? new Date(data.dmp.dateMiseAJour).toLocaleString()
                      : "Aucune mise à jour enregistrée"}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Activity className="h-5 w-5 text-cyan-700" />
                      Résumé santé
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Groupe sanguin</span>
                      <span className="font-medium text-slate-900">
                        {form.groupeSanguin || "-"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Taille</span>
                      <span className="font-medium text-slate-900">
                        {form.taille || "-"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Poids</span>
                      <span className="font-medium text-slate-900">
                        {form.poids || "-"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
