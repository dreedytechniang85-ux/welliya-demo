"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Loader2,
  CreditCard,
  Smartphone,
  CheckCircle2,
  Clock3,
  XCircle,
  PlusCircle,
  ChevronRight,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Paiement = {
  id: string;
  ordonnanceId: string;
  assureId: string;
  montant: number;
  devise: "XOF";
  operateur: "orange_money" | "wave" | "free_money";
  telephone: string;
  statut: "en_attente" | "confirme" | "echoue" | "rembourse";
  reference: string;
  dateCreation: string;
  dateConfirmation: string;
};

type PaiementsResponse = {
  solde: number;
  stats: {
    totalTransactions: number;
    totalConfirme: number;
    totalEnAttente: number;
    totalEchoue: number;
  };
  paiements: Paiement[];
};

type RechargeForm = {
  montant: string;
  operateur: "" | "orange_money" | "wave" | "free_money";
  telephone: string;
};

const initialForm: RechargeForm = {
  montant: "",
  operateur: "",
  telephone: "",
};

export default function PatientLibrePaiementsPage() {
  const [data, setData] = useState<PaiementsResponse>({
    solde: 0,
    stats: {
      totalTransactions: 0,
      totalConfirme: 0,
      totalEnAttente: 0,
      totalEchoue: 0,
    },
    paiements: [],
  });

  const [form, setForm] = useState<RechargeForm>(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadPaiements = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/paiements", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger les paiements.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement paiements :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadPaiements();
  }, []);

  const montantPreview = useMemo(() => {
    const montant = Number(form.montant || 0);
    if (!montant) return "-";
    return `${montant.toLocaleString("fr-FR")} F`;
  }, [form.montant]);

  const updateField = <K extends keyof RechargeForm>(
    field: K,
    value: RechargeForm[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
  };

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.montant || Number(form.montant) <= 0) {
      setError("Veuillez saisir un montant valide.");
      return;
    }

    if (!form.operateur) {
      setError("Veuillez sélectionner un opérateur.");
      return;
    }

    if (!form.telephone.trim()) {
      setError("Veuillez saisir un numéro de téléphone.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch("/api/patient/paiements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          montant: Number(form.montant),
          operateur: form.operateur,
          telephone: form.telephone,
        }),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible d'enregistrer la recharge.");
        return;
      }

      const newPaiement = payload.paiement as Paiement;

      setData((prev) => {
        const updatedPaiements = [newPaiement, ...prev.paiements];
        const totalConfirme = updatedPaiements
          .filter((p) => p.statut === "confirme")
          .reduce((sum, p) => sum + Number(p.montant || 0), 0);

        const totalEnAttente = updatedPaiements
          .filter((p) => p.statut === "en_attente")
          .reduce((sum, p) => sum + Number(p.montant || 0), 0);

        const totalEchoue = updatedPaiements
          .filter((p) => p.statut === "echoue")
          .reduce((sum, p) => sum + Number(p.montant || 0), 0);

        return {
          solde: totalConfirme,
          stats: {
            totalTransactions: updatedPaiements.length,
            totalConfirme,
            totalEnAttente,
            totalEchoue,
          },
          paiements: updatedPaiements,
        };
      });

      setSuccess("Recharge enregistrée avec succès.");
      resetForm();
    } catch (err) {
      console.error("Erreur recharge portefeuille :", err);
      setError("Une erreur est survenue pendant l'opération.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getOperateurLabel = (operateur: Paiement["operateur"]) => {
    switch (operateur) {
      case "orange_money":
        return "Orange Money";
      case "wave":
        return "Wave";
      case "free_money":
        return "Free Money";
      default:
        return operateur;
    }
  };

  const getStatusBadge = (statut: Paiement["statut"]) => {
    switch (statut) {
      case "confirme":
        return "bg-emerald-100 text-emerald-700";
      case "en_attente":
        return "bg-amber-100 text-amber-700";
      case "echoue":
        return "bg-red-100 text-red-700";
      case "rembourse":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const getStatusLabel = (statut: Paiement["statut"]) => {
    switch (statut) {
      case "confirme":
        return "Confirmé";
      case "en_attente":
        return "En attente";
      case "echoue":
        return "Échoué";
      case "rembourse":
        return "Remboursé";
      default:
        return statut;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Portefeuille et paiements
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Consultez votre solde, rechargez votre portefeuille et suivez
              toutes vos transactions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/consultations">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Mes consultations
              </Button>
            </Link>

            <Link href="/patient-libre/ordonnances">
              <Button className="rounded-xl">
                <CreditCard className="mr-2 h-4 w-4" />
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
              <span>Chargement des paiements...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-green-50 p-3 text-green-700">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Solde portefeuille</p>
                    <p className="text-xl font-bold text-slate-900">
                      {data.solde.toLocaleString("fr-FR")} F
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
                    <p className="text-sm text-slate-500">Total confirmé</p>
                    <p className="text-xl font-bold text-slate-900">
                      {data.stats.totalConfirme.toLocaleString("fr-FR")} F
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
                      {data.stats.totalEnAttente.toLocaleString("fr-FR")} F
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-red-50 p-3 text-red-700">
                    <XCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Échoué</p>
                    <p className="text-xl font-bold text-slate-900">
                      {data.stats.totalEchoue.toLocaleString("fr-FR")} F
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
                    Recharger mon portefeuille
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRecharge} className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Montant
                        </label>
                        <Input
                          type="number"
                          min="0"
                          value={form.montant}
                          onChange={(e) =>
                            updateField("montant", e.target.value)
                          }
                          placeholder="Ex: 10000"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Montant estimé
                        </label>
                        <div className="flex h-10 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700">
                          {montantPreview}
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Opérateur
                        </label>
                        <select
                          value={form.operateur}
                          onChange={(e) =>
                            updateField(
                              "operateur",
                              e.target.value as RechargeForm["operateur"],
                            )
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Sélectionner un opérateur</option>
                          <option value="orange_money">Orange Money</option>
                          <option value="wave">Wave</option>
                          <option value="free_money">Free Money</option>
                        </select>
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
                          placeholder="77 000 00 00"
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
                            <Smartphone className="mr-2 h-4 w-4" />
                            Enregistrer la recharge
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
                      <Wallet className="h-5 w-5 text-green-700" />
                      Solde disponible
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-slate-900">
                      {data.solde.toLocaleString("fr-FR")} F
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Utilisable pour vos consultations et services.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CreditCard className="h-5 w-5 text-weliya-gold-500" />
                      Bon à savoir
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Les recharges sont enregistrées ici comme transactions de
                      portefeuille.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Plus tard, les paiements de consultations et d’ordonnances
                      seront reliés à ce module.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Historique des paiements
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.paiements.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                    Aucune transaction disponible pour le moment.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.paiements.map((paiement) => (
                      <div
                        key={paiement.id}
                        className="flex flex-col gap-3 rounded-2xl border border-slate-200 px-4 py-4 md:flex-row md:items-center md:justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {getOperateurLabel(paiement.operateur)}
                          </p>
                          <p className="mt-1 text-sm text-slate-700">
                            {paiement.telephone}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span>
                              {paiement.dateCreation
                                ? new Date(
                                    paiement.dateCreation,
                                  ).toLocaleString()
                                : "-"}
                            </span>
                            <span>•</span>
                            <span>Réf : {paiement.reference}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">
                            {Number(paiement.montant).toLocaleString("fr-FR")} F
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-xl px-3 py-1 text-xs font-semibold ${getStatusBadge(
                              paiement.statut,
                            )}`}
                          >
                            {getStatusLabel(paiement.statut)}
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
