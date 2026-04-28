"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createContratAssureur,
  getProduitsActifsAssureur,
  type ProduitAssurance,
} from "@/lib/services/contrats-assureur.service";

export default function NouveauContratAssureurPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [produits, setProduits] = useState<ProduitAssurance[]>([]);
  const [assureId, setAssureId] = useState("");
  const [produitId, setProduitId] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProduits = async () => {
    if (!user?.organisationId) return;

    try {
      setLoading(true);
      const data = await getProduitsActifsAssureur(user.organisationId);
      setProduits(data);
    } catch (error) {
      console.error("Erreur chargement produits :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    loadProduits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.organisationId]);

  const handleSubmit = async () => {
    if (!user?.id || !user.organisationId) {
      alert("Organisation introuvable.");
      return;
    }

    if (!assureId || !produitId || !dateDebut || !dateFin) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    try {
      setSaving(true);

      await createContratAssureur({
        organisationId: user.organisationId,
        assureurId: user.id,
        assureId,
        produitId,
        dateDebut,
        dateFin,
      });

      alert("✅ Contrat créé avec succès");
      router.push("/assureur/contrats");
    } catch (error) {
      console.error("Erreur création contrat :", error);
      alert("Erreur lors de la création du contrat.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Nouveau contrat</h1>
          <p className="text-muted-foreground">
            Créer un contrat en le rattachant à un produit assurance.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations du contrat</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {loading ? (
              <p className="text-sm text-muted-foreground">
                Chargement des produits...
              </p>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">ID de l’assuré</label>
                  <Input
                    value={assureId}
                    onChange={(e) => setAssureId(e.target.value)}
                    placeholder="ID Appwrite de l’assuré"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Produit assurance
                  </label>
                  <select
                    value={produitId}
                    onChange={(e) => setProduitId(e.target.value)}
                    className="h-11 w-full rounded-md border bg-background px-3"
                  >
                    <option value="">Sélectionner un produit</option>
                    {produits.map((produit) => (
                      <option key={produit.id} value={produit.id}>
                        {produit.nom} — {produit.typeAssurance}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date début</label>
                    <Input
                      type="date"
                      value={dateDebut}
                      onChange={(e) => setDateDebut(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date fin</label>
                    <Input
                      type="date"
                      value={dateFin}
                      onChange={(e) => setDateFin(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleSubmit} disabled={saving}>
                    {saving ? "Création..." : "Créer le contrat"}
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => router.push("/assureur/contrats")}
                  >
                    Annuler
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
