"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getProduitById } from "@/lib/services/produits-assurance.service";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function ProduitDetailPage() {
  const { id } = useParams();
  const [produit, setProduit] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    getProduitById(id as string).then(setProduit);
  }, [id]);

  if (!produit) return <p>Chargement...</p>;

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{produit.nom}</h1>

        <p>Type : {produit.typeAssurance}</p>
        <p>Statut : {produit.statut}</p>

        <div className="grid gap-2">
          <p>
            Couverture consultation : {produit.tauxCouvertureConsultation || 0}%
          </p>
          <p>Couverture pharmacie : {produit.tauxCouverturePharmacie || 0}%</p>
          <p>
            Couverture hospitalisation :{" "}
            {produit.tauxCouvertureHospitalisation || 0}%
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
