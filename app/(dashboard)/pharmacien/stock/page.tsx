"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStocks } from "@/lib/services/stock.service";
import type { StockMedicament } from "@/types";

export default function PharmacienStockPage() {
  const [stocks, setStocks] = useState<StockMedicament[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getStocks();
      setStocks(data);
    } catch (error) {
      console.error("Erreur chargement stock :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredStocks = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return stocks;

    return stocks.filter((item) => {
      return (
        item.nom.toLowerCase().includes(value) ||
        item.dosage.toLowerCase().includes(value)
      );
    });
  }, [stocks, search]);

  const stats = useMemo(() => {
    return {
      total: stocks.length,
      alertes: stocks.filter((item) => item.quantite <= item.seuilAlerte)
        .length,
      ruptures: stocks.filter((item) => item.quantite === 0).length,
    };
  }, [stocks]);

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Stock pharmacie</h1>
            <p className="text-muted-foreground">
              Gestion des médicaments disponibles
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/pharmacien/stock/mouvements">
              <Button variant="outline">Voir les mouvements</Button>
            </Link>

            <Link href="/pharmacien/stock/nouveau">
              <Button>Ajouter un médicament</Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Total références</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Alertes stock</p>
              <p className="text-2xl font-bold">{stats.alertes}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Ruptures</p>
              <p className="text-2xl font-bold">{stats.ruptures}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Rechercher un médicament..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </CardContent>
        </Card>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredStocks.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucun médicament en stock.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredStocks.map((item) => {
              const isAlert = item.quantite <= item.seuilAlerte;
              const isRupture = item.quantite === 0;

              return (
                <Card
                  key={(item as any).$id}
                  className={
                    isRupture
                      ? "border-red-500"
                      : isAlert
                        ? "border-yellow-500"
                        : ""
                  }
                >
                  <CardContent className="py-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-lg">{item.nom}</p>
                        <p className="text-sm text-muted-foreground">
                          Dosage : {item.dosage}
                        </p>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        {isRupture ? (
                          <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">
                            Rupture
                          </span>
                        ) : isAlert ? (
                          <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                            Alerte
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">
                            Disponible
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3 text-sm">
                      <p>
                        <span className="font-medium">Quantité :</span>{" "}
                        {item.quantite}
                      </p>
                      <p>
                        <span className="font-medium">Seuil alerte :</span>{" "}
                        {item.seuilAlerte}
                      </p>
                      <p>
                        <span className="font-medium">Prix unitaire :</span>{" "}
                        {item.prixUnitaire} F
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Link
                        href={`/pharmacien/stock/${(item as any).$id}/detail`}
                      >
                        <Button variant="outline" size="sm">
                          Voir détail
                        </Button>
                      </Link>

                      <Link href={`/pharmacien/stock/${(item as any).$id}`}>
                        <Button variant="outline" size="sm">
                          Modifier
                        </Button>
                      </Link>

                      <Link
                        href={`/pharmacien/stock/${(item as any).$id}/entree`}
                      >
                        <Button variant="outline" size="sm">
                          Entrée
                        </Button>
                      </Link>

                      <Link
                        href={`/pharmacien/stock/${(item as any).$id}/ajustement`}
                      >
                        <Button variant="outline" size="sm">
                          Ajuster
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
