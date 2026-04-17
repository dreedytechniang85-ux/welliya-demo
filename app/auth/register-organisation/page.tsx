"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/shared/logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  HeartPulse,
  Hospital,
  Pill,
  ShieldCheck,
} from "lucide-react";

type OrganisationType =
  | "clinique"
  | "hopital"
  | "pharmacie"
  | "assureur"
  | "entreprise";

const typeOptions: {
  value: OrganisationType;
  label: string;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    value: "clinique",
    label: "Clinique",
    icon: <HeartPulse className="h-5 w-5" />,
    description: "Structure de soins privée ou spécialisée",
  },
  {
    value: "hopital",
    label: "Hôpital",
    icon: <Hospital className="h-5 w-5" />,
    description: "Établissement hospitalier public ou privé",
  },
  {
    value: "pharmacie",
    label: "Pharmacie",
    icon: <Pill className="h-5 w-5" />,
    description: "Officine ou pharmacie partenaire",
  },
  {
    value: "assureur",
    label: "Assureur",
    icon: <ShieldCheck className="h-5 w-5" />,
    description: "Compagnie d’assurance ou mutuelle santé",
  },
  {
    value: "entreprise",
    label: "Entreprise",
    icon: <Factory className="h-5 w-5" />,
    description: "Entreprise affiliant ses employés",
  },
];

