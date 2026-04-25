"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, UserPlus, HeartPulse } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";

type RegisterPatientForm = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  password: string;
  confirmPassword: string;
  dateNaissance: string;
  sexe: "homme" | "femme" | "";
  adresse: string;
  numeroCNI: string;
  contactUrgenceNom: string;
  contactUrgenceTelephone: string;
};

const initialForm: RegisterPatientForm = {
  prenom: "",
  nom: "",
  email: "",
  telephone: "",
  password: "",
  confirmPassword: "",
  dateNaissance: "",
  sexe: "",
  adresse: "",
  numeroCNI: "",
  contactUrgenceNom: "",
  contactUrgenceTelephone: "",
};

export default function RegisterPatientPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState<RegisterPatientForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateField = <K extends keyof RegisterPatientForm>(
    field: K,
    value: RegisterPatientForm[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (
      !form.prenom ||
      !form.nom ||
      !form.email ||
      !form.telephone ||
      !form.password ||
      !form.confirmPassword ||
      !form.dateNaissance ||
      !form.sexe ||
      !form.adresse
    ) {
      return "Veuillez remplir tous les champs obligatoires.";
    }

    if (form.password.length < 8) {
      return "Le mot de passe doit contenir au moins 8 caractères.";
    }

    if (form.password !== form.confirmPassword) {
      return "Les mots de passe ne correspondent pas.";
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/patient/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          prenom: form.prenom,
          nom: form.nom,
          email: form.email,
          telephone: form.telephone,
          password: form.password,
          dateNaissance: form.dateNaissance,
          sexe: form.sexe,
          adresse: form.adresse,
          numeroCNI: form.numeroCNI,
          contactUrgenceNom: form.contactUrgenceNom,
          contactUrgenceTelephone: form.contactUrgenceTelephone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Erreur lors de l'inscription.");
        return;
      }

      await refreshUser();
      router.replace("/patient-libre");
      router.refresh();
    } catch (err) {
      console.error("Erreur inscription patient :", err);
      setError("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-6 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Créer un compte patient
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Accédez à votre espace santé personnel sur WELIYA
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 md:px-8 space-y-6">
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Informations personnelles
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Prénom"
                value={form.prenom}
                onChange={(e) => updateField("prenom", e.target.value)}
              />
              <Input
                placeholder="Nom"
                value={form.nom}
                onChange={(e) => updateField("nom", e.target.value)}
              />
              <Input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
              <Input
                placeholder="Téléphone"
                value={form.telephone}
                onChange={(e) => updateField("telephone", e.target.value)}
              />
              <Input
                type="date"
                value={form.dateNaissance}
                onChange={(e) => updateField("dateNaissance", e.target.value)}
              />
              <select
                value={form.sexe}
                onChange={(e) =>
                  updateField("sexe", e.target.value as "homme" | "femme" | "")
                }
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sélectionner le sexe</option>
                <option value="homme">Homme</option>
                <option value="femme">Femme</option>
              </select>

              <div className="md:col-span-2">
                <Input
                  placeholder="Adresse"
                  value={form.adresse}
                  onChange={(e) => updateField("adresse", e.target.value)}
                />
              </div>

              <Input
                placeholder="Numéro CNI (optionnel)"
                value={form.numeroCNI}
                onChange={(e) => updateField("numeroCNI", e.target.value)}
              />
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Sécurité du compte
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Input
                type="password"
                placeholder="Mot de passe"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
              />
              <Input
                type="password"
                placeholder="Confirmer le mot de passe"
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
              />
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Contact d&apos;urgence
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Nom du contact d'urgence"
                value={form.contactUrgenceNom}
                onChange={(e) =>
                  updateField("contactUrgenceNom", e.target.value)
                }
              />
              <Input
                placeholder="Téléphone du contact d'urgence"
                value={form.contactUrgenceTelephone}
                onChange={(e) =>
                  updateField("contactUrgenceTelephone", e.target.value)
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button
              type="submit"
              className="h-11 rounded-xl px-6"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Création en cours...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Créer mon compte
                </>
              )}
            </Button>

            <Link href="/auth/login">
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full rounded-xl"
              >
                J&apos;ai déjà un compte
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
