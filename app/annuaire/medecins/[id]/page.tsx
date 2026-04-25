"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  Video,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DetailMedecinAnnuairePage({
  params,
}: {
  params: { id: string };
}) {
  const [medecin, setMedecin] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const res = await fetch(`/api/annuaire/medecins/${params.id}`, {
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

    load();
  }, [params.id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-slate-500">Chargement du profil médecin...</p>
        </div>
      </main>
    );
  }

  if (errorMessage || !medecin) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-5xl space-y-4">
          <Link href="/annuaire/medecins">
            <Button variant="outline" className="rounded-xl">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à l’annuaire
            </Button>
          </Link>

          <div className="rounded-3xl border bg-white p-8 text-center text-red-600">
            {errorMessage || "Médecin introuvable."}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/annuaire/medecins">
            <Button variant="outline" className="rounded-xl">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à l’annuaire
            </Button>
          </Link>

          <Link href="/auth/login">
            <Button className="rounded-xl">Prendre rendez-vous</Button>
          </Link>
        </div>

        <section className="overflow-hidden rounded-[32px] bg-gradient-to-br from-emerald-700 to-slate-900 text-white">
          <div className="p-8 md:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10">
                <Stethoscope className="h-12 w-12" />
              </div>

              <div className="flex-1">
                <div className="mb-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-100">
                    Médecin validé WELIYA
                  </span>

                  {medecin.typeCompte === "libre" && (
                    <span className="rounded-full bg-blue-400/20 px-3 py-1 text-xs font-semibold text-blue-100">
                      Médecin libre
                    </span>
                  )}

                  {medecin.teleconsultationActive && (
                    <span className="rounded-full bg-violet-400/20 px-3 py-1 text-xs font-semibold text-violet-100">
                      Téléconsultation disponible
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-black md:text-5xl">
                  Dr {medecin.prenom} {medecin.nom}
                </h1>

                <p className="mt-3 text-lg text-slate-200">
                  {medecin.specialite || "Médecine générale"}
                </p>

                <p className="mt-1 text-sm text-slate-300">
                  N° Ordre : {medecin.numeroOrdre || "Non renseigné"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Wallet className="h-6 w-6" />
              </div>
              <p className="text-sm text-slate-500">Consultation</p>
              <p className="mt-1 text-2xl font-black">
                {Number(medecin.tarifConsultation || 0).toLocaleString("fr-FR")}{" "}
                FCFA
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                <Video className="h-6 w-6" />
              </div>
              <p className="text-sm text-slate-500">Téléconsultation</p>
              <p className="mt-1 text-2xl font-black">
                {medecin.teleconsultationActive
                  ? `${Number(
                      medecin.tarifTeleconsultation || 0,
                    ).toLocaleString("fr-FR")} FCFA`
                  : "Non disponible"}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="text-sm text-slate-500">Statut</p>
              <p className="mt-1 text-2xl font-black">Validé</p>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Présentation</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="leading-8 text-slate-600">
                {medecin.bio ||
                  "Ce médecin n’a pas encore renseigné de présentation détaillée."}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Informations</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 text-sm">
              <p className="flex gap-3">
                <Building2 className="mt-0.5 h-4 w-4 text-slate-400" />
                <span>
                  {medecin.etablissement || "Établissement non renseigné"}
                </span>
              </p>

              <p className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                <span>
                  {medecin.adresseCabinet || "Adresse non renseignée"}
                </span>
              </p>

              <p className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
                <span>{medecin.telephone || "Téléphone non renseigné"}</span>
              </p>

              <p className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
                <span>{medecin.email || "Email non renseigné"}</span>
              </p>
            </CardContent>
          </Card>
        </section>

        <Card className="rounded-3xl">
          <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Vous souhaitez consulter ce médecin ?
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Connectez-vous à votre espace WELIYA pour prendre rendez-vous ou
                démarrer une téléconsultation.
              </p>
            </div>

            <Link href="/auth/login">
              <Button className="rounded-xl">Se connecter</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
