"use client";

import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  Briefcase,
  Building2,
  HeartPulse,
  Hospital,
  Pill,
  Shield,
  Stethoscope,
  UserCircle,
  Users,
  CheckCircle2,
} from "lucide-react";

const individualRoles = [
  {
    label: "Patient libre",
    href: "/auth/register?role=patient_libre",
    icon: <UserCircle className="h-5 w-5" />,
    description:
      "Créer un espace personnel pour consultations, ordonnances et suivi médical.",
  },
  {
    label: "Médecin",
    href: "/auth/register?role=medecin",
    icon: <Stethoscope className="h-5 w-5" />,
    description:
      "Demander un accès individuel à l’espace de consultation et prescription.",
  },
  {
    label: "Pharmacien",
    href: "/auth/register?role=pharmacien",
    icon: <Pill className="h-5 w-5" />,
    description:
      "Créer un compte personnel lié aux activités de dispensation et de suivi pharmacie.",
  },
  {
    label: "Assureur",
    href: "/auth/register?role=assureur",
    icon: <Shield className="h-5 w-5" />,
    description:
      "Demander un accès individuel pour la gestion assurance santé.",
  },
  {
    label: "Assuré",
    href: "/auth/register?role=assure",
    icon: <HeartPulse className="h-5 w-5" />,
    description:
      "Soumettre une demande de compte pour accéder à la couverture et aux remboursements.",
  },
];

const organisationTypes = [
  {
    label: "Clinique",
    icon: <HeartPulse className="h-5 w-5" />,
  },
  {
    label: "Hôpital",
    icon: <Hospital className="h-5 w-5" />,
  },
  {
    label: "Pharmacie",
    icon: <Pill className="h-5 w-5" />,
  },
  {
    label: "Assureur",
    icon: <Shield className="h-5 w-5" />,
  },
  {
    label: "Entreprise",
    icon: <Briefcase className="h-5 w-5" />,
  },
];

export default function RegisterSelectorPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        {/* SECTION GAUCHE */}
        <section className="relative hidden overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_35%),linear-gradient(135deg,#042433_0%,#062b36_45%,#0c3740_100%)] px-8 py-8 lg:flex lg:flex-col">
          <div className="relative z-10 flex items-center justify-between">
            <Logo size="md" />
            <Link href="/">
              <Button
                variant="outline"
                className="border-white/15 bg-white/5 text-white hover:bg-white/10"
              >
                Retour au site
              </Button>
            </Link>
          </div>

          <div className="relative z-10 flex flex-1 items-center">
            <div className="mx-auto w-full max-w-2xl space-y-8">
              <div className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
                <span className="mr-2 h-2 w-2 rounded-full bg-emerald-400" />
                Choix du parcours d’inscription
              </div>

              <div className="space-y-5">
                <h1 className="text-5xl font-black leading-tight tracking-tight text-white">
                  Choisissez le type de compte à créer
                </h1>

                <p className="max-w-xl text-lg leading-8 text-slate-300">
                  WELIYA distingue les inscriptions individuelles et les
                  inscriptions organisationnelles pour mieux adapter le
                  parcours, les rôles et la validation des accès.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
                    <Users className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Compte individuel
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Pour les personnes physiques comme les patients libres,
                    médecins, pharmaciens, assurés ou assureurs individuels.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Compte organisation
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Pour les structures comme les hôpitaux, cliniques,
                    pharmacies, entreprises et compagnies d’assurance.
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p className="mb-3 text-lg font-bold text-white">
                  Ce que permet ce modèle
                </p>
                <div className="space-y-3">
                  {[
                    "Séparer clairement les inscriptions personnelles et celles des structures.",
                    "Permettre à une organisation validée de gérer ensuite ses propres collaborateurs.",
                    "Offrir une plateforme accessible à tous les acteurs de l’écosystème santé.",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-300" />
                      <p className="text-sm leading-6 text-slate-300">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION DROITE */}
        <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <div className="w-full max-w-2xl">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Logo size="md" />
              <Link href="/">
                <Button variant="outline">Retour au site</Button>
              </Link>
            </div>

            <Card className="overflow-hidden rounded-[28px] border-0 shadow-2xl">
              <div className="h-2 bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />

              <CardContent className="space-y-8 px-6 py-8 sm:px-8">
                <div className="space-y-3">
                  <div className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Inscription WELIYA
                  </div>

                  <h1 className="text-3xl font-black tracking-tight text-slate-900">
                    Sélectionnez votre parcours
                  </h1>

                  <p className="text-base leading-7 text-slate-600">
                    Choisissez le type d’inscription qui correspond le mieux à
                    votre situation.
                  </p>
                </div>

                {/* COMPTE INDIVIDUEL */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                      <Users className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-900">
                        Créer un compte individuel
                      </p>
                      <p className="text-sm text-slate-600">
                        Pour une personne physique
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3">
                    {individualRoles.map((role) => (
                      <Link key={role.label} href={role.href}>
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40">
                          <div className="mb-2 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                              {role.icon}
                            </div>
                            <p className="font-semibold text-slate-900">
                              {role.label}
                            </p>
                          </div>
                          <p className="text-sm leading-6 text-slate-600">
                            {role.description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* COMPTE ORGANISATION */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-900">
                        Enregistrer une organisation
                      </p>
                      <p className="text-sm text-slate-600">
                        Pour une structure avec compte administrateur principal
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {organisationTypes.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-slate-200 bg-white p-4"
                      >
                        <div className="mb-2 flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                            {item.icon}
                          </div>
                          <p className="font-semibold text-slate-900">
                            {item.label}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Link href="/auth/register-organisation">
                    <Button className="h-12 w-full rounded-xl">
                      Continuer avec une organisation
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Link href="/auth/login">
                    <Button
                      variant="outline"
                      className="h-11 w-full rounded-xl"
                    >
                      J’ai déjà un compte
                    </Button>
                  </Link>

                  <Link href="/">
                    <Button
                      variant="outline"
                      className="h-11 w-full rounded-xl"
                    >
                      Retour au site
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
