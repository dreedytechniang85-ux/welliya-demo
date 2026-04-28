"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserRole } from "@/types";
import { PORTALS } from "@/lib/config";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  HeartPulse,
  Lock,
  Pill,
  Shield,
  Smartphone,
  Stethoscope,
  UserCircle,
} from "lucide-react";

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  assure: <Shield className="h-6 w-6" />,
  medecin: <Stethoscope className="h-6 w-6" />,
  assureur: <Building2 className="h-6 w-6" />,
  pharmacien: <Pill className="h-6 w-6" />,
  entreprise: <Briefcase className="h-6 w-6" />,
  patient_libre: <UserCircle className="h-6 w-6" />,
  admin_organisation: <UserCircle className="h-6 w-6" />,
  super_admin: <UserCircle className="h-6 w-6" />,
};

const ROLE_STYLES: Record<
  UserRole,
  {
    card: string;
    icon: string;
    badge: string;
  }
> = {
  assure: {
    card: "border-cyan-200 bg-cyan-50/70 hover:bg-cyan-50 text-cyan-700",
    icon: "bg-cyan-500 text-white",
    badge: "bg-cyan-100 text-cyan-700",
  },
  medecin: {
    card: "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-700",
    icon: "bg-emerald-500 text-white",
    badge: "bg-emerald-100 text-emerald-700",
  },
  assureur: {
    card: "border-violet-200 bg-violet-50/70 hover:bg-violet-50 text-violet-700",
    icon: "bg-violet-500 text-white",
    badge: "bg-violet-100 text-violet-700",
  },
  pharmacien: {
    card: "border-amber-200 bg-amber-50/70 hover:bg-amber-50 text-amber-700",
    icon: "bg-amber-500 text-white",
    badge: "bg-amber-100 text-amber-700",
  },
  entreprise: {
    card: "border-sky-200 bg-sky-50/70 hover:bg-sky-50 text-sky-700",
    icon: "bg-sky-500 text-white",
    badge: "bg-sky-100 text-sky-700",
  },
  patient_libre: {
    card: "border-rose-200 bg-rose-50/70 hover:bg-rose-50 text-rose-700",
    icon: "bg-rose-500 text-white",
    badge: "bg-rose-100 text-rose-700",
  },
  admin_organisation: {
    card: "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700",
    icon: "bg-slate-700 text-white",
    badge: "bg-slate-100 text-slate-700",
  },
  super_admin: {
    card: "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700",
    icon: "bg-slate-900 text-white",
    badge: "bg-slate-100 text-slate-700",
  },
};

const ROLE_DESCRIPTIONS: Partial<Record<UserRole, string>> = {
  assure:
    "Consultez votre couverture, vos remboursements et vos informations de santé.",
  medecin:
    "Accédez au dossier autorisé du patient, consultez et prescrivez en toute fluidité.",
  assureur:
    "Pilotez les contrats, les prises en charge et les remboursements depuis un seul espace.",
  pharmacien:
    "Recevez les ordonnances, validez la dispensation et suivez vos opérations.",
  entreprise:
    "Supervisez vos employés affiliés et centralisez la gestion santé côté organisation.",
  patient_libre:
    "Profitez d’un espace personnel pour vos consultations, ordonnances et suivi santé.",
  admin_organisation:
    "Administrez les accès, les profils et la configuration de votre structure.",
  super_admin:
    "Gérez l’ensemble de la plateforme, les organisations et les paramètres globaux.",
};

