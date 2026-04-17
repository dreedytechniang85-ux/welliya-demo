"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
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
import { UserRole } from "@/types";
import { PORTALS } from "@/lib/config";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  HeartPulse,
  CreditCard,
  Pill,
  Shield,
  Stethoscope,
  UserCircle,
} from "lucide-react";

const ALLOWED_ROLES: UserRole[] = [
  "assure",
  "medecin",
  "assureur",
  "pharmacien",
  "entreprise",
  "patient_libre",
];

const ROLE_DETAILS: Partial<
  Record<
    UserRole,
    {
      icon: React.ReactNode;
      title: string;
      description: string;
    }
  >
> = {
  assure: {
    icon: <Shield className="h-5 w-5" />,
    title: "Inscription Assuré",
    description:
      "Créez votre demande d’accès pour suivre votre couverture, vos remboursements et votre parcours santé.",
  },
  medecin: {
    icon: <Stethoscope className="h-5 w-5" />,
    title: "Inscription Médecin",
    description:
      "Soumettez votre demande d’accès pour consulter, prescrire et suivre les patients selon vos autorisations.",
  },
  pharmacien: {
    icon: <Pill className="h-5 w-5" />,
    title: "Inscription Pharmacien",
    description:
      "Accédez à la dispensation, aux ordonnances et aux opérations liées à la pharmacie.",
  },
  assureur: {
    icon: <Shield className="h-5 w-5" />,
    title: "Inscription Assureur",
    description:
      "Demandez un accès à l’espace de pilotage des contrats, prises en charge et remboursements.",
  },
  entreprise: {
    icon: <HeartPulse className="h-5 w-5" />,
    title: "Inscription Entreprise",
    description:
      "Créez votre demande d’accès pour gérer les employés affiliés et le suivi santé en entreprise.",
  },
  patient_libre: {
    icon: <UserCircle className="h-5 w-5" />,
    title: "Inscription Patient libre",
    description:
      "Ouvrez votre espace personnel pour vos consultations, prescriptions et suivi médical.",
  },
};

