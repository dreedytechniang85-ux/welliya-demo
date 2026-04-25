"use client";

import { useEffect, useState } from "react";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AdminOrganisationDetailsPage() {
  const { user } = useAuth();

  const [organisation, setOrganisation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedbackError, setFeedbackError] = useState("");

  useEffect(() => {
    const fetchOrganisation = async () => {
      if (!user?.organisationId) {
        setLoading(false);
        setFeedbackError("Aucune organisation liée à votre compte.");
        return;
      }

      try {
        setLoading(true);
        setFeedbackError("");

        const res = await databases.getDocument(
          DB_ID,
          COLLECTIONS.ORGANISATIONS,
          user.organisationId,
        );

        setOrganisation(res);
      } catch (error) {
        console.error("Erreur chargement organisation :", error);
        setFeedbackError("Erreur lors du chargement de l’organisation.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrganisation();
  }, [user?.organisationId]);

  return (
    <ProtectedRoute allowedRoles={["admin_organisation"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Organisation</h1>
          <p className="text-muted-foreground">
            Consultez les informations de votre structure.
          </p>
        </div>

        {feedbackError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {feedbackError}
          </div>
        )}

        {loading ? (
          <p>Chargement...</p>
        ) : organisation ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border bg-white p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-lg font-semibold">
                  {organisation.nom || "Organisation sans nom"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  ID : {organisation.$id}
                </p>
              </div>

              <div className="grid gap-3 text-sm">
                <p>
                  <span className="font-medium">Type :</span>{" "}
                  {organisation.typeOrganisation || "-"}
                </p>

                <p>
                  <span className="font-medium">Email :</span>{" "}
                  {organisation.email || "-"}
                </p>

                <p>
                  <span className="font-medium">Téléphone :</span>{" "}
                  {organisation.telephone || "-"}
                </p>

                <p>
                  <span className="font-medium">Adresse :</span>{" "}
                  {organisation.adresse || "-"}
                </p>

                <p>
                  <span className="font-medium">Plan :</span>{" "}
                  {organisation.plan || "-"}
                </p>

                <p>
                  <span className="font-medium">Statut :</span>{" "}
                  {organisation.actif ? (
                    <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">
                      Active
                    </span>
                  ) : (
                    <span className="rounded bg-red-100 px-2 py-1 text-xs text-red-700">
                      Inactive
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-lg border bg-white p-5 shadow-sm space-y-4">
              <h2 className="text-lg font-semibold">Validation</h2>

              <div className="grid gap-3 text-sm">
                <p>
                  <span className="font-medium">Statut validation :</span>{" "}
                  {organisation.statutValidation || "Non défini"}
                </p>

                <p>
                  <span className="font-medium">Date création :</span>{" "}
                  {organisation.dateCreation
                    ? new Date(organisation.dateCreation).toLocaleDateString()
                    : "-"}
                </p>

                <p>
                  <span className="font-medium">Date validation :</span>{" "}
                  {organisation.dateValidation
                    ? new Date(organisation.dateValidation).toLocaleDateString()
                    : "-"}
                </p>

                <p>
                  <span className="font-medium">Commentaire :</span>{" "}
                  {organisation.commentaireValidation || "-"}
                </p>

                <p>
                  <span className="font-medium">Owner user ID :</span>{" "}
                  {organisation.ownerUserId || organisation.ownerUserID || "-"}
                </p>
              </div>
            </div>

            <div className="rounded-lg border bg-white p-5 shadow-sm md:col-span-2">
              <h2 className="text-lg font-semibold">Actions</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pour le moment, cette page est en lecture seule. Les
                modifications sensibles de l’organisation seront gérées par le
                super admin ou par une route sécurisée dédiée.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/admin-organisation/utilisateurs">
                    Gérer les utilisateurs
                  </Link>
                </Button>

                <Button asChild variant="outline">
                  <Link href="/admin-organisation">Retour dashboard</Link>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border bg-white p-6 text-sm text-muted-foreground">
            Aucune organisation trouvée.
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
