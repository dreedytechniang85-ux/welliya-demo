"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrendreRdvMedecinPage() {
  const params = useParams();
  const router = useRouter();
  const medecinId = params.id as string;

  const [medecin, setMedecin] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [form, setForm] = useState({
    patientNom: "",
    patientEmail: "",
    patientTelephone: "",
    date: "",
    heure: "",
    type: "presentiel",
    motif: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/annuaire/medecins/${medecinId}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Médecin introuvable.");
        }

        setMedecin(data.medecin);
      } catch (error: any) {
        setErrorMessage(error.message || "Erreur chargement médecin.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [medecinId]);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setErrorMessage("");
      setSuccessMessage("");

      const res = await fetch(`/api/annuaire/medecins/${medecinId}/rdv`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erreur création rendez-vous.");
      }

      setSuccessMessage("Votre demande de rendez-vous a été envoyée.");
      setTimeout(() => {
        router.push(`/annuaire/medecins/${medecinId}`);
      }, 1500);
    } catch (error: any) {
      setErrorMessage(error.message || "Erreur création rendez-vous.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <main className="p-8">Chargement...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href={`/annuaire/medecins/${medecinId}`}>
          <Button variant="outline" className="rounded-xl">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au profil
          </Button>
        </Link>

        <Card className="rounded-3xl">
          <CardHeader>
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Stethoscope className="h-7 w-7" />
            </div>

            <CardTitle className="text-2xl">
              Prendre rendez-vous avec Dr {medecin?.prenom} {medecin?.nom}
            </CardTitle>

            <p className="text-sm text-slate-500">
              {medecin?.specialite} · Consultation :{" "}
              {Number(medecin?.tarifConsultation || 0).toLocaleString("fr-FR")}{" "}
              FCFA
            </p>
          </CardHeader>

          <CardContent>
            {errorMessage && (
              <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mb-4 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-4">
              <Input
                placeholder="Votre nom complet"
                value={form.patientNom}
                onChange={(e) => updateField("patientNom", e.target.value)}
              />

              <Input
                type="email"
                placeholder="Votre email"
                value={form.patientEmail}
                onChange={(e) => updateField("patientEmail", e.target.value)}
              />

              <Input
                placeholder="Votre téléphone"
                value={form.patientTelephone}
                onChange={(e) =>
                  updateField("patientTelephone", e.target.value)
                }
              />

              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField("date", e.target.value)}
                />

                <Input
                  type="time"
                  value={form.heure}
                  onChange={(e) => updateField("heure", e.target.value)}
                />
              </div>

              <select
                value={form.type}
                onChange={(e) => updateField("type", e.target.value)}
                className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="presentiel">Consultation présentielle</option>
                {medecin?.teleconsultationActive && (
                  <option value="teleconsultation">Téléconsultation</option>
                )}
              </select>

              <textarea
                placeholder="Motif du rendez-vous"
                value={form.motif}
                onChange={(e) => updateField("motif", e.target.value)}
                className="min-h-28 rounded-md border border-input bg-background px-3 py-2 text-sm"
              />

              <Button
                type="submit"
                disabled={submitting}
                className="rounded-xl"
              >
                <Calendar className="mr-2 h-4 w-4" />
                {submitting ? "Envoi en cours..." : "Envoyer la demande"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
