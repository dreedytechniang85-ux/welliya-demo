"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterMedecinLibrePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    password: "",
    specialite: "",
    numeroOrdre: "",
    etablissement: "",
    adresseCabinet: "",
    bio: "",
    tarifConsultation: "",
    tarifTeleconsultation: "",
    teleconsultationActive: true,
  });

  const updateField = (field: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register-medecin-libre", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erreur inscription médecin.");
      }

      router.push("/auth/pending");
    } catch (err: any) {
      setError(err.message || "Erreur inconnue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-3xl border bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Stethoscope className="h-7 w-7" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Inscription médecin libre
            </h1>
            <p className="text-sm text-slate-500">
              Votre compte sera validé par le super administrateur Weliya.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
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
            type="password"
            placeholder="Mot de passe"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
          />

          <Input
            placeholder="Spécialité"
            value={form.specialite}
            onChange={(e) => updateField("specialite", e.target.value)}
          />

          <Input
            placeholder="Numéro d’ordre"
            value={form.numeroOrdre}
            onChange={(e) => updateField("numeroOrdre", e.target.value)}
          />

          <Input
            placeholder="Cabinet / établissement"
            value={form.etablissement}
            onChange={(e) => updateField("etablissement", e.target.value)}
          />

          <Input
            placeholder="Adresse du cabinet"
            value={form.adresseCabinet}
            onChange={(e) => updateField("adresseCabinet", e.target.value)}
          />

          <Input
            type="number"
            placeholder="Tarif consultation"
            value={form.tarifConsultation}
            onChange={(e) => updateField("tarifConsultation", e.target.value)}
          />

          <Input
            type="number"
            placeholder="Tarif téléconsultation"
            value={form.tarifTeleconsultation}
            onChange={(e) =>
              updateField("tarifTeleconsultation", e.target.value)
            }
          />

          <label className="flex items-center gap-3 rounded-xl border p-3 text-sm">
            <input
              type="checkbox"
              checked={form.teleconsultationActive}
              onChange={(e) =>
                updateField("teleconsultationActive", e.target.checked)
              }
            />
            Téléconsultation disponible
          </label>

          <textarea
            className="min-h-28 rounded-xl border px-4 py-3 md:col-span-2"
            placeholder="Présentation du médecin"
            value={form.bio}
            onChange={(e) => updateField("bio", e.target.value)}
          />

          <div className="flex items-center justify-between md:col-span-2">
            <Link href="/auth/login" className="text-sm text-slate-500">
              Déjà inscrit ? Se connecter
            </Link>

            <Button disabled={loading} type="submit">
              {loading ? "Création..." : "Envoyer ma demande"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