export default function RegisterPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const roleParam = searchParams.get("role") as UserRole | null;
  const role = ALLOWED_ROLES.includes(roleParam as UserRole)
    ? (roleParam as UserRole)
    : null;

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  // Champs spécifiques
  const [dateNaissance, setDateNaissance] = useState("");
  const [adresse, setAdresse] = useState("");
  const [numeroCNI, setNumeroCNI] = useState("");

  const [specialite, setSpecialite] = useState("");
  const [numeroOrdre, setNumeroOrdre] = useState("");
  const [etablissement, setEtablissement] = useState("");

  const [societe, setSociete] = useState("");
  const [numeroAgrement, setNumeroAgrement] = useState("");
  const [typeAssurance, setTypeAssurance] = useState("");

  const [pharmacie, setPharmacie] = useState("");
  const [numeroPharmacie, setNumeroPharmacie] = useState("");
  const [adressePharmacie, setAdressePharmacie] = useState("");

  const [raisonSociale, setRaisonSociale] = useState("");
  const [ninea, setNinea] = useState("");
  const [secteurActivite, setSecteurActivite] = useState("");
  const [nombreEmployes, setNombreEmployes] = useState("");
  const [responsableRH, setResponsableRH] = useState("");
  const [telephoneRH, setTelephoneRH] = useState("");
  const [adresseSiege, setAdresseSiege] = useState("");

  const roleInfo = useMemo(() => {
    if (!role) return null;
    return ROLE_DETAILS[role] ?? null;
  }, [role]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  };

  const validateForm = () => {
    if (!role) return "Profil invalide.";
    if (!prenom || !nom || !email || !password) {
      return "Veuillez remplir les champs obligatoires.";
    }

    if (role === "assure" || role === "patient_libre") {
      if (!dateNaissance || !adresse || !numeroCNI) {
        return "Veuillez compléter les informations personnelles obligatoires.";
      }
    }

    if (role === "medecin") {
      if (!specialite || !numeroOrdre || !etablissement) {
        return "Veuillez compléter les informations professionnelles du médecin.";
      }
    }

    if (role === "assureur") {
      if (!societe || !numeroAgrement || !typeAssurance) {
        return "Veuillez compléter les informations de l’assureur.";
      }
    }

    if (role === "pharmacien") {
      if (!pharmacie || !numeroPharmacie || !adressePharmacie) {
        return "Veuillez compléter les informations de la pharmacie.";
      }
    }

    if (role === "entreprise") {
      if (!raisonSociale || !ninea || !secteurActivite) {
        return "Veuillez compléter les informations de l’entreprise.";
      }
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
      const formData = new FormData();

      formData.append("role", role as string);
      formData.append("prenom", prenom);
      formData.append("nom", nom);
      formData.append("telephone", telephone);
      formData.append("email", email);
      formData.append("password", password);

      // payload métier complémentaire
      formData.append(
        "metadata",
        JSON.stringify({
          dateNaissance,
          adresse,
          numeroCNI,
          specialite,
          numeroOrdre,
          etablissement,
          societe,
          numeroAgrement,
          typeAssurance,
          pharmacie,
          numeroPharmacie,
          adressePharmacie,
          raisonSociale,
          ninea,
          secteurActivite,
          nombreEmployes,
          responsableRH,
          telephoneRH,
          adresseSiege,
        }),
      );

      files.forEach((file) => {
        formData.append("documents", file);
      });

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Erreur lors de l’inscription");
        return;
      }

      setSuccessMessage(
        data.message ||
          "Votre demande a été enregistrée. Elle sera examinée avant activation.",
      );

      router.push(data.redirectTo || "/auth/pending");
    } catch (error) {
      console.error("Erreur inscription :", error);
      setErrorMessage("Erreur lors de l’inscription");
    } finally {
      setLoading(false);
    }
  };

  if (!role) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <Card className="w-full max-w-lg rounded-3xl shadow-xl border-0">
          <CardContent className="p-8 space-y-5">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle className="h-6 w-6" />
              <h1 className="text-xl font-bold">Profil non reconnu</h1>
            </div>
            <p className="text-slate-600 leading-7">
              Le rôle demandé est invalide ou absent. Revenez à la page de
              connexion pour choisir un portail valide.
            </p>
            <Link href="/auth/login">
              <Button className="w-full rounded-xl">
                Aller à la connexion
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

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
                Demande d’inscription WELIYA
              </div>

              <div className="space-y-5">
                <h1 className="text-5xl font-black leading-tight tracking-tight text-white">
                  Créez votre demande d’accès à la plateforme
                </h1>

                <p className="max-w-xl text-lg leading-8 text-slate-300">
                  Chaque profil dispose d’un parcours adapté. Les informations
                  transmises seront examinées avant l’activation définitive du
                  compte.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
                    <CreditCard className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Formulaire adapté au rôle
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    Les champs affichés changent selon le profil sélectionné.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Validation avant accès
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    L’accès à la plateforme est activé après vérification du
                    dossier.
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
                <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {roleInfo?.icon}
                  <span>{roleInfo?.title || PORTALS[role].label}</span>
                </div>

                <div className="space-y-2">
                  <CardTitle className="text-3xl font-black tracking-tight text-slate-900">
                    Créer votre compte
                  </CardTitle>
                  <CardDescription className="text-base leading-7 text-slate-600">
                    {roleInfo?.description ||
                      "Complétez le formulaire d’inscription."}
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

                {/* INFOS COMMUNES */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-800">
                    Informations générales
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
                  />
                </div>

                {/* CHAMPS SPECIFIQUES */}
                {(role === "assure" || role === "patient_libre") && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm font-semibold text-slate-800">
                      Informations personnelles
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        type="date"
                        placeholder="Date de naissance"
                        value={dateNaissance}
                        onChange={(e) => setDateNaissance(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Numéro CNI"
                        value={numeroCNI}
                        onChange={(e) => setNumeroCNI(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>

                    <Input
                      placeholder="Adresse"
                      value={adresse}
                      onChange={(e) => setAdresse(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>
                )}

                {role === "medecin" && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm font-semibold text-slate-800">
                      Informations professionnelles
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Spécialité"
                        value={specialite}
                        onChange={(e) => setSpecialite(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Numéro d’ordre"
                        value={numeroOrdre}
                        onChange={(e) => setNumeroOrdre(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>

                    <Input
                      placeholder="Établissement"
                      value={etablissement}
                      onChange={(e) => setEtablissement(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>
                )}

                {role === "assureur" && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm font-semibold text-slate-800">
                      Informations assureur
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Société"
                        value={societe}
                        onChange={(e) => setSociete(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Numéro d’agrément"
                        value={numeroAgrement}
                        onChange={(e) => setNumeroAgrement(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>

                    <Input
                      placeholder="Type d’assurance"
                      value={typeAssurance}
                      onChange={(e) => setTypeAssurance(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>
                )}

                {role === "pharmacien" && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm font-semibold text-slate-800">
                      Informations pharmacie
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Nom de la pharmacie"
                        value={pharmacie}
                        onChange={(e) => setPharmacie(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Numéro pharmacie"
                        value={numeroPharmacie}
                        onChange={(e) => setNumeroPharmacie(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>

                    <Input
                      placeholder="Adresse pharmacie"
                      value={adressePharmacie}
                      onChange={(e) => setAdressePharmacie(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>
                )}

                {role === "entreprise" && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm font-semibold text-slate-800">
                      Informations entreprise
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Raison sociale"
                        value={raisonSociale}
                        onChange={(e) => setRaisonSociale(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="NINEA"
                        value={ninea}
                        onChange={(e) => setNinea(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Secteur d’activité"
                        value={secteurActivite}
                        onChange={(e) => setSecteurActivite(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Nombre d’employés"
                        value={nombreEmployes}
                        onChange={(e) => setNombreEmployes(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Responsable RH"
                        value={responsableRH}
                        onChange={(e) => setResponsableRH(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                      <Input
                        placeholder="Téléphone RH"
                        value={telephoneRH}
                        onChange={(e) => setTelephoneRH(e.target.value)}
                        className="h-12 rounded-xl bg-white"
                      />
                    </div>

                    <Input
                      placeholder="Adresse du siège"
                      value={adresseSiege}
                      onChange={(e) => setAdresseSiege(e.target.value)}
                      className="h-12 rounded-xl bg-white"
                    />
                  </div>
                )}

                {/* DOCUMENTS */}
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-slate-700" />
                    <p className="text-sm font-semibold text-slate-800">
                      Documents justificatifs
                    </p>
                  </div>

                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                  />

                  {files.length > 0 && (
                    <div className="space-y-2">
                      {files.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
                        >
                          📄 {file.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm leading-6 text-amber-800">
                    Votre demande sera enregistrée puis examinée avant
                    l’activation du compte. Vous pourrez vous connecter après
                    validation par l’administration.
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
