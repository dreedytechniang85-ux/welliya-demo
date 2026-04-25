"use client";

import { useEffect, useState } from "react";
import { databases } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function AdminOrganisationParametresPage() {
  const { user } = useAuth();

  const [organisation, setOrganisation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [adresse, setAdresse] = useState("");

  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

  useEffect(() => {
    const fetchOrganisation = async () => {
      if (!user?.organisationId) {
        setLoading(false);
        setFeedbackError("Aucune organisation liée à votre compte.");
        return;
      }

      try {
        setLoading(true);

        const res = await databases.getDocument(
          DB_ID,
          COLLECTIONS.ORGANISATIONS,
          user.organisationId,
        );

        setOrganisation(res);
        setNom(res.nom || "");
        setEmail(res.email || "");
        setTelephone(res.telephone || "");
        setAdresse(res.adresse || "");
      } catch (error) {
        console.error("Erreur chargement paramètres organisation :", error);
        setFeedbackError("Erreur lors du chargement des paramètres.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrganisation();
  }, [user?.organisationId]);

  const handleSave = async () => {
    if (!organisation?.$id) return;

    try {
      setSaving(true);
      setFeedbackError("");
      setFeedbackSuccess("");

      await databases.updateDocument(
        DB_ID,
        COLLECTIONS.ORGANISATIONS,
        organisation.$id,
        {
          nom,
          email,
          telephone,
          adresse,
        },
      );

      setFeedbackSuccess("Paramètres mis à jour avec succès.");
    } catch (error: any) {
      console.error("Erreur mise à jour organisation :", error);
      setFeedbackError(
        error?.message || "Erreur lors de la mise à jour des paramètres.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["admin_organisation"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Paramètres organisation</h1>
          <p className="text-muted-foreground">
            Gérez les informations générales de votre organisation.
          </p>
        </div>

        {feedbackError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {feedbackError}
          </div>
        )}

        {feedbackSuccess && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {feedbackSuccess}
          </div>
        )}

        {loading ? (
          <p>Chargement...</p>
        ) : (
          <div className="rounded-lg border bg-white p-5 shadow-sm space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nom</label>
                <Input value={nom} onChange={(e) => setNom(e.target.value)} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Téléphone</label>
                <Input
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Adresse</label>
                <Input
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-md bg-slate-50 p-4 text-sm text-slate-600">
              <p>
                <span className="font-medium">Type :</span>{" "}
                {organisation?.typeOrganisation || "-"}
              </p>
              <p>
                <span className="font-medium">Plan :</span>{" "}
                {organisation?.plan || "-"}
              </p>
              <p>
                <span className="font-medium">Statut :</span>{" "}
                {organisation?.actif ? "Active" : "Inactive"}
              </p>
            </div>

            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer les paramètres"}
            </Button>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
