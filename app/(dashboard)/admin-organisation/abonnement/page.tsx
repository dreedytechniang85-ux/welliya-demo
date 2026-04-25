"use client";

import { useEffect, useState } from "react";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";

export default function AdminOrganisationAbonnementPage() {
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
        const res = await databases.getDocument(
          DB_ID,
          COLLECTIONS.ORGANISATIONS,
          user.organisationId,
        );

        setOrganisation(res);
      } catch (error) {
        console.error("Erreur chargement abonnement :", error);
        setFeedbackError("Erreur lors du chargement de l’abonnement.");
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
          <h1 className="text-2xl font-bold">Abonnement</h1>
          <p className="text-muted-foreground">
            Consultez le plan actuel de votre organisation.
          </p>
        </div>

        {feedbackError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {feedbackError}
          </div>
        )}

        {loading ? (
          <p>Chargement...</p>
        ) : (
          <>
            <div className="rounded-lg border bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Plan actuel</h2>

              <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                <p>
                  <span className="font-medium">Organisation :</span>{" "}
                  {organisation?.nom || "-"}
                </p>

                <p>
                  <span className="font-medium">Plan :</span>{" "}
                  {organisation?.plan || "starter"}
                </p>

                <p>
                  <span className="font-medium">Statut :</span>{" "}
                  {organisation?.actif ? "Actif" : "Inactif"}
                </p>

                <p>
                  <span className="font-medium">Type :</span>{" "}
                  {organisation?.typeOrganisation || "-"}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border bg-white p-5 shadow-sm">
                <h3 className="font-semibold">Starter</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pour les petites structures en phase de démarrage.
                </p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>• Gestion utilisateurs</li>
                  <li>• Validation comptes</li>
                  <li>• Organisation simple</li>
                </ul>
                <Button className="mt-4" variant="outline" disabled>
                  Plan actuel ou indisponible
                </Button>
              </div>

              <div className="rounded-lg border bg-white p-5 shadow-sm">
                <h3 className="font-semibold">Pro</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pour cliniques, pharmacies et assureurs en croissance.
                </p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>• Multi-utilisateurs avancé</li>
                  <li>• Rapports</li>
                  <li>• Journal d’activité</li>
                </ul>
                <Button className="mt-4" disabled>
                  Bientôt disponible
                </Button>
              </div>

              <div className="rounded-lg border bg-white p-5 shadow-sm">
                <h3 className="font-semibold">Enterprise</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pour réseaux hospitaliers et grandes organisations.
                </p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>• Support prioritaire</li>
                  <li>• Intégrations avancées</li>
                  <li>• Gouvernance complète</li>
                </ul>
                <Button className="mt-4" disabled>
                  Contacter l’équipe
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
