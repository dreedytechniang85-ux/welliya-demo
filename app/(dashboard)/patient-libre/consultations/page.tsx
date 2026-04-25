"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Loader2,
  PlusCircle,
  Stethoscope,
  Video,
  Clock3,
  CreditCard,
  ChevronRight,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Medecin = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
};

type Consultation = {
  id: string;
  medecinId: string;
  patientNom: string;
  date: string;
  type: "presentiel" | "teleconsultation";
  motif: string;
  diagnostic: string;
  notes: string;
  statut: string;
  montant: number;
};

type ConsultationsResponse = {
  medecins: Medecin[];
  consultations: Consultation[];
};

type ConsultationForm = {
  medecinId: string;
  date: string;
  type: "presentiel" | "teleconsultation" | "";
  motif: string;
};

const initialForm: ConsultationForm = {
  medecinId: "",
  date: "",
  type: "",
  motif: "",
};

export default function PatientLibreConsultationsPage() {
  const [data, setData] = useState<ConsultationsResponse>({
    medecins: [],
    consultations: [],
  });
  const [form, setForm] = useState<ConsultationForm>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedPrice = useMemo(() => {
    if (form.type === "teleconsultation") return "7 500 F";
    if (form.type === "presentiel") return "10 000 F";
    return "-";
  }, [form.type]);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/consultations", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger les consultations.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement consultations :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  const updateField = <K extends keyof ConsultationForm>(
    field: K,
    value: ConsultationForm[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.medecinId || !form.date || !form.type || !form.motif.trim()) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch("/api/patient/consultations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible de créer la consultation.");
        return;
      }

      setData((prev) => ({
        ...prev,
        consultations: [payload.consultation, ...prev.consultations],
      }));

      setSuccess("Votre demande de consultation a bien été enregistrée.");
      resetForm();
    } catch (err) {
      console.error("Erreur création consultation :", err);
      setError("Une erreur est survenue pendant l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMedecinName = (medecinId: string) => {
    const medecin = data.medecins.find((m) => m.id === medecinId);
    return medecin ? `Dr. ${medecin.prenom} ${medecin.nom}` : "Médecin";
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mes consultations
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Demandez une consultation présentielle ou une téléconsultation et
              suivez votre historique médical.
            </p>
          </div>

          <Link href="/patient-libre/dmp">
            <Button variant="outline" className="rounded-xl">
              <ChevronRight className="mr-2 h-4 w-4" />
              Aller à mon DMP
            </Button>
          </Link>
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
              <span>Chargement des consultations...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <PlusCircle className="h-5 w-5 text-emerald-700" />
                    Nouvelle demande de consultation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Médecin
                        </label>
                        <select
                          value={form.medecinId}
                          onChange={(e) =>
                            updateField("medecinId", e.target.value)
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Sélectionner un médecin</option>
                          {data.medecins.map((medecin) => (
                            <option key={medecin.id} value={medecin.id}>
                              Dr. {medecin.prenom} {medecin.nom}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Date souhaitée
                        </label>
                        <Input
                          type="datetime-local"
                          value={form.date}
                          onChange={(e) => updateField("date", e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Type de consultation
                        </label>
                        <select
                          value={form.type}
                          onChange={(e) =>
                            updateField(
                              "type",
                              e.target.value as
                                | "presentiel"
                                | "teleconsultation"
                                | "",
                            )
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Sélectionner le type</option>
                          <option value="presentiel">Présentiel</option>
                          <option value="teleconsultation">
                            Téléconsultation
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Tarif estimatif
                        </label>
                        <div className="flex h-10 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
                          {selectedPrice}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Motif de consultation
                      </label>
                      <textarea
                        value={form.motif}
                        onChange={(e) => updateField("motif", e.target.value)}
                        rows={5}
                        placeholder="Décrivez brièvement votre besoin ou symptôme..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-emerald-500"
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        className="rounded-xl"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <CalendarDays className="mr-2 h-4 w-4" />
                            Demander une consultation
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
                      <Stethoscope className="h-5 w-5 text-blue-600" />
                      Médecins disponibles
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.medecins.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Aucun médecin disponible pour le moment.
                      </p>
                    ) : (
                      data.medecins.slice(0, 5).map((medecin) => (
                        <div
                          key={medecin.id}
                          className="rounded-xl border border-slate-200 px-3 py-3"
                        >
                          <p className="text-sm font-medium text-slate-900">
                            Dr. {medecin.prenom} {medecin.nom}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {medecin.email || medecin.telephone || "Disponible"}
                          </p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CreditCard className="h-5 w-5 text-weliya-gold-500" />
                      Tarifs indicatifs
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Consultation générale</span>
                      <span className="font-semibold">10 000 F</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Téléconsultation</span>
                      <span className="font-semibold">7 500 F</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Spécialiste</span>
                      <span className="font-semibold">20 000 F</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Clock3 className="h-5 w-5 text-emerald-700" />
                      Bon à savoir
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Les consultations demandées apparaissent d’abord en statut
                      <strong> en attente</strong>.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Une téléconsultation pourra ensuite générer une ordonnance
                      et un lien de suivi.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Historique des consultations
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.consultations.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                    Aucune consultation enregistrée pour le moment.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.consultations.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-2xl border border-slate-200 px-4 py-4 md:flex-row md:items-center md:justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {getMedecinName(item.medecinId)}
                          </p>
                          <p className="mt-1 text-sm text-slate-700">
                            {item.motif}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span>
                              {item.date
                                ? new Date(item.date).toLocaleString()
                                : "-"}
                            </span>
                            <span>•</span>
                            <span>
                              {item.type === "teleconsultation"
                                ? "Téléconsultation"
                                : "Présentiel"}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">
                            {item.montant?.toLocaleString?.("fr-FR") ??
                              item.montant}{" "}
                            F
                          </p>
                          <span className="text-xs font-semibold text-emerald-600">
                            {item.statut}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
