"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { createOrIncrementStock } from "@/lib/services/stock.service";

export default function NouveauStockPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const nomParam = searchParams.get("nom");
  const dosageParam = searchParams.get("dosage");
  const quantiteParam = searchParams.get("quantite");
  const motifParam = searchParams.get("motif");
  const returnTo = searchParams.get("returnTo");
  const [nom, setNom] = useState(nomParam || "");
  const [dosage, setDosage] = useState(dosageParam || "");
  const [quantite, setQuantite] = useState(quantiteParam || "");
  const [seuilAlerte, setSeuilAlerte] = useState(quantiteParam || "");
  const [prixUnitaire, setPrixUnitaire] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!nom.trim() || !dosage.trim()) {
      alert("Veuillez renseigner le nom et le dosage");
      return;
    }

    if (!quantite || Number(quantite) < 0) {
      alert("Quantité invalide");
      return;
    }

    if (!seuilAlerte || Number(seuilAlerte) < 0) {
      alert("Seuil d'alerte invalide");
      return;
    }

    if (!prixUnitaire || Number(prixUnitaire) < 0) {
      alert("Prix unitaire invalide");
      return;
    }

    try {
      setSaving(true);

      await createOrIncrementStock({
        organisationId: user?.organisationId || null,
        nom: nom.trim(),
        dosage: dosage.trim(),
        quantite: Number(quantite),
        seuilAlerte: Number(seuilAlerte),
        prixUnitaire: Number(prixUnitaire),
        utilisateurId: user?.id,
        motif: motifParam || "Ajout depuis une ordonnance bloquée",
      });

      alert("✅ Médicament ajouté au stock");
      router.push(
        returnTo
          ? `${returnTo}${returnTo.includes("?") ? "&" : "?"}refresh=1`
          : "/pharmacien/stock",
      );
    } catch (error) {
      console.error("Erreur création stock :", error);
      alert("Erreur lors de l'ajout au stock");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Nouveau médicament</h1>
          <p className="text-muted-foreground">
            Ajoutez une référence au stock de la pharmacie
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations médicament</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nom</label>
                <Input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ex: Paracétamol"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Dosage</label>
                <Input
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="Ex: 500mg"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Quantité</label>
                <Input
                  type="number"
                  value={quantite}
                  onChange={(e) => setQuantite(e.target.value)}
                  placeholder="Ex: 100"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Seuil d’alerte</label>
                <Input
                  type="number"
                  value={seuilAlerte}
                  onChange={(e) => setSeuilAlerte(e.target.value)}
                  placeholder="Ex: 10"
                />
              </div>

              <div className="space-y-2 md:col-span-2 max-w-xs">
                <label className="text-sm font-medium">Prix unitaire</label>
                <Input
                  type="number"
                  value={prixUnitaire}
                  onChange={(e) => setPrixUnitaire(e.target.value)}
                  placeholder="Ex: 500"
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
            Retour
          </Button>

          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>
      </div>
    </ProtectedRoute>
  );
}
