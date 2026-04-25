"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UserRound,
  Loader2,
  Save,
  Phone,
  MapPin,
  CalendarDays,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ProfilResponse = {
  user: {
    id: string;
    prenom: string;
    nom: string;
    email: string;
    telephone: string;
    role: string;
    dateCreation: string;
  };
  profil: {
    userId: string;
    dateNaissance: string;
    sexe: string;
    adresse: string;
    numeroCNI: string;
    contactUrgenceNom: string;
    contactUrgenceTelephone: string;
    photoUrl: string;
  };
};

type ProfilForm = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  dateNaissance: string;
  sexe: string;
  adresse: string;
  numeroCNI: string;
  contactUrgenceNom: string;
  contactUrgenceTelephone: string;
  photoUrl: string;
};

const initialForm: ProfilForm = {
  prenom: "",
  nom: "",
  email: "",
  telephone: "",
  dateNaissance: "",
  sexe: "",
  adresse: "",
  numeroCNI: "",
  contactUrgenceNom: "",
  contactUrgenceTelephone: "",
  photoUrl: "",
};

export default function PatientLibreProfilPage() {
  const [data, setData] = useState<ProfilResponse | null>(null);
  const [form, setForm] = useState<ProfilForm>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfil = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/profil", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger le profil.");
          return;
        }

        setData(payload);
        setForm({
          prenom: payload.user.prenom ?? "",
          nom: payload.user.nom ?? "",
          email: payload.user.email ?? "",
          telephone: payload.user.telephone ?? "",
          dateNaissance: payload.profil.dateNaissance ?? "",
          sexe: payload.profil.sexe ?? "",
          adresse: payload.profil.adresse ?? "",
          numeroCNI: payload.profil.numeroCNI ?? "",
          contactUrgenceNom: payload.profil.contactUrgenceNom ?? "",
          contactUrgenceTelephone: payload.profil.contactUrgenceTelephone ?? "",
          photoUrl: payload.profil.photoUrl ?? "",
        });
      } catch (err) {
        console.error("Erreur chargement profil :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadProfil();
  }, []);

  const updateField = <K extends keyof ProfilForm>(
    field: K,
    value: ProfilForm[K],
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

    if (!form.prenom || !form.nom || !form.telephone) {
      setError("Prénom, nom et téléphone sont obligatoires.");
      return;
    }

    try {
      setIsSaving(true);

      const res = await fetch("/api/patient/profil", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible de sauvegarder le profil.");
        return;
      }

      setSuccess("Profil mis à jour avec succès.");

      setData((prev) =>
        prev
          ? {
              ...prev,
              user: {
                ...prev.user,
                prenom: payload.user.prenom,
                nom: payload.user.nom,
                email: payload.user.email,
                telephone: payload.user.telephone,
              },
              profil: {
                ...prev.profil,
                dateNaissance: payload.profil.dateNaissance,
                sexe: payload.profil.sexe,
                adresse: payload.profil.adresse,
                numeroCNI: payload.profil.numeroCNI,
                contactUrgenceNom: payload.profil.contactUrgenceNom,
                contactUrgenceTelephone: payload.profil.contactUrgenceTelephone,
                photoUrl: payload.profil.photoUrl,
              },
            }
          : prev,
      );
    } catch (err) {
      console.error("Erreur sauvegarde profil :", err);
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
              Mon profil / Paramètres
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Gérez vos informations personnelles et vos coordonnées
              essentielles.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/dmp">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Mon DMP
              </Button>
            </Link>

            <Link href="/patient-libre/documents">
              <Button className="rounded-xl">
                <ShieldCheck className="mr-2 h-4 w-4" />
                Mes documents
              </Button>
            </Link>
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
              <span>Chargement du profil...</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserRound className="h-5 w-5 text-slate-700" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Prénom
                      </label>
                      <Input
                        value={form.prenom}
                        onChange={(e) => updateField("prenom", e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Nom
                      </label>
                      <Input
                        value={form.nom}
                        onChange={(e) => updateField("nom", e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Email
                      </label>
                      <Input value={form.email} disabled />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Téléphone
                      </label>
                      <Input
                        value={form.telephone}
                        onChange={(e) =>
                          updateField("telephone", e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Date de naissance
                      </label>
                      <Input
                        type="date"
                        value={form.dateNaissance}
                        onChange={(e) =>
                          updateField("dateNaissance", e.target.value)
                        }
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Sexe
                      </label>
                      <select
                        value={form.sexe}
                        onChange={(e) => updateField("sexe", e.target.value)}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      >
                        <option value="">Sélectionner</option>
                        <option value="homme">Homme</option>
                        <option value="femme">Femme</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Adresse
                      </label>
                      <Input
                        value={form.adresse}
                        onChange={(e) => updateField("adresse", e.target.value)}
                        placeholder="Votre adresse complète"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Numéro CNI
                      </label>
                      <Input
                        value={form.numeroCNI}
                        onChange={(e) =>
                          updateField("numeroCNI", e.target.value)
                        }
                        placeholder="Numéro de pièce"
                      />
                    </div>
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
                    Résumé
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <p className="text-slate-500">Nom complet</p>
                    <p className="font-medium text-slate-900">
                      {form.prenom} {form.nom}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Téléphone</p>
                    <p className="font-medium text-slate-900">
                      {form.telephone || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Email</p>
                    <p className="font-medium text-slate-900">
                      {form.email || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Date de naissance</p>
                    <p className="font-medium text-slate-900">
                      {form.dateNaissance || "-"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Phone className="h-5 w-5 text-emerald-700" />
                    Contact
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <p className="text-slate-500">Contact d’urgence</p>
                    <p className="font-medium text-slate-900">
                      {form.contactUrgenceNom || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Téléphone urgence</p>
                    <p className="font-medium text-slate-900">
                      {form.contactUrgenceTelephone || "-"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="h-5 w-5 text-cyan-700" />
                    Adresse
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-slate-700">
                  {form.adresse || "Aucune adresse renseignée"}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <CalendarDays className="h-5 w-5 text-weliya-gold-500" />
                    Compte
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-slate-700">
                  Créé le{" "}
                  {data?.user.dateCreation
                    ? new Date(data.user.dateCreation).toLocaleDateString()
                    : "-"}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
