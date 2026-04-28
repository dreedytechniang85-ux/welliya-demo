"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { createProduit } from "@/lib/services/produits-assurance.service";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";

export default function NouveauProduitPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [nom, setNom] = useState("");
  const [type, setType] = useState("privee");

  const handleSubmit = async () => {
    if (!user?.organisationId) return;

    await createProduit({
      organisationId: user.organisationId,
      nom,
      typeAssurance: type,
      statut: "actif",
      dateCreation: new Date().toISOString(),
      creePar: user.id,
    });

    router.push("/assureur/produits");
  };

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-4 max-w-lg">
        <h1 className="text-xl font-bold">Nouveau produit</h1>

        <input
          placeholder="Nom du produit"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="border p-2 w-full"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border p-2 w-full"
        >
          <option value="cmu">CMU</option>
          <option value="mutuelle">Mutuelle</option>
          <option value="privee">Privée</option>
        </select>

        <Button onClick={handleSubmit}>Créer</Button>
      </div>
    </ProtectedRoute>
  );
}
