import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Briefcase,
  CheckCircle2,
  CreditCard,
  FileText,
  Globe2,
  HeartPulse,
  Lock,
  Pill,
  Shield,
  Smartphone,
  Stethoscope,
  UserCircle,
  Users,
  Activity,
  ChevronRight,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const roles = [
  {
    title: "Portail Assuré",
    icon: Shield,
    description:
      "Souscription en ligne, paiement mobile, suivi des remboursements, carnet de santé et accès simplifié aux services médicaux.",
    benefits: [
      "Souscription digitale",
      "Paiement Mobile Money",
      "Suivi des remboursements",
      "Carnet de santé",
    ],
  },
  {
    title: "Portail Médecin",
    icon: Stethoscope,
    description:
      "Consultation en présentiel ou à distance, accès au dossier médical autorisé, ordonnance numérique et meilleure continuité des soins.",
    benefits: [
      "Téléconsultation",
      "Ordonnance numérique",
      "Accès DMP autorisé",
      "Facturation facilitée",
    ],
  },
  {
    title: "Portail Pharmacien",
    icon: Pill,
    description:
      "Réception des ordonnances, validation, dispensation, traçabilité et gestion de stock pour fluidifier le parcours patient.",
    benefits: [
      "Ordonnances en ligne",
      "Dispensation sécurisée",
      "Gestion de stock",
      "Traçabilité",
    ],
  },
  {
    title: "Portail Assureur",
    icon: Building2,
    description:
      "Gestion des contrats, contrôle des prises en charge, suivi des remboursements, reporting et pilotage des dépenses de santé.",
    benefits: [
      "Gestion contrats",
      "Suivi remboursements",
      "Contrôle des dépenses",
      "Reporting",
    ],
  },
  {
    title: "Portail Entreprise",
    icon: Briefcase,
    description:
      "Suivi des employés affiliés, visibilité sur les couvertures santé et centralisation des informations utiles aux RH.",
    benefits: [
      "Gestion des employés",
      "Affiliations centralisées",
      "Suivi RH santé",
      "Visibilité globale",
    ],
  },
  {
    title: "Portail Patient libre",
    icon: UserCircle,
    description:
      "Un espace individuel pour les patients non rattachés à une organisation, avec historique, ordonnances et suivi médical.",
    benefits: [
      "Compte individuel",
      "Historique personnel",
      "Ordonnances",
      "Suivi médical",
    ],
  },
];

const steps = [
  {
    icon: Users,
    title: "Affiliation et identification",
    text: "L’assuré ou le bénéficiaire est enregistré dans la plateforme avec un accès clair à son espace et à ses droits.",
  },
  {
    icon: Stethoscope,
    title: "Consultation et prescription",
    text: "Le médecin consulte le patient, accède aux informations autorisées et émet une ordonnance numérique.",
  },
  {
    icon: Pill,
    title: "Dispensation en pharmacie",
    text: "La pharmacie reçoit la prescription, valide la disponibilité et enregistre la dispensation de façon traçable.",
  },
  {
    icon: CreditCard,
    title: "Remboursement et pilotage",
    text: "L’assureur suit les actes, les dépenses et les remboursements à travers des tableaux de bord et des historiques fiables.",
  },
];

