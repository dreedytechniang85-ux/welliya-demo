"use client";

import { useEffect, useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getMouvementsStock } from "@/lib/services/mouvement-stock.service";
import type { MouvementStock } from "@/types";
import { getUsersDisplayMap } from "@/lib/services/user.service";

export default function MouvementsStockPage() {
  const [mouvements, setMouvements] = useState<MouvementStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [usersMap, setUsersMap] = useState<Record<string, string>>({});

  const loadData = async () => {
    try {
      setLoading(true);

      const data = await getMouvementsStock();
      setMouvements(data);

      const userIds = data.map((item) => item.utilisateurId);
      const resolvedUsersMap = await getUsersDisplayMap(userIds);
      setUsersMap(resolvedUsersMap);
    } catch (error) {
      console.error("Erreur chargement mouvements stock :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredData = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return mouvements;

    return mouvements.filter((item) => {
      return (
        item.nomMedicament.toLowerCase().includes(value) ||
        item.dosage.toLowerCase().includes(value) ||
        item.typeMouvement.toLowerCase().includes(value) ||
        (item.motif || "").toLowerCase().includes(value)
      );
    });
  }, [mouvements, search]);

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Mouvements de stock</h1>
          <p className="text-muted-foreground">
            Historique des entrées, sorties, ajustements et dispensations
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Rechercher un mouvement..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </CardContent>
        </Card>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredData.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucun mouvement trouvé.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredData.map((item) => (
              <Card key={(item as any).$id}>
                <CardContent className="py-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-lg">
                        {item.nomMedicament}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Dosage : {item.dosage}
                      </p>
                    </div>

                    <span className="text-xs px-2 py-1 rounded bg-gray-100">
                      {item.typeMouvement}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                    <p>
                      <span className="font-medium">Quantité mouvement :</span>{" "}
                      {item.quantite}
                    </p>
                    <p>
                      <span className="font-medium">Avant :</span>{" "}
                      {item.quantiteAvant}
                    </p>
                    <p>
                      <span className="font-medium">Après :</span>{" "}
                      {item.quantiteApres}
                    </p>
                    <p>
                      <span className="font-medium">Date :</span>{" "}
                      {item.date?.slice(0, 16).replace("T", " ") || "-"}
                    </p>
                  </div>

                  <div className="space-y-1 text-sm">
                    <p>
                      <span className="font-medium">Motif :</span>{" "}
                      {item.motif || "-"}
                    </p>

                    {item.ordonnanceId && (
                      <p>
                        <span className="font-medium">Ordonnance liée :</span>{" "}
                        {item.ordonnanceId}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
