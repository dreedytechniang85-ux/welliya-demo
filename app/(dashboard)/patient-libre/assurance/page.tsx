"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldPlus,
  Loader2,
  CheckCircle2,
  Clock3,
  CreditCard,
  ChevronRight,
  BadgePercent,
  FileText,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Offre = {
  id: "cmu" | "mutuelle" | "privee";
  label: string;
  description: string;
  prime: number;
  tauxCouverture: number;
};

type Contrat = {
  id: string;
  assureId: string;
  assureurId: string;
  typeAssurance: "cmu" | "mutuelle" | "privee";
  statut: "actif" | "suspendu" | "expire" | "resilie";
  dateDebut: string;
  dateFin: string;
  prime: number;
  tauxCouverture: number;
  organisationId?: string | null;
};

type AssuranceResponse = {
  offres: Offre[];
  contrats: Contrat[];
};

type SouscriptionForm = {
  typeAssurance: "" | "cmu" | "mutuelle" | "privee";
  organisme: string;
  dateDebut: string;
};

const initialForm: SouscriptionForm = {
  typeAssurance: "",
  organisme: "",
  dateDebut: "",
};

export default function PatientLibreAssurancePage() {
  const [data, setData] = useState<AssuranceResponse>({
    offres: [],
    contrats: [],
  });
  const [form, setForm] = useState<SouscriptionForm>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadAssurance = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/assurance", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger les offres.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement assurance :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadAssurance();
  }, []);

  const selectedOffer = useMemo(() => {
    return data.offres.find((o) => o.id === form.typeAssurance) ?? null;
  }, [data.offres, form.typeAssurance]);

  const updateField = <K extends keyof SouscriptionForm>(
    field: K,
    value: SouscriptionForm[K],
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

    if (!form.typeAssurance || !form.organisme.trim() || !form.dateDebut) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch("/api/patient/assurance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible d'enregistrer la souscription.");
        return;
      }

      setData((prev) => ({
        ...prev,
        contrats: [payload.contrat, ...prev.contrats],
      }));

      setSuccess("Votre demande de souscription a été enregistrée.");
      resetForm();
    } catch (err) {
      console.error("Erreur souscription assurance :", err);
      setError("Une erreur est survenue pendant l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeContract = data.contrats.find((c) => c.statut === "actif");
  const pendingLikeContract = data.contrats.find(
    (c) => c.statut === "suspendu",
  );

  const getStatutBadge = (statut: Contrat["statut"]) => {
    switch (statut) {
      case "actif":
        return "bg-emerald-100 text-emerald-700";
      case "suspendu":
        return "bg-amber-100 text-amber-700";
      case "expire":
        return "bg-slate-200 text-slate-700";
      case "resilie":
        return "bg-red-100 text-red-700";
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
              Assurance / Souscription
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Comparez les offres et soumettez votre demande de couverture
              santé.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/paiements">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Mes paiements
              </Button>
            </Link>

            <Link href="/patient-libre/historique">
              <Button className="rounded-xl">
                <FileText className="mr-2 h-4 w-4" />
                Historique global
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
              <span>Chargement des offres d'assurance...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 to-cyan-50">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-emerald-100 p-2.5">
                      <ShieldPlus className="h-6 w-6 text-emerald-700" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {activeContract
                          ? "Votre couverture est active"
                          : pendingLikeContract
                            ? "Votre demande est en cours de traitement"
                            : "Vous n’avez pas encore de couverture active"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {activeContract
                          ? "Consultez les détails de votre contrat et votre niveau de couverture."
                          : pendingLikeContract
                            ? "Votre dossier de souscription a été enregistré et attend validation."
                            : "Souscrire une couverture peut réduire vos dépenses sur les consultations, analyses et médicaments."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-500">Contrat actif</p>
                      <p className="text-xl font-bold text-slate-900">
                        {activeContract ? "Oui" : "Non"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Demande en cours</p>
                      <p className="text-xl font-bold text-slate-900">
                        {pendingLikeContract ? "Oui" : "Non"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              {data.offres.map((offre) => (
                <Card key={offre.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <ShieldPlus className="h-5 w-5 text-emerald-700" />
                      {offre.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-slate-700">
                      {offre.description}
                    </p>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Prime estimative</span>
                        <span className="font-semibold text-slate-900">
                          {offre.prime.toLocaleString("fr-FR")} F
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Couverture</span>
                        <span className="font-semibold text-slate-900">
                          {offre.tauxCouverture}%
                        </span>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      className="w-full rounded-xl"
                      onClick={() => updateField("typeAssurance", offre.id)}
                    >
                      Choisir cette offre
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ShieldPlus className="h-5 w-5 text-emerald-700" />
                    Demande de souscription
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Type d’assurance
                        </label>
                        <select
                          value={form.typeAssurance}
                          onChange={(e) =>
                            updateField(
                              "typeAssurance",
                              e.target
                                .value as SouscriptionForm["typeAssurance"],
                            )
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Sélectionner une offre</option>
                          <option value="cmu">CMU</option>
                          <option value="mutuelle">Mutuelle</option>
                          <option value="privee">Assurance privée</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Organisme / compagnie
                        </label>
                        <Input
                          value={form.organisme}
                          onChange={(e) =>
                            updateField("organisme", e.target.value)
                          }
                          placeholder="Ex: Mutuelle Santé Dakar"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Date de début souhaitée
                        </label>
                        <Input
                          type="date"
                          value={form.dateDebut}
                          onChange={(e) =>
                            updateField("dateDebut", e.target.value)
                          }
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Estimation
                        </label>
                        <div className="flex h-10 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
                          {selectedOffer
                            ? `${selectedOffer.prime.toLocaleString("fr-FR")} F / couverture ${selectedOffer.tauxCouverture}%`
                            : "-"}
                        </div>
                      </div>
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
                            <ShieldPlus className="mr-2 h-4 w-4" />
                            Soumettre ma demande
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
                      <BadgePercent className="h-5 w-5 text-cyan-700" />
                      Simulation rapide
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    {selectedOffer ? (
                      <>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                          Prime :{" "}
                          <strong>
                            {selectedOffer.prime.toLocaleString("fr-FR")} F
                          </strong>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                          Taux de couverture :{" "}
                          <strong>{selectedOffer.tauxCouverture}%</strong>
                        </div>
                      </>
                    ) : (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                        Sélectionnez une offre pour voir une estimation.
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CreditCard className="h-5 w-5 text-weliya-gold-500" />
                      Mes contrats
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.contrats.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Aucun contrat enregistré pour le moment.
                      </p>
                    ) : (
                      data.contrats.map((contrat) => (
                        <div
                          key={contrat.id}
                          className="rounded-xl border border-slate-200 px-3 py-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-slate-900">
                              {contrat.typeAssurance.toUpperCase()}
                            </p>
                            <span
                              className={`rounded-xl px-2 py-1 text-xs font-semibold ${getStatutBadge(
                                contrat.statut,
                              )}`}
                            >
                              {contrat.statut}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Début : {contrat.dateDebut || "-"}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Prime :{" "}
                            {Number(contrat.prime).toLocaleString("fr-FR")} F
                          </p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Clock3 className="h-5 w-5 text-amber-700" />
                      Processus
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      1. Choisissez une offre.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      2. Soumettez votre demande.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      3. Suivez son statut depuis votre espace.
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
