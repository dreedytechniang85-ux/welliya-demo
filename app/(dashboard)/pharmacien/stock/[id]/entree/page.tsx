"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { ajouterEntreeStock, getStockById } from "@/lib/services/stock.service";
import type { StockMedicament } from "@/types";

export default function EntreeStockPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const stockId = params?.id as string;
  const quantiteParam = searchParams.get("quantite");
  const motifParam = searchParams.get("motif");
  const returnTo = searchParams.get("returnTo");

  const [stock, setStock] = useState<StockMedicament | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [quantiteAAjouter, setQuantiteAAjouter] = useState(quantiteParam || "");
  const [motif, setMotif] = useState(motifParam || "");

  const loadStock = async () => {
    try {
      setLoading(true);
      const data = await getStockById(stockId);
      setStock(data);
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

    if (!quantiteAAjouter || Number(quantiteAAjouter) <= 0) {
      alert("Veuillez saisir une quantité valide à ajouter");
      return;
    }

    try {
      setSaving(true);

      await ajouterEntreeStock({
        stockId,
        quantiteAAjouter: Number(quantiteAAjouter),
        utilisateurId: user.id,
        organisationId: user.organisationId || null,
        motif: motif.trim() || "Entrée de stock manuelle",
      });

      alert("✅ Entrée de stock enregistrée avec succès");
      router.push(
        returnTo
          ? `${returnTo}${returnTo.includes("?") ? "&" : "?"}refresh=1`
          : "/pharmacien/stock",
      );
    } catch (error) {
      console.error("Erreur entrée de stock :", error);

      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de l'entrée de stock";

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
  const quantiteProjettee = quantiteActuelle + (Number(quantiteAAjouter) || 0);

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Entrée de stock</h1>
            <p className="text-muted-foreground">
              Ajout de quantité pour un médicament existant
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
            <CardTitle>Détails de l’entrée</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Quantité à ajouter
                </label>
                <Input
                  type="number"
                  min="1"
                  value={quantiteAAjouter}
                  onChange={(e) => setQuantiteAAjouter(e.target.value)}
                  placeholder="Ex: 20"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Quantité projetée</label>
                <Input value={String(quantiteProjettee)} readOnly />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Motif</label>
                <Input
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  placeholder="Ex: Réapprovisionnement fournisseur"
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
            {saving ? "Enregistrement..." : "Valider l’entrée"}
          </Button>
        </div>
      </div>
    </ProtectedRoute>
  );
}
