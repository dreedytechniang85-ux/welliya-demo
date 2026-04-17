"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { ajusterStock, getStockById } from "@/lib/services/stock.service";
import type { StockMedicament } from "@/types";

export default function AjustementStockPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const stockId = params?.id as string;

  const [stock, setStock] = useState<StockMedicament | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [nouvelleQuantite, setNouvelleQuantite] = useState("");
  const [motif, setMotif] = useState("");

  const loadStock = async () => {
    try {
      setLoading(true);
      const data = await getStockById(stockId);
      setStock(data);
      setNouvelleQuantite(String(data.quantite ?? 0));
    } catch (error) {
      console.error("Erreur chargement stock :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!stockId) return;
    loadStock();
  }, [stockId]);

  const handleSave = async () => {
    if (!user?.id) {
      alert("Utilisateur non connecté");
      return;
    }

    if (nouvelleQuantite === "" || Number(nouvelleQuantite) < 0) {
      alert("Veuillez saisir une nouvelle quantité valide");
      return;
    }

    try {
      setSaving(true);

      await ajusterStock({
        stockId,
        nouvelleQuantite: Number(nouvelleQuantite),
        utilisateurId: user.id,
        organisationId: user.organisationId || null,
        motif: motif.trim() || "Ajustement manuel de stock",
      });

      alert("✅ Ajustement de stock enregistré avec succès");
      router.push("/pharmacien/stock");
    } catch (error) {
      console.error("Erreur ajustement stock :", error);

      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de l'ajustement du stock";

      alert(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["pharmacien"]}>
        <p>Chargement...</p>
      </ProtectedRoute>
    );
  }

  if (!stock) {
    return (
      <ProtectedRoute allowedRoles={["pharmacien"]}>
        <p>Médicament introuvable</p>
      </ProtectedRoute>
    );
  }

  const quantiteActuelle = stock.quantite ?? 0;
  const quantiteCible = Number(nouvelleQuantite) || 0;
  const ecart = quantiteCible - quantiteActuelle;

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Ajustement de stock</h1>
            <p className="text-muted-foreground">
              Correction manuelle de la quantité réelle en stock
            </p>
          </div>

          <Button variant="outline" onClick={() => router.back()}>
            Retour
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations médicament</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Nom :</span> {stock.nom}
            </p>
            <p>
              <span className="font-medium">Dosage :</span> {stock.dosage}
            </p>
            <p>
              <span className="font-medium">Quantité actuelle :</span>{" "}
              {quantiteActuelle}
            </p>
            <p>
              <span className="font-medium">Seuil d’alerte :</span>{" "}
              {stock.seuilAlerte}
            </p>
            <p>
              <span className="font-medium">Prix unitaire :</span>{" "}
              {stock.prixUnitaire} F
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Détails de l’ajustement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nouvelle quantité</label>
                <Input
                  type="number"
                  min="0"
                  value={nouvelleQuantite}
                  onChange={(e) => setNouvelleQuantite(e.target.value)}
                  placeholder="Ex: 48"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Écart calculé</label>
                <Input
                  value={ecart > 0 ? `+${ecart}` : ecart < 0 ? `${ecart}` : "0"}
                  readOnly
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Motif</label>
                <Input
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  placeholder="Ex: Correction après inventaire"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={saving}
          >
            Annuler
          </Button>

          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Enregistrement..." : "Valider l’ajustement"}
          </Button>
        </div>
      </div>
    </ProtectedRoute>
  );
}
