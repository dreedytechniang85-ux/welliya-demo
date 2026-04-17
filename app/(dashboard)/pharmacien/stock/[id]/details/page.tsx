"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getStockById } from "@/lib/services/stock.service";
import { getMouvementsByStockId } from "@/lib/services/mouvement-stock.service";
import type { MouvementStock, StockMedicament } from "@/types";
import { getUsersDisplayMap } from "@/lib/services/user.service";

export default function DetailStockPage() {
  const params = useParams();
  const router = useRouter();

  const stockId = params?.id as string;

  const [stock, setStock] = useState<StockMedicament | null>(null);
  const [mouvements, setMouvements] = useState<MouvementStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [usersMap, setUsersMap] = useState<Record<string, string>>({});

  const loadData = async () => {
    try {
      setLoading(true);

      const [stockData, mouvementsData] = await Promise.all([
        getStockById(stockId),
        getMouvementsByStockId(stockId),
      ]);

      setStock(stockData);
      setMouvements(mouvementsData);
    } catch (error) {
      console.error("Erreur chargement détail stock :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!stockId) return;
    loadData();
  }, [stockId]);

  const stats = useMemo(() => {
    if (!stock) {
      return {
        isAlert: false,
        isRupture: false,
        totalMouvements: 0,
        totalEntrees: 0,
        totalAjustements: 0,
        totalDispensations: 0,
      };
    }

    return {
      isAlert: stock.quantite <= stock.seuilAlerte,
      isRupture: stock.quantite === 0,
      totalMouvements: mouvements.length,
      totalEntrees: mouvements.filter((m) => m.typeMouvement === "entree")
        .length,
      totalAjustements: mouvements.filter(
        (m) => m.typeMouvement === "ajustement",
      ).length,
      totalDispensations: mouvements.filter(
        (m) => m.typeMouvement === "dispensation",
      ).length,
    };
  }, [stock, mouvements]);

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

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Détail du médicament</h1>
            <p className="text-muted-foreground">
              Consultation du stock et de l’historique des mouvements
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              Retour
            </Button>

            <Link href={`/pharmacien/stock/${stockId}`}>
              <Button variant="outline">Modifier</Button>
            </Link>

            <Link href={`/pharmacien/stock/${stockId}/entree`}>
              <Button variant="outline">Entrée</Button>
            </Link>

            <Link href={`/pharmacien/stock/${stockId}/ajustement`}>
              <Button variant="outline">Ajuster</Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informations générales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold">{stock.nom}</p>
                <p className="text-muted-foreground">Dosage : {stock.dosage}</p>
              </div>

              <div className="flex gap-2 flex-wrap">
                {stats.isRupture ? (
                  <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">
                    Rupture
                  </span>
                ) : stats.isAlert ? (
                  <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                    Alerte stock
                  </span>
                ) : (
                  <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">
                    Disponible
                  </span>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <p>
                <span className="font-medium">Quantité actuelle :</span>{" "}
                {stock.quantite}
              </p>
              <p>
                <span className="font-medium">Seuil d’alerte :</span>{" "}
                {stock.seuilAlerte}
              </p>
              <p>
                <span className="font-medium">Prix unitaire :</span>{" "}
                {stock.prixUnitaire} F
              </p>
              <p>
                <span className="font-medium">Valeur stock :</span>{" "}
                {(stock.quantite || 0) * (stock.prixUnitaire || 0)} F
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Mouvements</p>
              <p className="text-2xl font-bold">{stats.totalMouvements}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Entrées</p>
              <p className="text-2xl font-bold">{stats.totalEntrees}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Ajustements</p>
              <p className="text-2xl font-bold">{stats.totalAjustements}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Dispensations</p>
              <p className="text-2xl font-bold">{stats.totalDispensations}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Historique des mouvements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mouvements.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun mouvement enregistré pour ce médicament.
              </p>
            ) : (
              mouvements.map((mouvement) => (
                <div
                  key={(mouvement as any).$id}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{mouvement.typeMouvement}</p>
                      <p className="text-sm text-muted-foreground">
                        {mouvement.date?.slice(0, 16).replace("T", " ") || "-"}
                      </p>
                    </div>

                    <span className="text-xs px-2 py-1 rounded bg-gray-100">
                      Quantité : {mouvement.quantite}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                    <p>
                      <span className="font-medium">Avant :</span>{" "}
                      {mouvement.quantiteAvant}
                    </p>
                    <p>
                      <span className="font-medium">Après :</span>{" "}
                      {mouvement.quantiteApres}
                    </p>
                    <p>
                      <span className="font-medium">Dosage :</span>{" "}
                      {mouvement.dosage}
                    </p>
                    <p>
                      <span className="font-medium">Utilisateur :</span>{" "}
                      {usersMap[mouvement.utilisateurId] ||
                        mouvement.utilisateurId}
                    </p>
                  </div>

                  <div className="space-y-1 text-sm">
                    <p>
                      <span className="font-medium">Motif :</span>{" "}
                      {mouvement.motif || "-"}
                    </p>

                    {mouvement.ordonnanceId && (
                      <p>
                        <span className="font-medium">Ordonnance liée :</span>{" "}
                        {mouvement.ordonnanceId}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
