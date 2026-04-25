"use client";

import { useEffect, useMemo, useState } from "react";
import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

interface ProfilMedecin {
  $id: string;
  userId?: string;
  specialite?: string;
  numeroOrdre?: string;
  etablissement?: string;
  teleconsultationActive?: boolean;
  tarifConsultation?: number;
  tarifTeleconsultation?: number;
}

interface OrganisationItem {
  $id: string;
  nom?: string;
  typeOrganisation?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  actif?: boolean;
}

export default function MedecinProfilPage() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [profil, setProfil] = useState<ProfilMedecin | null>(null);
  const [organisation, setOrganisation] = useState<OrganisationItem | null>(
    null,
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        // 1. Charger le profil médecin
        const profilRes = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.PROFILS,
          [Query.equal("userId", user.id)],
        );

        const profilData = (profilRes.documents[0] ||
          null) as ProfilMedecin | null;
        setProfil(profilData);

        // 2. Charger l'organisation si présente
        if (user.organisationId) {
          const organisationRes = await databases.getDocument(
            DB_ID,
            COLLECTIONS.ORGANISATIONS,
            user.organisationId,
          );

          setOrganisation(organisationRes as unknown as OrganisationItem);
        } else {
          setOrganisation(null);
        }
      } catch (err) {
        console.error("Erreur chargement profil médecin :", err);
        setError("Impossible de charger le profil du médecin.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      loadData();
    }
  }, [user?.id, user?.organisationId]);

  const validationBadge = useMemo(() => {
    const statut = user?.statutValidation;

    if (statut === "valide") {
      return {
        label: "Compte validé",
        className: "bg-green-100 text-green-700",
        message:
          "Votre compte médecin a été validé par l’administrateur de l’organisation. Vous pouvez utiliser toutes les fonctionnalités du module médecin.",
      };
    }

    if (statut === "rejete") {
      return {
        label: "Compte rejeté",
        className: "bg-red-100 text-red-700",
        message:
          user?.commentaireValidation ||
          "Votre compte a été rejeté. Veuillez contacter l’administrateur de votre organisation.",
      };
    }

    return {
      label: "En attente de validation",
      className: "bg-yellow-100 text-yellow-700",
      message:
        user?.commentaireValidation ||
        "Votre compte médecin est en attente de validation par l’administrateur de l’organisation.",
    };
  }, [user?.statutValidation, user?.commentaireValidation]);

  const activeBadge = useMemo(() => {
    if (user?.actif) {
      return {
        label: "Compte actif",
        className: "bg-green-100 text-green-700",
      };
    }

    return {
      label: "Compte inactif",
      className: "bg-red-100 text-red-700",
    };
  }, [user?.actif]);

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Mon profil médecin</h1>
            <p className="text-muted-foreground">
              Informations personnelles, professionnelles et état du compte
            </p>
          </div>

          <Button variant="outline" disabled>
            Modifier bientôt
          </Button>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement du profil...
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>État du compte</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${validationBadge.className}`}
                  >
                    {validationBadge.label}
                  </span>

                  <span
                    className={`text-xs px-3 py-1 rounded-full ${activeBadge.className}`}
                  >
                    {activeBadge.label}
                  </span>
                </div>

                <div className="rounded-lg border p-4 bg-gray-50 space-y-2">
                  <p className="text-sm">{validationBadge.message}</p>

                  {user?.dateValidation && (
                    <p className="text-sm text-muted-foreground">
                      Date de validation : {user.dateValidation.slice(0, 10)}
                    </p>
                  )}

                  {user?.validatedBy && (
                    <p className="text-sm text-muted-foreground break-all">
                      Validé par : {user.validatedBy}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informations personnelles</CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Nom complet</p>
                    <p className="font-medium">
                      {user?.prenom || "-"} {user?.nom || ""}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">
                      {user?.email || "Non renseigné"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Téléphone</p>
                    <p className="font-medium">
                      {user?.telephone || "Non renseigné"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Rôle</p>
                    <p className="font-medium">Médecin</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Date de création
                    </p>
                    <p className="font-medium">
                      {user?.dateCreation
                        ? user.dateCreation.slice(0, 10)
                        : "Non renseignée"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      ID utilisateur
                    </p>
                    <p className="font-medium break-all">{user?.id || "-"}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Informations professionnelles</CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Spécialité</p>
                    <p className="font-medium">
                      {profil?.specialite || "Non renseignée"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Numéro d’ordre
                    </p>
                    <p className="font-medium">
                      {profil?.numeroOrdre || "Non renseigné"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Établissement
                    </p>
                    <p className="font-medium">
                      {profil?.etablissement || "Non renseigné"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Téléconsultation
                    </p>
                    <p className="font-medium">
                      {profil?.teleconsultationActive
                        ? "Activée"
                        : "Désactivée"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tarif consultation
                    </p>
                    <p className="font-medium">
                      {profil?.tarifConsultation ?? 0} F
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tarif téléconsultation
                    </p>
                    <p className="font-medium">
                      {profil?.tarifTeleconsultation ?? 0} F
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Organisation de rattachement</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                {!organisation ? (
                  <div className="rounded-lg border p-4 bg-gray-50">
                    <p className="text-sm text-muted-foreground">
                      Aucune organisation rattachée.
                    </p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Nom</p>
                      <p className="font-medium">
                        {organisation.nom || "Non renseigné"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <p className="font-medium">
                        {organisation.typeOrganisation || "Non renseigné"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">
                        {organisation.email || "Non renseigné"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Téléphone</p>
                      <p className="font-medium">
                        {organisation.telephone || "Non renseigné"}
                      </p>
                    </div>

                    <div className="md:col-span-2">
                      <p className="text-sm text-muted-foreground">Adresse</p>
                      <p className="font-medium">
                        {organisation.adresse || "Non renseignée"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Statut</p>
                      <p className="font-medium">
                        {organisation.actif
                          ? "Organisation active"
                          : "Organisation inactive"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">
                        ID organisation
                      </p>
                      <p className="font-medium break-all">
                        {organisation.$id}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions recommandées</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                {user?.statutValidation === "valide" ? (
                  <div className="rounded-lg border p-4 bg-green-50">
                    <p className="text-sm text-green-700">
                      Votre compte est validé. Vous pouvez accéder aux patients,
                      aux consultations et aux ordonnances.
                    </p>
                  </div>
                ) : user?.statutValidation === "rejete" ? (
                  <div className="rounded-lg border p-4 bg-red-50">
                    <p className="text-sm text-red-700">
                      Votre compte n’est pas autorisé pour le moment. Veuillez
                      contacter votre administrateur d’organisation.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg border p-4 bg-yellow-50">
                    <p className="text-sm text-yellow-700">
                      Votre compte est encore en attente. En attendant la
                      validation, vérifiez vos informations professionnelles et
                      rapprochez-vous de l’administrateur de votre structure si
                      nécessaire.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
