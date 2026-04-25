"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Loader2,
  ClipboardList,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Pill,
  CreditCard,
  ChevronRight,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Ordonnance = {
  id: string;
  consultationId: string;
  medecinId: string;
  medecinNom: string;
  assureId: string;
  patientNom: string;
  pharmacienId: string;
  assureurId: string;
  date: string;
  dateDispensation: string;
  medicaments: any[];
  statut: "emise" | "en_cours" | "dispensee" | "expiree";
  statutPaiement: "facture" | "paye" | "en_attente";
  montantTotal: number;
  consultationMotif: string;
  consultationDiagnostic: string;
};

type OrdonnancesResponse = {
  ordonnances: Ordonnance[];
};

export default function PatientLibreOrdonnancesPage() {
  const [data, setData] = useState<OrdonnancesResponse>({ ordonnances: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/ordonnances", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger les ordonnances.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement ordonnances :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  const stats = useMemo(() => {
    const total = data.ordonnances.length;
    const actives = data.ordonnances.filter(
      (o) => o.statut === "emise" || o.statut === "en_cours",
    ).length;
    const dispensees = data.ordonnances.filter(
      (o) => o.statut === "dispensee",
    ).length;
    const enAttentePaiement = data.ordonnances.filter(
      (o) => o.statutPaiement === "en_attente",
    ).length;

    return { total, actives, dispensees, enAttentePaiement };
  }, [data.ordonnances]);

  const getStatusBadge = (statut: Ordonnance["statut"]) => {
    switch (statut) {
      case "dispensee":
        return "bg-emerald-100 text-emerald-700";
      case "en_cours":
        return "bg-amber-100 text-amber-700";
      case "expiree":
        return "bg-slate-200 text-slate-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  const getStatusLabel = (statut: Ordonnance["statut"]) => {
    switch (statut) {
      case "dispensee":
        return "Dispensée";
      case "en_cours":
        return "En cours";
      case "expiree":
        return "Expirée";
      default:
        return "Émise";
    }
  };

  const getPaiementLabel = (statutPaiement: Ordonnance["statutPaiement"]) => {
    switch (statutPaiement) {
      case "paye":
        return "Payé";
      case "facture":
        return "Facturé";
      default:
        return "En attente";
    }
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mes ordonnances
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Consultez vos ordonnances récentes, leur statut et les médicaments
              prescrits.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/consultations">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Mes consultations
              </Button>
            </Link>

            <Link href="/patient-libre/dmp">
              <Button className="rounded-xl">
                <FileText className="mr-2 h-4 w-4" />
                Ouvrir mon DMP
              </Button>
            </Link>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <div className="flex items-center gap-3 text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Chargement des ordonnances...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-blue-50 p-3 text-blue-700">
                    <ClipboardList className="h-5 w-5" />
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
                    <p className="text-sm text-slate-500">Actives</p>
                    <p className="text-xl font-bold text-slate-900">
                      {stats.actives}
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
                    <p className="text-sm text-slate-500">Dispensées</p>
                    <p className="text-xl font-bold text-slate-900">
                      {stats.dispensees}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="rounded-2xl bg-red-50 p-3 text-red-700">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">
                      Paiement en attente
                    </p>
                    <p className="text-xl font-bold text-slate-900">
                      {stats.enAttentePaiement}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-5 w-5 text-slate-700" />
                    Historique des ordonnances
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {data.ordonnances.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                      Aucune ordonnance disponible pour le moment.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {data.ordonnances.map((ordonnance) => (
                        <div
                          key={ordonnance.id}
                          className="rounded-2xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {ordonnance.medecinNom}
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {ordonnance.date
                                  ? new Date(ordonnance.date).toLocaleString()
                                  : "-"}
                              </p>

                              {ordonnance.consultationMotif ? (
                                <p className="mt-3 text-sm text-slate-700">
                                  <span className="font-medium">Motif :</span>{" "}
                                  {ordonnance.consultationMotif}
                                </p>
                              ) : null}

                              {ordonnance.consultationDiagnostic ? (
                                <p className="mt-1 text-sm text-slate-700">
                                  <span className="font-medium">
                                    Diagnostic :
                                  </span>{" "}
                                  {ordonnance.consultationDiagnostic}
                                </p>
                              ) : null}
                            </div>

                            <div className="flex flex-col items-start gap-2 md:items-end">
                              <span
                                className={`rounded-xl px-3 py-1 text-xs font-semibold ${getStatusBadge(
                                  ordonnance.statut,
                                )}`}
                              >
                                {getStatusLabel(ordonnance.statut)}
                              </span>

                              <span className="text-xs text-slate-500">
                                Paiement :{" "}
                                {getPaiementLabel(ordonnance.statutPaiement)}
                              </span>

                              <span className="text-sm font-semibold text-slate-900">
                                {ordonnance.montantTotal
                                  ? `${ordonnance.montantTotal.toLocaleString("fr-FR")} F`
                                  : "-"}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4">
                            <p className="mb-2 text-sm font-medium text-slate-900">
                              Médicaments prescrits
                            </p>

                            {ordonnance.medicaments.length === 0 ? (
                              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-muted-foreground">
                                Aucun détail médicament disponible.
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {ordonnance.medicaments.map(
                                  (medicament, index) => (
                                    <div
                                      key={index}
                                      className="flex items-start gap-3 rounded-xl border border-slate-200 px-3 py-3"
                                    >
                                      <div className="mt-0.5 rounded-full bg-amber-50 p-2 text-amber-700">
                                        <Pill className="h-4 w-4" />
                                      </div>

                                      <div className="text-sm text-slate-700">
                                        {typeof medicament === "string" ? (
                                          <p>{medicament}</p>
                                        ) : (
                                          <>
                                            <p className="font-medium text-slate-900">
                                              {medicament.nom ?? "Médicament"}
                                            </p>
                                            {medicament.dosage ? (
                                              <p>
                                                Dosage : {medicament.dosage}
                                              </p>
                                            ) : null}
                                            {medicament.posologie ? (
                                              <p>
                                                Posologie :{" "}
                                                {medicament.posologie}
                                              </p>
                                            ) : null}
                                            {medicament.duree ? (
                                              <p>Durée : {medicament.duree}</p>
                                            ) : null}
                                            {medicament.quantite ? (
                                              <p>
                                                Quantité : {medicament.quantite}
                                              </p>
                                            ) : null}
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  ),
                                )}
                              </div>
                            )}
                          </div>

                          {ordonnance.dateDispensation ? (
                            <div className="mt-4 rounded-xl bg-emerald-50 px-3 py-3 text-sm text-emerald-700">
                              Dispensation enregistrée le{" "}
                              {new Date(
                                ordonnance.dateDispensation,
                              ).toLocaleString()}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                      Comprendre les statuts
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Émise</strong> : ordonnance créée par le médecin.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>En cours</strong> : traitement en pharmacie ou en
                      attente de finalisation.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Dispensée</strong> : médicaments remis au patient.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Expirée</strong> : ordonnance non utilisable.
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CreditCard className="h-5 w-5 text-weliya-gold-500" />
                      Paiement
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Les ordonnances peuvent être liées à un paiement en
                      attente, facturé ou payé.
                    </div>

                    <Link href="/patient-libre/paiements">
                      <Button variant="outline" className="w-full rounded-xl">
                        Voir mes paiements
                      </Button>
                    </Link>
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