function getRedirectPath(user: any) {
  if (
    user.role === "medecin" &&
    user.typeCompte === "libre" &&
    user.modeExercice === "independant"
  ) {
    return "/medecin-libre";
  }

  const redirectMap: Record<UserRole, string> = {
    assure: "/assure",
    medecin: "/medecin",
    assureur: "/assureur",
    pharmacien: "/pharmacien",
    entreprise: "/entreprise",
    patient_libre: "/patient-libre",
    admin_organisation: "/admin-organisation",
    super_admin: "/admin",
  };

  return redirectMap[user.role as UserRole] || "/auth/login";
}

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [step, setStep] = useState<"role" | "credentials">("role");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const { login, logout, isLoading } = useAuth();
  const router = useRouter();

  const visibleRoles = useMemo(() => Object.keys(PORTALS) as UserRole[], []);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage("");
    setStep("credentials");
  };

  const handleBackToRoles = () => {
    setSelectedRole(null);
    setEmail("");
    setPassword("");
    setErrorMessage("");
    setStep("role");
  };

  const handleLogin = async () => {
    if (!selectedRole) return;

    setErrorMessage("");

    const result = await login(email, password);

    if (!result.success) {
      setErrorMessage(result.error);
      return;
    }

    const user = result.user;

    if (user.role !== selectedRole) {
      setErrorMessage("❌ Ce compte ne correspond pas à ce portail");
      await logout();
      return;
    }

    const isValidated =
      user.statutValidation === "valide" ||
      (user.actif === true && !user.statutValidation);

    if (!user.actif || !isValidated) {
      setErrorMessage("Votre compte est en attente de validation.");
      await logout();
      router.push("/auth/pending");
      return;
    }

    router.push(getRedirectPath(user));
  };

  const currentRoleStyle = selectedRole
    ? ROLE_STYLES[selectedRole]
    : ROLE_STYLES.assure;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        {/* PARTIE GAUCHE */}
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
                Accès sécurisé à la plateforme WELIYA
              </div>

              <div className="space-y-5">
                <h1 className="text-5xl font-black leading-tight tracking-tight text-white">
                  Connectez chaque acteur de santé dans un seul espace digital
                </h1>

                <p className="max-w-xl text-lg leading-8 text-slate-300">
                  WELIYA centralise les parcours entre assurés, médecins,
                  pharmaciens, assureurs et entreprises avec une expérience
                  fluide, sécurisée et adaptée au contexte sénégalais.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
                    <HeartPulse className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Parcours patient unifié
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Consultation, ordonnance, dispensation et remboursement dans
                    une seule logique métier.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white">
                    <Lock className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Données sécurisées
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Accès maîtrisés, confidentialité renforcée et traçabilité
                    complète des actions sensibles.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white">
                    <Smartphone className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Paiement digital
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Intégration des usages mobiles pour fluidifier le parcours
                    de souscription et de paiement.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500 text-white">
                    <Activity className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Pilotage métier
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Un socle solide pour suivre l’activité, les bénéficiaires,
                    les prescriptions et les remboursements.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-2xl font-black text-emerald-300">6+</p>
                  <p className="mt-1 text-sm text-slate-300">espaces métiers</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-2xl font-black text-emerald-300">DMP</p>
                  <p className="mt-1 text-sm text-slate-300">accès sécurisé</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-2xl font-black text-emerald-300">24/7</p>
                  <p className="mt-1 text-sm text-slate-300">
                    accès plateforme
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute left-10 top-28 rounded-2xl bg-white px-4 py-3 shadow-2xl">
            <p className="font-semibold text-slate-800">Couverture active</p>
            <p className="text-sm text-slate-500">Assuré vérifié</p>
          </div>

          <div className="pointer-events-none absolute bottom-24 right-10 rounded-2xl bg-white px-4 py-3 shadow-2xl">
            <p className="font-semibold text-slate-800">Ordonnance numérique</p>
            <p className="text-sm text-slate-500">Transmission sécurisée</p>
          </div>
        </section>

        {/* PARTIE DROITE */}
        <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <div className="w-full max-w-xl">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Logo size="md" />
              <Link href="/">
                <Button variant="outline">Retour au site</Button>
              </Link>
            </div>

            {step === "role" ? (
              <Card className="overflow-hidden rounded-[28px] border-0 shadow-2xl">
                <div className="h-2 bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
                <CardHeader className="space-y-4 px-6 pb-4 pt-8 sm:px-8">
                  <div className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Connexion par portail
                  </div>

                  <div className="space-y-2">
                    <CardTitle className="text-3xl font-black tracking-tight text-slate-900">
                      Choisissez votre espace
                    </CardTitle>
                    <CardDescription className="text-base leading-7 text-slate-600">
                      Sélectionnez le portail correspondant à votre profil pour
                      accéder à la plateforme WELIYA.
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6 px-6 pb-8 sm:px-8">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {visibleRoles.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleSelect(role)}
                        className={`group rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${ROLE_STYLES[role].card}`}
                      >
                        <div
                          className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${ROLE_STYLES[role].icon}`}
                        >
                          {ROLE_ICONS[role]}
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-bold leading-5">
                            {PORTALS[role].label.replace("Espace ", "")}
                          </p>
                          <p className="text-xs leading-5 opacity-80">
                            Accéder au portail
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm leading-6 text-amber-800">
                      <strong>Conseil :</strong> choisissez d’abord votre rôle,
                      puis connectez-vous avec le compte correspondant à ce
                      portail.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Link href="/" className="flex-1">
                      <Button variant="outline" className="w-full rounded-xl">
                        Découvrir WELIYA
                      </Button>
                    </Link>
                    <Link href="/auth/register-organisation" className="flex-1">
                      <Button className="w-full rounded-xl">
                        Créer un compte
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="overflow-hidden rounded-[28px] border-0 shadow-2xl">
                <div className="h-2 bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
                <CardHeader className="space-y-5 px-6 pb-4 pt-8 sm:px-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={handleBackToRoles}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Changer de profil
                      </button>

                      <div className="space-y-2">
                        <CardTitle className="text-3xl font-black tracking-tight text-slate-900">
                          Connexion à votre espace
                        </CardTitle>
                        <CardDescription className="text-base leading-7 text-slate-600">
                          Saisissez vos identifiants pour accéder à votre
                          portail.
                        </CardDescription>
                      </div>
                    </div>

                    {selectedRole && (
                      <div
                        className={`hidden h-16 w-16 items-center justify-center rounded-2xl sm:flex ${currentRoleStyle.icon}`}
                      >
                        {ROLE_ICONS[selectedRole]}
                      </div>
                    )}
                  </div>

                  {selectedRole && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${currentRoleStyle.badge}`}
                        >
                          {PORTALS[selectedRole].label}
                        </span>
                        <span className="text-sm text-slate-500">
                          {ROLE_DESCRIPTIONS[selectedRole]}
                        </span>
                      </div>
                    </div>
                  )}
                </CardHeader>

                <CardContent className="space-y-5 px-6 pb-8 sm:px-8">
                  {errorMessage && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 text-red-600" />
                        <p className="text-sm leading-6 text-red-700">
                          {errorMessage}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Téléphone ou email
                    </label>
                    <Input
                      type="text"
                      placeholder="Votre email ou numéro"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 rounded-xl border-slate-200 bg-slate-50"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">
                      Mot de passe
                    </label>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 rounded-xl border-slate-200 bg-slate-50"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleLogin();
                        }
                      }}
                    />
                  </div>

                  <Button
                    className="h-12 w-full rounded-xl"
                    onClick={handleLogin}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Connexion...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Se connecter
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    )}
                  </Button>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Link href="/auth/register-selector">
                      <Button
                        variant="outline"
                        className="h-11 w-full rounded-xl"
                      >
                        Créer un compte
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

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700" />
                      <p className="text-sm leading-6 text-emerald-800">
                        Votre accès est associé à un portail précis. Utilisez le
                        bon profil pour éviter les erreurs de connexion.
                      </p>
                    </div>
                  </div>

                  {process.env.NODE_ENV === "development" && (
                    <button
                      type="button"
                      onClick={() => router.push("/admin")}
                      className="w-full text-center text-xs text-slate-400 transition hover:text-slate-600"
                    >
                      Aller à Admin
                    </button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
