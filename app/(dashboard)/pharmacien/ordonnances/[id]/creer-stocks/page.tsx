"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import {
  getOrdonnanceById,
  verifierStockPourOrdonnance,
} from "@/lib/services/ordonnance.service";
import { createStock } from "@/lib/services/stock.service";
import type { Ordonnance } from "@/types";

type OrdonnanceDetail = Ordonnance & {
  $id: string;
  patientNom?: string;
  medecinNom?: string;
};

type MedicamentManquant = {
  stockId?: string | null;
  nom: string;
  dosage: string;
  quantiteDemandee: number;
  quantiteDisponible: number;
  statut: "ok" | "manquant" | "insuffisant";
};

export default function CreerStocksDepuisOrdonnancePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const ordonnanceId = params?.id as string;
  const returnTo =
    searchParams.get("returnTo") || `/pharmacien/ordonnances/${ordonnanceId}`;

  const [ordonnance, setOrdonnance] = useState<OrdonnanceDetail | null>(null);
  const [items, setItems] = useState<
    Array<
      MedicamentManquant & {
        quantiteInitiale: string;
        seuilAlerte: string;
        prixUnitaire: string;
        done?: boolean;
      }
    >
  >([]);
  const [loading, setLoading] = useState(true);
  const [savingIndex, setSavingIndex] = useState<number | null>(null);
  const [bulkCreating, setBulkCreating] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);

      const ord = (await getOrdonnanceById(ordonnanceId)) as OrdonnanceDetail;
      setOrdonnance(ord);

      const analyse = await verifierStockPourOrdonnance(ord as any);

      const manquants = analyse.details
        .filter((item) => item.statut === "manquant")
        .map((item) => ({
          ...item,
          quantiteInitiale: String(item.quantiteDemandee || 1),
          seuilAlerte: String(item.quantiteDemandee || 1),
          prixUnitaire: "",
          done: false,
        }));

      setItems(manquants);
    } catch (error) {
      console.error("Erreur chargement création stocks :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ordonnanceId) return;
    loadData();
  }, [ordonnanceId]);

  const remaining = useMemo(() => items.filter((item) => !item.done), [items]);

  const updateItem = (
    index: number,
    field: "quantiteInitiale" | "seuilAlerte" | "prixUnitaire",
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };
  const validateItem = (
    item: MedicamentManquant & {
      quantiteInitiale: string;
      seuilAlerte: string;
      prixUnitaire: string;
      done?: boolean;
    },
  ) => {
    if (!item.nom.trim() || !item.dosage.trim()) {
      return "Nom ou dosage manquant";
    }

    if (!item.quantiteInitiale || Number(item.quantiteInitiale) <= 0) {
      return `Quantité initiale invalide pour ${item.nom} ${item.dosage}`;
    }

    if (!item.seuilAlerte || Number(item.seuilAlerte) < 0) {
      return `Seuil d'alerte invalide pour ${item.nom} ${item.dosage}`;
    }

    if (item.prixUnitaire === "" || Number(item.prixUnitaire) < 0) {
      return `Prix unitaire invalide pour ${item.nom} ${item.dosage}`;
    }

    return null;
  };
  const handleCreateOne = async (index: number) => {
    const item = items[index];

    if (!user?.id) {
      alert("Utilisateur non connecté");
      return;
    }

    if (!item.nom.trim() || !item.dosage.trim()) {
      alert("Nom ou dosage manquant");
      return;
    }

    if (!item.quantiteInitiale || Number(item.quantiteInitiale) <= 0) {
      alert("Quantité initiale invalide");
      return;
    }

    if (!item.seuilAlerte || Number(item.seuilAlerte) < 0) {
      alert("Seuil d'alerte invalide");
      return;
    }

    if (item.prixUnitaire === "" || Number(item.prixUnitaire) < 0) {
      alert("Prix unitaire invalide");
      return;
    }

    try {
      setSavingIndex(index);

      await createStock({
        organisationId: user.organisationId || null,
        nom: item.nom.trim(),
        dosage: item.dosage.trim(),
        quantite: Number(item.quantiteInitiale),
        seuilAlerte: Number(item.seuilAlerte),
        prixUnitaire: Number(item.prixUnitaire),
      });

      setItems((prev) =>
        prev.map((row, i) => (i === index ? { ...row, done: true } : row)),
      );
    } catch (error) {
      console.error("Erreur création stock :", error);

      const message =
        error instanceof Error ? error.message : "Erreur lors de la création";

      alert(message);
    } finally {
      setSavingIndex(null);
    }
  };
  const handleCreateAll = async () => {
    if (!user?.id) {
      alert("Utilisateur non connecté");
      return;
    }

    const itemsToCreate = items.filter((item) => !item.done);

    if (itemsToCreate.length === 0) {
      alert("Tous les stocks ont déjà été créés");
      return;
    }

    for (const item of itemsToCreate) {
      const errorMessage = validateItem(item);
      if (errorMessage) {
        alert(errorMessage);
        return;
      }
    }

    try {
      setBulkCreating(true);

      for (let index = 0; index < items.length; index++) {
        const item = items[index];

        if (item.done) continue;

        await createStock({
          organisationId: user.organisationId || null,
          nom: item.nom.trim(),
          dosage: item.dosage.trim(),
          quantite: Number(item.quantiteInitiale),
          seuilAlerte: Number(item.seuilAlerte),
          prixUnitaire: Number(item.prixUnitaire),
        });

        setItems((prev) =>
          prev.map((row, i) => (i === index ? { ...row, done: true } : row)),
        );
      }

      alert("✅ Tous les stocks manquants ont été créés");
    } catch (error) {
      console.error("Erreur création groupée des stocks :", error);

      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de la création groupée des stocks";

      alert(message);
    } finally {
      setBulkCreating(false);
    }
  };

  const handleReturn = () => {
    router.push(`${returnTo}${returnTo.includes("?") ? "&" : "?"}refresh=1`);
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["pharmacien"]}>
        <p>Chargement...</p>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Créer les stocks manquants</h1>
            <p className="text-muted-foreground">
              Création rapide des produits absents pour l’ordonnance
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              Retour
            </Button>

            {remaining.length > 0 && (
              <Button
                variant="outline"
                onClick={handleCreateAll}
                disabled={bulkCreating}
              >
                {bulkCreating
                  ? "Création en cours..."
                  : "Créer tous les stocks"}
              </Button>
            )}

            <Button onClick={handleReturn}>Retourner à l’ordonnance</Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ordonnance concernée</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Patient :</span>{" "}
              {ordonnance?.patientNom || ordonnance?.assureId || "-"}
            </p>
            <p>
              <span className="font-medium">Médecin :</span>{" "}
              {ordonnance?.medecinNom || ordonnance?.medecinId || "-"}
            </p>
            <p>
              <span className="font-medium">Ordonnance :</span> {ordonnanceId}
            </p>
          </CardContent>
        </Card>

        {items.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucun médicament totalement manquant à créer.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {items.map((item, index) => (
              <Card
                key={`${item.nom}-${item.dosage}-${index}`}
                className={item.done ? "border-green-500" : ""}
              >
                <CardContent className="py-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-lg">{item.nom}</p>
                      <p className="text-sm text-muted-foreground">
                        Dosage : {item.dosage}
                      </p>
                    </div>

                    {item.done ? (
                      <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">
                        Créé
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">
                        Manquant
                      </span>
                    )}
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Quantité initiale
                      </label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantiteInitiale}
                        onChange={(e) =>
                          updateItem(index, "quantiteInitiale", e.target.value)
                        }
                        disabled={item.done}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Seuil d’alerte
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={item.seuilAlerte}
                        onChange={(e) =>
                          updateItem(index, "seuilAlerte", e.target.value)
                        }
                        disabled={item.done}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Prix unitaire
                      </label>
                      <Input
                        type="number"
                        min="0"
                        value={item.prixUnitaire}
                        onChange={(e) =>
                          updateItem(index, "prixUnitaire", e.target.value)
                        }
                        placeholder="Ex: 500"
                        disabled={item.done}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {!item.done && (
                      <Button
                        onClick={() => handleCreateOne(index)}
                        disabled={savingIndex === index || bulkCreating}
                      >
                        {savingIndex === index
                          ? "Création..."
                          : "Créer ce stock"}
                      </Button>
                    )}

                    <Link
                      href={`/pharmacien/stock/nouveau?nom=${encodeURIComponent(
                        item.nom,
                      )}&dosage=${encodeURIComponent(
                        item.dosage,
                      )}&quantite=${encodeURIComponent(
                        item.quantiteInitiale,
                      )}&motif=${encodeURIComponent(
                        `Création de stock depuis ordonnance ${ordonnanceId}`,
                      )}&returnTo=${encodeURIComponent(returnTo)}`}
                    >
                      <Button variant="outline">
                        Ouvrir le formulaire complet
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <Card>
            <CardContent className="py-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Restants à créer : {remaining.length}
              </p>

              <div className="flex flex-wrap gap-2">
                {remaining.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={handleCreateAll}
                    disabled={bulkCreating}
                  >
                    {bulkCreating
                      ? "Création en cours..."
                      : "Créer tous les stocks"}
                  </Button>
                )}

                <Button onClick={handleReturn}>Retourner à l’ordonnance</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ProtectedRoute>
  );
}