export default function RegisterOrganisationPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [organisationNom, setOrganisationNom] = useState("");
  const [typeOrganisation, setTypeOrganisation] =
    useState<OrganisationType>("clinique");
  const [organisationEmail, setOrganisationEmail] = useState("");
  const [organisationTelephone, setOrganisationTelephone] = useState("");
  const [organisationAdresse, setOrganisationAdresse] = useState("");

  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [password, setPassword] = useState("");

  // Champs spécifiques dynamiques
  const [servicesMedicaux, setServicesMedicaux] = useState("");
  const [responsableMedical, setResponsableMedical] = useState("");
  const [numeroAutorisation, setNumeroAutorisation] = useState("");
  const [typeAssurance, setTypeAssurance] = useState("");
  const [numeroAgrement, setNumeroAgrement] = useState("");
  const [secteurActivite, setSecteurActivite] = useState("");
  const [nombreEmployes, setNombreEmployes] = useState("");

  const selectedType = useMemo(
    () => typeOptions.find((item) => item.value === typeOrganisation),
    [typeOrganisation],
  );

  const validateForm = () => {
    if (!organisationNom || !prenom || !nom || !email || !password) {
      return "Veuillez remplir les champs obligatoires.";
    }

    if (
      (typeOrganisation === "clinique" || typeOrganisation === "hopital") &&
      !responsableMedical
    ) {
      return "Veuillez renseigner le responsable médical.";
    }

    if (typeOrganisation === "pharmacie" && !numeroAutorisation) {
      return "Veuillez renseigner le numéro d’autorisation ou de registre.";
    }

    if (typeOrganisation === "assureur" && !numeroAgrement) {
      return "Veuillez renseigner le numéro d’agrément.";
    }

    if (typeOrganisation === "entreprise" && !secteurActivite) {
      return "Veuillez renseigner le secteur d’activité.";
    }

    return "";
  };

  const handleRegister = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register-organisation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          organisationNom,
          typeOrganisation,
          organisationEmail,
          organisationTelephone,
          organisationAdresse,
          prenom,
          nom,
          email,
          telephone,
          password,

          // Champs supplémentaires envoyés pour usage futur / backend enrichi
          metadata: {
            servicesMedicaux,
            responsableMedical,
            numeroAutorisation,
            typeAssurance,
            numeroAgrement,
            secteurActivite,
            nombreEmployes,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Erreur lors de la création");
        return;
      }

      setSuccessMessage(
        data.message ||
          "Votre demande a été enregistrée. Elle sera examinée avant activation.",
      );

      router.push(data.redirectTo || "/auth/pending");
    } catch (error) {
      console.error("Erreur création organisation :", error);
      setErrorMessage("Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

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
                Création d’organisation WELIYA
              </div>

              <div className="space-y-5">
                <h1 className="text-5xl font-black leading-tight tracking-tight text-white">
                  Enregistrez votre structure sur la plateforme
                </h1>

                <p className="max-w-xl text-lg leading-8 text-slate-300">
                  Créez la demande d’inscription de votre clinique, hôpital,
                  pharmacie, assureur ou entreprise. Un compte administrateur
                  principal sera associé à votre structure après validation.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
                    <ClipboardCheck className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Demande structurée
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Un formulaire adapté au type d’organisation pour mieux
                    qualifier votre dossier.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Validation avant activation
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Votre accès sera activé après vérification par
                    l’administration.
                  </p>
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

              <CardHeader className="space-y-4 px-6 pb-4 pt-8 sm:px-8">
                <div className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Demande d’inscription organisation
                </div>

                <div className="space-y-2">
                  <CardTitle className="text-3xl font-black tracking-tight text-slate-900">
                    Créer votre organisation
                  </CardTitle>
                  <CardDescription className="text-base leading-7 text-slate-600">
                    Renseignez les informations de votre structure et du compte
                    administrateur principal.
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="space-y-6 px-6 pb-8 sm:px-8">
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

                {successMessage && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700" />
                      <p className="text-sm leading-6 text-emerald-800">
                        {successMessage}
                      </p>
                    </div>
                  </div>
                )}

                {/* TYPE ORGANISATION */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700">
                    Type d’organisation
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {typeOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setTypeOrganisation(option.value)}
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          typeOrganisation === option.value
                            ? "border-emerald-300 bg-emerald-50"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="mb-2 flex items-center gap-2 text-slate-900">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                            {option.icon}
                          </span>
                          <span className="font-semibold">{option.label}</span>
                        </div>
                        <p className="text-sm leading-6 text-slate-500">
                          {option.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedType && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start gap-3">
                      <Building2 className="mt-0.5 h-5 w-5 text-slate-700" />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Type sélectionné : {selectedType.label}
                        </p>
                        <p className="text-sm leading-6 text-slate-600">
                          {selectedType.description}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ORGANISATION */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-800">
                    Informations sur l’organisation
                  </p>

                  <Input
                    placeholder="Nom de l’organisation"
                    value={organisationNom}
                    onChange={(e) => setOrganisationNom(e.target.value)}
                    className="h-12 rounded-xl bg-white"
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      placeholder="Email organisation"
                      value={organisationEmail}
                      onChange={(e) => setOrganisationEmail(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                    <Input
                      placeholder="Téléphone organisation"
                      value={organisationTelephone}
                      onChange={(e) => setOrganisationTelephone(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>

                  <Input
                    placeholder="Adresse"
                    value={organisationAdresse}
                    onChange={(e) => setOrganisationAdresse(e.target.value)}
                    className="h-12 rounded-xl bg-white"
                  />

                  {/* CHAMPS DYNAMIQUES */}
                  {(typeOrganisation === "clinique" ||
                    typeOrganisation === "hopital") && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Responsable médical *"
                        value={responsableMedical}
                        onChange={(e) => setResponsableMedical(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Services / spécialités"
                        value={servicesMedicaux}
                        onChange={(e) => setServicesMedicaux(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>
                  )}

                  {typeOrganisation === "pharmacie" && (
                    <Input
                      placeholder="Numéro d’autorisation ou registre *"
                      value={numeroAutorisation}
                      onChange={(e) => setNumeroAutorisation(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  )}

                  {typeOrganisation === "assureur" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Type d’assurance"
                        value={typeAssurance}
                        onChange={(e) => setTypeAssurance(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Numéro d’agrément *"
                        value={numeroAgrement}
                        onChange={(e) => setNumeroAgrement(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>
                  )}

                  {typeOrganisation === "entreprise" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Secteur d’activité *"
                        value={secteurActivite}
                        onChange={(e) => setSecteurActivite(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Nombre estimé d’employés"
                        value={nombreEmployes}
                        onChange={(e) => setNombreEmployes(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>
                  )}
                </div>

                {/* ADMIN */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-800">
                    Compte administrateur principal
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      placeholder="Prénom"
                      value={prenom}
                      onChange={(e) => setPrenom(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                    <Input
                      placeholder="Nom"
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      placeholder="Téléphone"
                      value={telephone}
                      onChange={(e) => setTelephone(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                    <Input
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>

                  <Input
                    type="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 rounded-xl bg-white"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleRegister();
                      }
                    }}
                  />
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm leading-6 text-amber-800">
                    Votre structure et votre compte administrateur seront créés
                    en attente. L’accès sera activé après validation par
                    l’administration WELIYA.
                  </p>
                </div>

                <Button
                  className="h-12 w-full rounded-xl"
                  onClick={handleRegister}
                  disabled={loading}
                >
                  {loading ? "Soumission..." : "Soumettre la demande"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>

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
