"use client";

import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";

export default function PendingPage() {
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
                Demande d’inscription enregistrée
              </div>

              <div className="space-y-5">
                <h1 className="text-5xl font-black leading-tight tracking-tight text-white">
                  Votre demande est en cours de validation
                </h1>

                <p className="max-w-xl text-lg leading-8 text-slate-300">
                  WELIYA vérifie les informations soumises avant d’autoriser
                  l’accès à la plateforme. Cette étape permet de sécuriser les
                  inscriptions et de garantir la fiabilité des acteurs présents
                  dans l’écosystème santé.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
                    <FileCheck2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Vérification du dossier
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Les informations et documents transmis sont examinés avant
                    activation du compte.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Accès sécurisé
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Seuls les comptes validés par l’administration peuvent
                    accéder à la plateforme.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION DROITE */}
        <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <div className="w-full max-w-xl">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Logo size="md" />
              <Link href="/">
                <Button variant="outline">Retour au site</Button>
              </Link>
            </div>

            <Card className="overflow-hidden rounded-[28px] border-0 shadow-2xl">
              <div className="h-2 bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />

              <CardContent className="space-y-6 px-6 py-8 sm:px-8">
                <div className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Validation requise
                </div>

                <div className="space-y-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <Clock3 className="h-8 w-8" />
                  </div>

                  <h1 className="text-3xl font-black tracking-tight text-slate-900">
                    Compte en attente de validation
                  </h1>

                  <p className="text-base leading-7 text-slate-600">
                    Votre demande a bien été enregistrée. Un administrateur doit
                    maintenant vérifier votre dossier avant l’activation de
                    votre compte.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="mb-3 text-sm font-semibold text-slate-800">
                    Ce que vous pouvez faire maintenant :
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
                      <p className="text-sm leading-6 text-slate-600">
                        Conserver les informations utilisées lors de
                        l’inscription.
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
                      <p className="text-sm leading-6 text-slate-600">
                        Attendre la validation de votre compte par
                        l’administration.
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
                      <p className="text-sm leading-6 text-slate-600">
                        Revenir plus tard vous connecter avec le portail
                        correspondant à votre rôle.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-sm leading-6 text-emerald-800">
                    Dès que votre compte sera validé, vous pourrez vous
                    connecter normalement à la plateforme WELIYA.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Link href="/auth/login">
                    <Button className="h-12 w-full rounded-xl">
                      Aller à la connexion
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>

                  <Link href="/">
                    <Button
                      variant="outline"
                      className="h-12 w-full rounded-xl"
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
