"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrendreRdvMedecinPage() {
  const params = useParams();
  const router = useRouter();

  const medecinId = params.id as string;

  const [medecin, setMedecin] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const today = useMemo(() => {
    return new Date().toISOString().slice(0, 10);
  }, []);

  const [form, setForm] = useState({
    patientNom: "",
    patientEmail: "",
    patientTelephone: "",
    date: today,
    slotDatetime: "",
    type: "presentiel",
    motif: "",
  });

  useEffect(() => {
    const loadMedecin = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const res = await fetch(`/api/annuaire/medecins/${medecinId}`, {
          method: "GET",
          cache: "no-store",
        });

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

    if (medecinId) {
      loadMedecin();
    }
  }, [medecinId]);

  useEffect(() => {
    const loadSlots = async () => {
      if (!medecinId || !form.date) return;

      try {
        setLoadingSlots(true);
        setErrorMessage("");
        setSlots([]);
        setForm((prev) => ({ ...prev, slotDatetime: "" }));

        const res = await fetch(
          `/api/annuaire/medecins/${medecinId}/slots?date=${form.date}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Erreur chargement créneaux.");
        }

        setSlots(data.slots || []);
      } catch (error: any) {
        setErrorMessage(error.message || "Erreur chargement créneaux.");
      } finally {
        setLoadingSlots(false);
      }
    };

    loadSlots();
  }, [medecinId, form.date]);

  const selectedSlot = useMemo(() => {
    return slots.find((slot) => slot.datetime === form.slotDatetime) || null;
  }, [slots, form.slotDatetime]);

  const availableTypes = useMemo(() => {
    if (!selectedSlot) {
      return ["presentiel"];
    }

    if (selectedSlot.type === "mixte") {
      return medecin?.teleconsultationActive
        ? ["presentiel", "teleconsultation"]
        : ["presentiel"];
    }

    if (selectedSlot.type === "teleconsultation") {
      return medecin?.teleconsultationActive ? ["teleconsultation"] : [];
    }

    return ["presentiel"];
  }, [selectedSlot, medecin]);

  useEffect(() => {
    if (!selectedSlot) return;

    if (!availableTypes.includes(form.type)) {
      setForm((prev) => ({
        ...prev,
        type: availableTypes[0] || "presentiel",
      }));
    }
  }, [selectedSlot, availableTypes, form.type]);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (!form.slotDatetime) {
        throw new Error("Veuillez choisir un créneau disponible.");
      }

      const res = await fetch(`/api/annuaire/medecins/${medecinId}/rdv`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientNom: form.patientNom,
          patientEmail: form.patientEmail,
          patientTelephone: form.patientTelephone,
          date: form.slotDatetime.slice(0, 10),
          heure: form.slotDatetime.slice(11, 16),
          slotDatetime: form.slotDatetime,
          type: form.type,
          motif: form.motif,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erreur création rendez-vous.");
      }

      setSuccessMessage("Votre demande de rendez-vous a été envoyée.");

      setTimeout(() => {
        router.push(`/annuaire/medecins/${medecinId}`);
      }, 1200);
    } catch (error: any) {
      setErrorMessage(error.message || "Erreur création rendez-vous.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-slate-500">Chargement...</p>
        </div>
      </main>
    );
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

            <form onSubmit={handleSubmit} className="grid gap-5">
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  placeholder="Votre nom complet"
                  value={form.patientNom}
                  onChange={(e) => updateField("patientNom", e.target.value)}
                />

                <Input
                  placeholder="Votre téléphone"
                  value={form.patientTelephone}
                  onChange={(e) =>
                    updateField("patientTelephone", e.target.value)
                  }
                />
              </div>

              <Input
                type="email"
                placeholder="Votre email"
                value={form.patientEmail}
                onChange={(e) => updateField("patientEmail", e.target.value)}
              />

              <div className="rounded-2xl border bg-slate-50 p-4">
                <div className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                  <Calendar className="h-4 w-4 text-emerald-700" />
                  Choisir une date
                </div>

                <Input
                  type="date"
                  min={today}
                  value={form.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  className="max-w-xs bg-white"
                />
              </div>

              <div className="rounded-2xl border bg-slate-50 p-4">
                <div className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                  <Clock className="h-4 w-4 text-emerald-700" />
                  Créneaux disponibles
                </div>

                {loadingSlots ? (
                  <p className="text-sm text-slate-500">
                    Chargement des créneaux...
                  </p>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Aucun créneau disponible pour cette date.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {slots.map((slot) => {
                      const selected = form.slotDatetime === slot.datetime;

                      return (
                        <button
                          key={slot.datetime}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              slotDatetime: slot.datetime,
                              type:
                                slot.type === "teleconsultation"
                                  ? "teleconsultation"
                                  : "presentiel",
                            }))
                          }
                          className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                            selected
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400"
                          }`}
                        >
                          {slot.heure}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedSlot && (
                <div className="rounded-2xl border bg-white p-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Type de consultation
                  </label>

                  <select
                    value={form.type}
                    onChange={(e) => updateField("type", e.target.value)}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {availableTypes.includes("presentiel") && (
                      <option value="presentiel">
                        Consultation présentielle
                      </option>
                    )}

                    {availableTypes.includes("teleconsultation") && (
                      <option value="teleconsultation">Téléconsultation</option>
                    )}
                  </select>
                </div>
              )}

              <textarea
                placeholder="Motif du rendez-vous"
                value={form.motif}
                onChange={(e) => updateField("motif", e.target.value)}
                className="min-h-28 rounded-md border border-input bg-background px-3 py-2 text-sm"
              />

              <Button
                type="submit"
                disabled={submitting || !form.slotDatetime}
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