const advantages = [
  {
    icon: Smartphone,
    title: "Parcours digitalisé",
    text: "Réduction du papier, gain de temps, meilleure circulation de l’information entre les acteurs.",
  },
  {
    icon: Lock,
    title: "Sécurité des données",
    text: "Gestion des accès, confidentialité du dossier médical et traçabilité des opérations sensibles.",
  },
  {
    icon: Activity,
    title: "Meilleure coordination",
    text: "Médecins, pharmacies, assureurs, entreprises et assurés travaillent dans un seul écosystème connecté.",
  },
  {
    icon: Globe2,
    title: "Pensé pour le Sénégal",
    text: "Une plateforme adaptée au contexte local, avec logique d’assurance santé, mobilité et paiement digital.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <Logo size="md" />

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#hero"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Accueil
            </a>
            <a
              href="#solution"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Solution
            </a>
            <a
              href="#roles"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Rôles
            </a>
            <a
              href="#contact"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="outline" className="hidden md:inline-flex">
                Se connecter
              </Button>
            </Link>

            <Link href="/auth/register/patient">
              <Button className="rounded-xl px-6">
                Créer mon compte patient
              </Button>
            </Link>

            <Link href="/auth/register/medecin">
              <Button
                variant="outline"
                className="hidden rounded-xl px-6 md:inline-flex"
              >
                Créer un compte médecin
              </Button>
            </Link>

            <a href="#contact" className="hidden md:block">
              <Button className="rounded-xl px-6">Demander une démo</Button>
            </a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section
        id="hero"
        className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_35%),linear-gradient(135deg,#042433_0%,#062b36_45%,#0c3740_100%)]"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-2 lg:items-center">
          <div className="space-y-8">
            <Link href="/annuaire/medecins">
              <Button variant="outline" className="rounded-xl px-6">
                Trouver un médecin
              </Button>
            </Link>
            <div className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
              <span className="mr-2 h-2 w-2 rounded-full bg-emerald-400" />
              Plateforme SaaS santé — Sénégal
            </div>

            <div className="space-y-5">
              <h1 className="text-4xl font-black leading-tight tracking-tight text-white md:text-6xl">
                L’assurance santé digitale pour l’Afrique
              </h1>

              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                WELIYA connecte les assurés, les assureurs, les médecins, les
                pharmaciens et les entreprises dans une seule plateforme.
                Souscription en ligne, dossier médical sécurisé, ordonnance
                numérique, dispensation et suivi des remboursements.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <a href="#contact">
                <Button className="h-12 rounded-xl px-8 text-base">
                  Demander une démo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>

              <a href="#roles">
                <Button
                  variant="outline"
                  className="h-12 rounded-xl border-white/20 bg-white/5 px-8 text-base text-white hover:bg-white/10"
                >
                  Découvrir la solution
                </Button>
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 md:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-black text-emerald-300">6</p>
                <p className="mt-1 text-sm text-slate-300">portails métiers</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-black text-emerald-300">1</p>
                <p className="mt-1 text-sm text-slate-300">
                  écosystème connecté
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-black text-emerald-300">DMP</p>
                <p className="mt-1 text-sm text-slate-300">sécurisé</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-black text-emerald-300">24/7</p>
                <p className="mt-1 text-sm text-slate-300">accès digital</p>
              </div>
            </div>
          </div>

          {/* BLOC VISUEL */}
          <div className="relative">
            <div className="rounded-[32px] border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur">
              <div className="rounded-[28px] border border-emerald-400/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(16,185,129,0.03))] p-6">
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 text-white">
                    <HeartPulse className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white">
                      Parcours patient connecté
                    </p>
                    <p className="text-sm text-slate-300">
                      Consultation, ordonnance, pharmacie, remboursement
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl bg-emerald-500/10 p-5">
                    <p className="text-3xl font-black text-emerald-300">
                      Actif
                    </p>
                    <p className="mt-2 text-sm text-slate-300">
                      Statut de couverture
                    </p>
                  </div>
                  <div className="rounded-2xl bg-cyan-500/10 p-5">
                    <p className="text-3xl font-black text-cyan-300">3</p>
                    <p className="mt-2 text-sm text-slate-300">
                      Consultations ce mois
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                    <span className="text-slate-200">Ordonnance validée</span>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                    <span className="text-slate-200">Paiement mobile reçu</span>
                    <Smartphone className="h-5 w-5 text-emerald-400" />
                  </div>

                  <div className="rounded-2xl bg-white/5 px-4 py-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-slate-200">
                        Remboursement en cours
                      </span>
                      <span className="text-sm text-emerald-300">72%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10">
                      <div className="h-2 w-[72%] rounded-full bg-emerald-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -left-4 top-10 rounded-2xl bg-white px-4 py-3 shadow-xl">
              <p className="font-semibold text-slate-800">Couverture active</p>
              <p className="text-sm text-slate-500">Assuré vérifié</p>
            </div>

            <div className="absolute -right-4 bottom-10 rounded-2xl bg-white px-4 py-3 shadow-xl">
              <p className="font-semibold text-slate-800">
                Ordonnance numérique
              </p>
              <p className="text-sm text-slate-500">Transmission sécurisée</p>
            </div>
          </div>
        </div>
      </section>

      {/* AVANTAGES */}
      <section id="solution" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {advantages.map((item, index) => {
            const Icon = item.icon;
            return (
              <Card
                key={index}
                className="rounded-3xl border-slate-200 shadow-sm"
              >
                <CardContent className="p-6">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="leading-7 text-slate-600">{item.text}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ROLES */}
      <section
        id="roles"
        className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-16"
      >
        <div className="mb-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            <span className="h-px w-8 bg-emerald-700" />
            Les différents rôles
          </div>

          <h2 className="text-3xl font-black tracking-tight text-slate-900 md:text-5xl">
            Une plateforme unique pour tous les acteurs du système de santé
          </h2>

          <p className="mt-5 text-lg leading-8 text-slate-600">
            WELIYA permet à chaque acteur de disposer d’un espace dédié,
            connecté aux autres, afin d’améliorer la fluidité des opérations, la
            qualité de service et la traçabilité.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.title}
                className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <CardContent className="p-8">
                  <div className="mb-6 flex items-start gap-5">
                    <div className="flex h-24 w-24 items-center justify-center rounded-[28px] bg-emerald-50 text-emerald-700">
                      <Icon className="h-10 w-10" />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-2xl font-black text-slate-900">
                        {role.title}
                      </h3>
                      <p className="mt-3 text-lg leading-8 text-slate-600">
                        {role.description}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6 flex flex-wrap gap-3">
                    {role.benefits.map((benefit) => (
                      <span
                        key={benefit}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={
                      role.title === "Portail Patient libre"
                        ? "/auth/register/patient"
                        : role.title === "Portail Médecin"
                          ? "/auth/register/medecin"
                          : "/auth/login"
                    }
                  >
                    <Button variant="outline" className="rounded-xl">
                      {role.title === "Portail Patient libre"
                        ? "Créer un compte patient"
                        : role.title === "Portail Médecin"
                          ? "Créer un compte médecin"
                          : "Accéder à la plateforme"}

                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* FONCTIONNEMENT */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <div className="mb-10 max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              <span className="h-px w-8 bg-emerald-700" />
              Comment ça marche
            </div>

            <h2 className="text-3xl font-black tracking-tight text-slate-900 md:text-5xl">
              Un parcours plus simple pour les soins et l’assurance santé
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Card
                  key={index}
                  className="rounded-3xl border-slate-200 shadow-sm"
                >
                  <CardContent className="p-6">
                    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-emerald-700">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="mb-3 text-xl font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="leading-7 text-slate-600">{step.text}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* DMP */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="overflow-hidden rounded-[36px] bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.12),_transparent_30%),linear-gradient(135deg,#062b36_0%,#0b3b41_100%)] p-8 md:p-12">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-[28px] bg-white/10 text-white">
                <Lock className="h-12 w-12" />
              </div>

              <h2 className="text-3xl font-black text-white md:text-5xl">
                Dossier Médical Personnel sécurisé
              </h2>

              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
                Le patient garde le contrôle sur ses données médicales. Les
                accès sont gérés selon les autorisations, ce qui renforce la
                confiance, la confidentialité et la continuité des soins.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {[
                  "Contrôle patient",
                  "Partage sélectif",
                  "Historique complet",
                  "Traçabilité",
                  "Confidentialité",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-emerald-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {[
                { name: "Médecin traitant", status: "Autorisé" },
                { name: "Pharmacie partenaire", status: "Autorisé" },
                { name: "Médecin externe", status: "Restreint" },
                { name: "Résultats laboratoire", status: "Privé" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-5"
                >
                  <span className="text-lg text-white">{item.name}</span>
                  <span
                    className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                      item.status === "Autorisé"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : item.status === "Restreint"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-500/20 text-slate-200"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <div className="mb-10 max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              <span className="h-px w-8 bg-emerald-700" />
              Impact pour le Sénégal
            </div>

            <h2 className="text-3xl font-black tracking-tight text-slate-900 md:text-5xl">
              Une base solide pour la digitalisation du système hospitalier
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              "Réduction des délais entre consultation, prescription, dispensation et remboursement.",
              "Amélioration de la visibilité sur les prises en charge et les parcours patients.",
              "Centralisation progressive des informations de santé utiles au suivi des soins.",
              "Renforcement de la confiance entre patients, professionnels de santé et organismes assureurs.",
              "Meilleure traçabilité des actes, prescriptions et remboursements.",
              "Capacité à structurer un écosystème numérique de santé moderne au Sénégal.",
            ].map((text, index) => (
              <div
                key={index}
                className="flex gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-6"
              >
                <div className="mt-1 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-lg leading-8 text-slate-700">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="grid overflow-hidden rounded-[36px] border border-slate-200 bg-white shadow-sm lg:grid-cols-2">
          <div className="bg-slate-50 p-8 md:p-12">
            <div className="mb-4 inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              <span className="h-px w-8 bg-emerald-700" />
              Contact
            </div>

            <h2 className="text-3xl font-black text-slate-900 md:text-5xl">
              Intéressé par WELIYA ?
            </h2>

            <p className="mt-5 text-lg leading-8 text-slate-600">
              Que vous soyez assureur, structure de santé, entreprise, pharmacie
              ou investisseur, WELIYA peut vous aider à moderniser les parcours
              de santé et l’assurance.
            </p>

            <div className="mt-8 space-y-6">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <Globe2 className="h-6 w-6 text-emerald-700" />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-900">
                    Dakar, Sénégal
                  </p>
                  <p className="text-slate-500">
                    Déploiement local et régional
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <FileText className="h-6 w-6 text-emerald-700" />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-900">
                    Démo produit
                  </p>
                  <p className="text-slate-500">
                    Présentation des rôles, cas d’usage et bénéfices métier
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-12">
            <div className="space-y-5">
              <h3 className="text-3xl font-black text-slate-900">
                Demander une démo
              </h3>

              <div className="grid gap-4">
                <input
                  type="text"
                  placeholder="Nom complet"
                  className="h-14 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-500"
                />
                <input
                  type="email"
                  placeholder="Email professionnel"
                  className="h-14 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-500"
                />
                <select className="h-14 rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-500">
                  <option>Vous êtes</option>
                  <option>Assureur</option>
                  <option>Médecin</option>
                  <option>Pharmacien</option>
                  <option>Entreprise</option>
                  <option>Structure de santé</option>
                  <option>Investisseur</option>
                </select>
                <textarea
                  rows={5}
                  placeholder="Décrivez votre intérêt pour WELIYA"
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4 outline-none transition focus:border-emerald-500"
                />

                <Button className="h-12 rounded-xl">
                  Envoyer la demande
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>

                <Link href="/auth/login">
                  <Button variant="outline" className="h-12 w-full rounded-xl">
                    Aller à la plateforme
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between md:px-6">
          <p>© 2026 WELIYA — Plateforme digitale d’assurance santé</p>
          <div className="flex items-center gap-5">
            <a href="#solution" className="hover:text-slate-900">
              Solution
            </a>
            <a href="#roles" className="hover:text-slate-900">
              Rôles
            </a>
            <a href="#contact" className="hover:text-slate-900">
              Contact
            </a>
            <Link href="/auth/login" className="hover:text-slate-900">
              Connexion
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
