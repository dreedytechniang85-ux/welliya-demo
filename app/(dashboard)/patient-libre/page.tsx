"use client";

import React from "react";
import Link from "next/link";
import {
  Stethoscope,
  Video,
  Heart,
  CreditCard,
  ShieldPlus,
  Clock,
  Wallet,
  AlertCircle,
  ChevronRight,
  FileText,
  CalendarDays,
  Bell,
  Activity,
  UserRound,
  PlusCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";

const quickActions = [
  {
    label: "Mon DMP",
    href: "/patient-libre/dmp",
    icon: Heart,
    color: "bg-red-50 text-red-700",
  },
  {
    label: "Documents médicaux",
    href: "/patient-libre/documents",
    icon: FileText,
    color: "bg-slate-50 text-slate-700",
  },
  {
    label: "Consultations",
    href: "/patient-libre/consultations",
    icon: Stethoscope,
    color: "bg-blue-50 text-blue-700",
  },
  {
    label: "Téléconsultations",
    href: "/patient-libre/teleconsultations",
    icon: Video,
    color: "bg-cyan-50 text-cyan-700",
  },
  {
    label: "Ordonnances",
    href: "/patient-libre/ordonnances",
    icon: FileText,
    color: "bg-amber-50 text-amber-700",
  },
  {
    label: "Paiements & portefeuille",
    href: "/patient-libre/paiements",
    icon: Wallet,
    color: "bg-green-50 text-green-700",
  },
  {
    label: "Historique global",
    href: "/patient-libre/historique",
    icon: Activity,
    color: "bg-purple-50 text-purple-700",
  },
];

const recentActivities = [
  {
    title: "Consultation — Dr. Fall (Médecine générale)",
    date: "12 mars 2025",
    amount: "10 000 F",
    status: "Payé",
  },
  {
    title: "Téléconsultation — Dr. Ndiaye",
    date: "28 février 2025",
    amount: "7 500 F",
    status: "Payé",
  },
  {
    title: "Ordonnance émise — Dermatologie",
    date: "15 janvier 2025",
    amount: "-",
    status: "Disponible",
  },
];

export default function PatientLibreDashboard() {
  const { user } = useAuth();

  // version simple pour démarrer ; plus tard on branchera de vraies données API
  const profileCompletion = 60;
  const hasInsurance = false;
  const walletBalance = "25 000 F";
  const yearlyConsultations = 3;
  const quarterlyExpenses = "45 000 F";
  const nextAppointment = "Aucune";

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Bonjour, {user?.prenom} 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              Bienvenue dans votre espace santé personnel WELIYA.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/dmp">
              <Button className="rounded-xl">
                <Heart className="mr-2 h-4 w-4" />
                Ouvrir mon DMP
              </Button>
            </Link>

            <Link href="/patient-libre/consultations">
              <Button variant="outline" className="rounded-xl">
                <CalendarDays className="mr-2 h-4 w-4" />
                Prendre rendez-vous
              </Button>
            </Link>
          </div>
        </div>

        {/* Bannières métier */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-portal-patient-libre/30 bg-gradient-to-r from-red-50 to-orange-50">
            <CardContent className="p-5">
              <div className="flex h-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-portal-patient-libre/10 p-2.5">
                    <ShieldPlus className="h-6 w-6 text-portal-patient-libre" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {hasInsurance
                        ? "Votre couverture santé est active"
                        : "Vous n’avez pas encore d’assurance santé"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {hasInsurance
                        ? "Suivez votre couverture et vos remboursements depuis votre espace."
                        : "Souscrivez à une CMU, mutuelle ou assurance privée et réduisez vos dépenses santé."}
                    </p>
                  </div>
                </div>

                <Link href="/patient-libre/assurance">
                  <Button
                    variant="patient_libre"
                    size="sm"
                    className="whitespace-nowrap"
                  >
                    <ShieldPlus className="mr-2 h-4 w-4" />
                    {hasInsurance ? "Voir ma couverture" : "Voir les offres"}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-gradient-to-r from-emerald-50 to-cyan-50">
            <CardContent className="p-5">
              <div className="flex h-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-emerald-100 p-2.5">
                    <UserRound className="h-6 w-6 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Complétion du dossier patient : {profileCompletion}%
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ajoutez vos allergies, traitements en cours et contact
                      d’urgence pour sécuriser vos soins.
                    </p>
                  </div>
                </div>

                <Link href="/patient-libre/dmp">
                  <Button
                    size="sm"
                    variant="outline"
                    className="whitespace-nowrap"
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Compléter mon dossier
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Solde portefeuille"
            value={walletBalance}
            subtitle="Recharger via Mobile Money"
            icon={<Wallet className="h-5 w-5 text-portal-patient-libre" />}
          />
          <StatCard
            title="Consultations"
            value={yearlyConsultations}
            subtitle="Cette année"
            icon={<Stethoscope className="h-5 w-5 text-blue-500" />}
          />
          <StatCard
            title="Dépenses santé"
            value={quarterlyExpenses}
            subtitle="Ce trimestre"
            icon={<CreditCard className="h-5 w-5 text-weliya-gold-500" />}
          />
          <StatCard
            title="Prochain rendez-vous"
            value={nextAppointment}
            subtitle="Planifiez votre prochaine visite"
            icon={<Clock className="h-5 w-5 text-green-600" />}
          />
        </div>

        {/* Actions rapides + état dossier */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Actions rapides</CardTitle>
              <Link
                href="/patient-libre/dmp"
                className="text-sm font-medium text-portal-patient-libre hover:underline"
              >
                Voir tout
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {quickActions.map((action) => (
                  <Link
                    key={action.label}
                    href={action.href}
                    className={`flex flex-col items-center gap-2 rounded-xl p-4 transition-opacity hover:opacity-80 ${action.color}`}
                  >
                    <action.icon className="h-6 w-6" />
                    <span className="text-center text-xs font-medium">
                      {action.label}
                    </span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-emerald-700" />
                État du dossier
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Profil personnel", value: "Complet" },
                { label: "Contact d’urgence", value: "À vérifier" },
                { label: "Allergies", value: "Non renseigné" },
                { label: "Traitements en cours", value: "Non renseigné" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-3"
                >
                  <span className="text-sm text-slate-700">{item.label}</span>
                  <span className="text-xs font-semibold text-slate-500">
                    {item.value}
                  </span>
                </div>
              ))}

              <Link href="/patient-libre/dmp">
                <Button variant="outline" className="w-full rounded-xl">
                  Mettre à jour mon dossier
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Bloc rendez-vous / ordonnances / paiements */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-blue-600" />
                Mes consultations
              </CardTitle>
              <Link href="/patient-libre/consultations">
                <Button variant="ghost" size="sm">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-900">
                  Aucun rendez-vous confirmé
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Réservez une consultation en présentiel ou à distance.
                </p>
              </div>

              <Link href="/patient-libre/consultations">
                <Button className="w-full rounded-xl">
                  Prendre rendez-vous
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-700" />
                Mes ordonnances
              </CardTitle>
              <Link href="/patient-libre/ordonnances">
                <Button variant="ghost" size="sm">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-900">
                  1 ordonnance récente
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Consultez le statut de vos prescriptions et leur dispensation.
                </p>
              </div>

              <Link href="/patient-libre/ordonnances">
                <Button variant="outline" className="w-full rounded-xl">
                  Voir mes ordonnances
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Wallet className="h-5 w-5 text-green-700" />
                Portefeuille
              </CardTitle>
              <Link href="/patient-libre/paiements">
                <Button variant="ghost" size="sm">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-900">
                  Solde disponible : {walletBalance}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Rechargez votre solde pour payer consultations et services.
                </p>
              </div>

              <Link href="/patient-libre/paiements">
                <Button variant="outline" className="w-full rounded-xl">
                  Gerer Mes paiements
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Dépenses + alertes */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-weliya-gold-500" />
                Tarifs sans assurance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  soin: "Consultation générale",
                  prix: "10 000 F",
                  assure: "2 000 F",
                },
                {
                  soin: "Téléconsultation",
                  prix: "7 500 F",
                  assure: "1 500 F",
                },
                {
                  soin: "Consultation spécialiste",
                  prix: "20 000 F",
                  assure: "4 000 F",
                },
                {
                  soin: "Analyses de base",
                  prix: "15 000 F",
                  assure: "3 000 F",
                },
              ].map((tarif, i) => (
                <div key={i} className="border-b py-2 last:border-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{tarif.soin}</span>
                    <span className="text-sm font-bold text-portal-patient-libre">
                      {tarif.prix}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-green-600">
                    Avec assurance : {tarif.assure}
                  </p>
                </div>
              ))}

              <Link href="/patient-libre/assurance">
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full border-portal-patient-libre/30 text-portal-patient-libre"
                >
                  Comparer les assurances →
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Bell className="h-5 w-5 text-slate-700" />
                Alertes et rappels
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                "Complétez vos allergies dans le dossier médical.",
                "Ajoutez votre contact d’urgence pour sécuriser vos consultations.",
                "Souscrire à une assurance peut réduire vos dépenses futures.",
              ].map((alert, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <p className="text-sm text-slate-700">{alert}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Historique récent */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Historique récent</CardTitle>
            <Link
              href="/patient-libre/historique"
              className="text-sm font-medium text-portal-patient-libre hover:underline"
            >
              Voir tout
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between border-b py-3 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.date}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-medium">{item.amount}</p>
                    <span className="text-xs text-green-600">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
