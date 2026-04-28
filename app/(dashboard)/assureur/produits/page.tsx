"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getProduits } from "@/lib/services/produits-assurance.service";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";

export default function ProduitsPage() {
  const { user } = useAuth();
  const [produits, setProduits] = useState<any[]>([]);

  useEffect(() => {
    if (!user?.organisationId) return;

    getProduits(user.organisationId).then(setProduits);
  }, [user]);

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6">
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">Produits assurance</h1>

          <Link href="/assureur/produits/nouveau">
            <Button>+ Nouveau produit</Button>
          </Link>
        </div>

        {produits.length === 0 ? (
          <p>Aucun produit</p>
        ) : (
          <div className="grid gap-4">
            {produits.map((p) => (
              <div key={p.id} className="border p-4 rounded-xl">
                <h2 className="font-semibold">{p.nom}</h2>
                <p>{p.typeAssurance}</p>

                <Link href={`/assureur/produits/${p.id}`}>
                  <Button variant="outline" size="sm" className="mt-2">
                    Voir
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
