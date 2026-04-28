"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Phone,
  Stethoscope,
  User,
  XCircle,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { databases } from "@/lib/appwrite";
import { COLLECTIONS } from "@/lib/constants/collections";
import { DB_ID } from "@/lib/constants/db";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDate(value?: string) {
  if (!value) return "-";

  return new Date(value).toLocaleString("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  });
}

function badgeClass(statut?: string) {
  if (statut === "confirme") return "bg-green-100 text-green-700";
  if (statut === "refuse") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
}

function badgeLabel(statut?: string) {
  if (statut === "confirme") return "Confirmé";
  if (statut === "refuse") return "Refusé";
  return "En attente";
}

function statusIcon(statut?: string) {
  if (statut === "confirme") {
    return <CheckCircle2 className="h-7 w-7 text-green-600" />;
  }

  if (statut === "refuse") {
    return <XCircle className="h-7 w-7 text-red-600" />;
  }

  return <Clock className="h-7 w-7 text-yellow-600" />;
}

export default function PatientLibreDetailRendezVousPage({
  params,
}: {
  params: { id: string };
}) {
  const { user } = useAuth();

  const [rdv, setRdv] = useState<any>(null);
  const [medecin, setMedecin] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!user) return;

      try {
        setLoading(true);
        setErrorMessage("");

        const rdvDoc = await databases.getDocument(
          DB_ID,
          COLLECTIONS.CONSULTATIONS,
          params.id,
        );

        if (
          rdvDoc.source !== "annuaire" ||
          rdvDoc.patientTelephone !== user.telephone
        ) {
          setErrorMessage("Vous n’êtes pas autorisé à voir ce rendez-vous.");
          return;
        }

        setRdv(rdvDoc);

        if (rdvDoc.medecinId) {
          try {
            const medecinDoc = await databases.getDocument(
              DB_ID,
              COLLECTIONS.USERS,
              rdvDoc.medecinId,
            );

            setMedecin(medecinDoc);
          } catch {
            setMedecin(null);
          }
        }
      } catch (error: any) {
        console.error("Erreur détail rendez-vous :", error);
        setErrorMessage(
          error?.message || "Erreur lors du chargement du rendez-vous.",
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [params.id, user]);

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <Link href="/patient-libre/mes-rendez-vous">
            <Button variant="outline" className="rounded-xl">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Chargement...</p>
        ) : errorMessage || !rdv ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage || "Rendez-vous introuvable."}
          </div>
        ) : (
          <>
            <Card className="rounded-3xl">
              <CardContent className="p-6">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      {statusIcon(rdv.statut)}
                    </div>

                    <div>
                      <h1 className="text-2xl font-bold text-slate-900">
                        Détail du rendez-vous
                      </h1>

                      <p className="mt-1 text-sm text-slate-500">
                        {formatDate(rdv.date)}
                      </p>

                      <span
                        className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(
                          rdv.statut,
                        )}`}
                      >
                        {badgeLabel(rdv.statut)}
                      </span>
                    </div>
                  </div>

                  <Link href="/annuaire/medecins">
                    <Button className="rounded-xl">Prendre un autre RDV</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-5 lg:grid-cols-3">
              <Card className="rounded-3xl lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-portal-patient-libre" />
                    Informations du rendez-vous
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 text-sm">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border bg-slate-50 p-4">
                      <p className="text-slate-500">Type</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {rdv.type === "teleconsultation"
                          ? "Téléconsultation"
                          : "Consultation présentielle"}
                      </p>
                    </div>

                    <div className="rounded-2xl border bg-slate-50 p-4">
                      <p className="text-slate-500">Montant</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {Number(rdv.montant || 0).toLocaleString("fr-FR")} FCFA
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border bg-white p-4">
                    <p className="mb-2 flex items-center gap-2 font-semibold text-slate-800">
                      <FileText className="h-4 w-4 text-slate-500" />
                      Motif
                    </p>
                    <p className="leading-7 text-slate-600">
                      {rdv.motif || "Motif non renseigné"}
                    </p>
                  </div>

                  <div className="rounded-2xl border bg-white p-4">
                    <p className="mb-2 flex items-center gap-2 font-semibold text-slate-800">
                      <User className="h-4 w-4 text-slate-500" />
                      Patient
                    </p>
                    <p className="text-slate-600">
                      {rdv.patientNom || user?.prenom || "Patient"}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-slate-500">
                      <Phone className="h-4 w-4" />
                      {rdv.patientTelephone || user?.telephone || "-"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-emerald-700" />
                    Médecin
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 text-sm">
                  <div>
                    <p className="text-lg font-bold text-slate-900">
                      Dr {medecin?.prenom || ""} {medecin?.nom || ""}
                    </p>
                    <p className="text-slate-500">
                      {medecin?.specialite || "Spécialité non renseignée"}
                    </p>
                  </div>

                  <div className="rounded-2xl border bg-slate-50 p-4">
                    <p className="text-slate-500">Établissement</p>
                    <p className="mt-1 font-medium">
                      {medecin?.etablissement || "Non renseigné"}
                    </p>
                  </div>

                  <div className="rounded-2xl border bg-slate-50 p-4">
                    <p className="text-slate-500">Téléphone</p>
                    <p className="mt-1 font-medium">
                      {medecin?.telephone || "Non renseigné"}
                    </p>
                  </div>

                  {rdv.statut === "confirme" && (
                    <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-green-700">
                      Votre rendez-vous est confirmé. Présentez-vous à l’heure
                      indiquée.
                    </div>
                  )}

                  {rdv.statut === "refuse" && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
                      Cette demande a été refusée. Vous pouvez choisir un autre
                      créneau.
                    </div>
                  )}

                  {rdv.statut === "demande_rdv" && (
                    <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-yellow-700">
                      Votre demande est en attente de confirmation par le
                      médecin.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
