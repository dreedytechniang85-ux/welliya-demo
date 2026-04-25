"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Video,
  Loader2,
  CalendarDays,
  PlusCircle,
  MonitorSmartphone,
  Clock3,
  CreditCard,
  ChevronRight,
  CheckCircle2,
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
  specialite: string;
};

type Teleconsultation = {
  id: string;
  medecinId: string;
  patientNom: string;
  date: string;
  type: "teleconsultation";
  motif: string;
  diagnostic: string;
  notes: string;
  statut: string;
  montant: number;
  lienVisio?: string;
};

type TeleconsultationsResponse = {
  medecins: Medecin[];
  teleconsultations: Teleconsultation[];
};

type TeleconsultationForm = {
  medecinId: string;
  date: string;
  motif: string;
};

const initialForm: TeleconsultationForm = {
  medecinId: "",
  date: "",
  motif: "",
};

export default function PatientLibreTeleconsultationsPage() {
  const [data, setData] = useState<TeleconsultationsResponse>({
    medecins: [],
    teleconsultations: [],
  });
  const [form, setForm] = useState<TeleconsultationForm>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const stats = useMemo(() => {
    const total = data.teleconsultations.length;
    const enAttente = data.teleconsultations.filter(
      (t) => t.statut === "en_attente",
    ).length;
    const confirmees = data.teleconsultations.filter(
      (t) => t.statut === "confirmee" || t.statut === "confirmee",
    ).length;
    const terminees = data.teleconsultations.filter(
      (t) => t.statut === "terminee" || t.statut === "termine",
    ).length;

    return { total, enAttente, confirmees, terminees };
  }, [data.teleconsultations]);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/teleconsultations", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(
            payload.error || "Impossible de charger les téléconsultations.",
          );
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement téléconsultations :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  const updateField = <K extends keyof TeleconsultationForm>(
    field: K,
    value: TeleconsultationForm[K],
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

    if (!form.medecinId || !form.date || !form.motif.trim()) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch("/api/patient/teleconsultations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible de créer la téléconsultation.");
        return;
      }

      setData((prev) => ({
        ...prev,
        teleconsultations: [
          payload.teleconsultation,
          ...prev.teleconsultations,
        ],
      }));

      setSuccess("Votre demande de téléconsultation a bien été enregistrée.");
      resetForm();
    } catch (err) {
      console.error("Erreur création téléconsultation :", err);
      setError("Une erreur est survenue pendant l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMedecinName = (medecinId: string) => {
    const medecin = data.medecins.find((m) => m.id === medecinId);
    if (!medecin) return "Médecin";
    return `Dr. ${medecin.prenom} ${medecin.nom}`;
  };

  const getStatusBadge = (statut: string) => {
    switch (statut) {
      case "terminee":
      case "termine":
        return "bg-emerald-100 text-emerald-700";
      case "confirmee":
      case "confirmee":
      case "confirmee":
        return "bg-blue-100 text-blue-700";
      case "en_attente":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mes téléconsultations
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Demandez une consultation à distance et suivez vos rendez-vous en
              ligne.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/consultations">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Consultations
              </Button>
            </Link>

            <Link href="/patient-libre/ordonnances">
              <Button className="rounded-xl">
                <Video className="mr-2 h-4 w-4" />
                Mes ordonnances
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
              <span>Chargement des téléconsultations...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-cyan-50 p-3 text-cyan-700">
                    <MonitorSmartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total</p>
                    <p className="text-xl font-bold text-slate-900">
                      {stats.total}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-amber-50 p-3 text-amber-700">
                    <Clock3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">En attente</p>
                    <p className="text-xl font-bold text-slate-900">
                      {stats.enAttente}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-blue-50 p-3 text-blue-700">
                    <CalendarDays className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Confirmées</p>
                    <p className="text-xl font-bold text-slate-900">
                      {stats.confirmees}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Terminées</p>
                    <p className="text-xl font-bold text-slate-900">
                      {stats.terminees}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <PlusCircle className="h-5 w-5 text-emerald-700" />
                    Nouvelle demande de téléconsultation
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
                              {medecin.specialite
                                ? ` — ${medecin.specialite}`
                                : ""}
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
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Motif
                      </label>
                      <textarea
                        value={form.motif}
                        onChange={(e) => updateField("motif", e.target.value)}
                        rows={5}
                        placeholder="Expliquez la raison de la téléconsultation..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-emerald-500"
                      />
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                      Tarif indicatif : <strong>7 500 F</strong>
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
                            <Video className="mr-2 h-4 w-4" />
                            Demander une téléconsultation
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
                      <MonitorSmartphone className="h-5 w-5 text-cyan-700" />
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
                            {medecin.specialite ||
                              medecin.email ||
                              "Disponible"}
                          </p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CreditCard className="h-5 w-5 text-weliya-gold-500" />À
                      prévoir
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      La téléconsultation sera ensuite liée au paiement et au
                      portefeuille.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Un lien visio pourra être ajouté après confirmation du
                      rendez-vous.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Historique des téléconsultations
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.teleconsultations.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                    Aucune téléconsultation enregistrée pour le moment.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.teleconsultations.map((item) => (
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
                            <span>Téléconsultation</span>
                          </div>

                          {item.lienVisio ? (
                            <div className="mt-3">
                              <a
                                href={item.lienVisio}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-cyan-700 hover:underline"
                              >
                                Rejoindre la session vidéo
                              </a>
                            </div>
                          ) : null}
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">
                            {Number(item.montant).toLocaleString("fr-FR")} F
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-xl px-3 py-1 text-xs font-semibold ${getStatusBadge(
                              item.statut,
                            )}`}
                          >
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
