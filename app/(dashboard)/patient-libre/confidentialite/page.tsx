"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Loader2,
  Lock,
  UserCheck,
  UserX,
  ChevronRight,
  FileText,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Professionnel = {
  id: string;
  prenom: string;
  nom: string;
  role: "medecin" | "pharmacien" | "assureur";
  email: string;
  telephone: string;
};

type AccessItem = {
  id: string;
  patientId: string;
  professionnelId: string;
  professionnelNom: string;
  professionnelRole: "medecin" | "pharmacien" | "assureur";
  niveauAcces: "complet" | "limite" | "ordonnance_seulement";
  statut: "actif" | "revoque" | "expire";
  dateDebut: string;
  dateFin: string;
  accordePar: string;
  dateCreation: string;
};

type ConfidentialiteResponse = {
  professionnels: Professionnel[];
  acces: AccessItem[];
};

type AccessForm = {
  professionnelId: string;
  niveauAcces: "" | "complet" | "limite" | "ordonnance_seulement";
  dateDebut: string;
  dateFin: string;
};

const initialForm: AccessForm = {
  professionnelId: "",
  niveauAcces: "",
  dateDebut: "",
  dateFin: "",
};

export default function PatientLibreConfidentialitePage() {
  const [data, setData] = useState<ConfidentialiteResponse>({
    professionnels: [],
    acces: [],
  });
  const [form, setForm] = useState<AccessForm>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadConfidentialite = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/acces-dmp", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger les autorisations.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement confidentialité :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadConfidentialite();
  }, []);

  const stats = useMemo(() => {
    const total = data.acces.length;
    const actifs = data.acces.filter((a) => a.statut === "actif").length;
    const revoques = data.acces.filter((a) => a.statut === "revoque").length;
    const medecins = data.acces.filter(
      (a) => a.professionnelRole === "medecin",
    ).length;

    return { total, actifs, revoques, medecins };
  }, [data.acces]);

  const updateField = <K extends keyof AccessForm>(
    field: K,
    value: AccessForm[K],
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

    if (!form.professionnelId || !form.niveauAcces || !form.dateDebut) {
      setError("Veuillez remplir les champs obligatoires.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch("/api/patient/acces-dmp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible d'accorder l'accès.");
        return;
      }

      setData((prev) => ({
        ...prev,
        acces: [payload.access, ...prev.acces],
      }));

      setSuccess("Autorisation enregistrée avec succès.");
      resetForm();
    } catch (err) {
      console.error("Erreur création accès DMP :", err);
      setError("Une erreur est survenue pendant l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const revokeAccess = async (accessId: string) => {
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/patient/acces-dmp", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          accessId,
          statut: "revoque",
        }),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible de révoquer l'accès.");
        return;
      }

      setData((prev) => ({
        ...prev,
        acces: prev.acces.map((item) =>
          item.id === accessId ? { ...item, statut: "revoque" } : item,
        ),
      }));

      setSuccess("Accès révoqué avec succès.");
    } catch (err) {
      console.error("Erreur révocation accès DMP :", err);
      setError("Une erreur est survenue pendant la révocation.");
    }
  };

  const getRoleLabel = (
    role: Professionnel["role"] | AccessItem["professionnelRole"],
  ) => {
    switch (role) {
      case "medecin":
        return "Médecin";
      case "pharmacien":
        return "Pharmacien";
      case "assureur":
        return "Assureur";
      default:
        return role;
    }
  };

  const getNiveauLabel = (niveau: AccessItem["niveauAcces"]) => {
    switch (niveau) {
      case "complet":
        return "Accès complet";
      case "ordonnance_seulement":
        return "Ordonnance seulement";
      default:
        return "Accès limité";
    }
  };

  const getStatutBadge = (statut: AccessItem["statut"]) => {
    switch (statut) {
      case "actif":
        return "bg-emerald-100 text-emerald-700";
      case "revoque":
        return "bg-red-100 text-red-700";
      case "expire":
        return "bg-slate-200 text-slate-700";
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
              Confidentialité / Accès DMP
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Contrôlez quels professionnels peuvent consulter votre dossier
              médical.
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
                <FileText className="mr-2 h-4 w-4" />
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
              <span>Chargement des autorisations...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Autorisations</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.total}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Actives</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.actifs}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Révoquées</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.revoques}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Médecins</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.medecins}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <UserCheck className="h-5 w-5 text-emerald-700" />
                    Accorder un accès
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Professionnel
                        </label>
                        <select
                          value={form.professionnelId}
                          onChange={(e) =>
                            updateField("professionnelId", e.target.value)
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Sélectionner</option>
                          {data.professionnels.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.prenom} {p.nom} — {getRoleLabel(p.role)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Niveau d’accès
                        </label>
                        <select
                          value={form.niveauAcces}
                          onChange={(e) =>
                            updateField(
                              "niveauAcces",
                              e.target.value as AccessForm["niveauAcces"],
                            )
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Sélectionner</option>
                          <option value="complet">Accès complet</option>
                          <option value="limite">Accès limité</option>
                          <option value="ordonnance_seulement">
                            Ordonnance seulement
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Début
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
                          Fin (optionnel)
                        </label>
                        <Input
                          type="date"
                          value={form.dateFin}
                          onChange={(e) =>
                            updateField("dateFin", e.target.value)
                          }
                        />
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
                            <ShieldCheck className="mr-2 h-4 w-4" />
                            Accorder l’accès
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
                      <Lock className="h-5 w-5 text-cyan-700" />
                      Niveaux d’accès
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Accès complet</strong> : lecture large du DMP.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Accès limité</strong> : consultation ciblée.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Ordonnance seulement</strong> : accès restreint
                      aux prescriptions.
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <ShieldCheck className="h-5 w-5 text-emerald-700" />
                      Conseils
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Accordez l’accès complet uniquement à des professionnels
                      de confiance.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Révoquez les accès devenus inutiles après prise en charge.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Accès accordés</CardTitle>
              </CardHeader>
              <CardContent>
                {data.acces.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                    Aucun accès accordé pour le moment.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.acces.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-2xl border border-slate-200 px-4 py-4 md:flex-row md:items-center md:justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {item.professionnelNom}
                          </p>
                          <p className="mt-1 text-sm text-slate-700">
                            {getRoleLabel(item.professionnelRole)}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span>{getNiveauLabel(item.niveauAcces)}</span>
                            <span>•</span>
                            <span>Début : {item.dateDebut || "-"}</span>
                            {item.dateFin ? (
                              <>
                                <span>•</span>
                                <span>Fin : {item.dateFin}</span>
                              </>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-xl px-3 py-1 text-xs font-semibold ${getStatutBadge(
                              item.statut,
                            )}`}
                          >
                            {item.statut}
                          </span>

                          {item.statut === "actif" ? (
                            <Button
                              variant="outline"
                              className="rounded-xl"
                              onClick={() => revokeAccess(item.id)}
                            >
                              <UserX className="mr-2 h-4 w-4" />
                              Révoquer
                            </Button>
                          ) : null}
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
