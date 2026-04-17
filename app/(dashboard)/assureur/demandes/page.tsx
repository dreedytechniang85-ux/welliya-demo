"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getDemandesPriseEnChargeAssureur } from "@/lib/services/assureur-tiers-payant.service";
import type { PriseEnCharge } from "@/types";

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
}

function labelStatutPEC(statut?: string) {
  switch (statut) {
    case "remboursee":
      return "Remboursée";
    case "acceptee":
      return "Acceptée";
    case "partiellement_acceptee":
      return "Partiellement acceptée";
    case "rejetee":
      return "Rejetée";
    case "en_etude":
      return "En étude";
    case "en_attente":
      return "En attente";
    default:
      return statut || "-";
  }
}

function getPECBadgeClass(statut?: string) {
  switch (statut) {
    case "remboursee":
      return "bg-green-100 text-green-700";
    case "acceptee":
      return "bg-blue-100 text-blue-700";
    case "partiellement_acceptee":
      return "bg-orange-100 text-orange-700";
    case "rejetee":
      return "bg-red-100 text-red-700";
    case "en_etude":
      return "bg-purple-100 text-purple-700";
    case "en_attente":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function AssureurDemandesPage() {
  const { user } = useAuth();

  const [demandes, setDemandes] = useState<PriseEnCharge[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadDemandes = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);

      const data = await getDemandesPriseEnChargeAssureur(
        user.id,
        user.organisationId || null,
      );

      setDemandes(data);
    } catch (error) {
      console.error("Erreur chargement demandes assureur :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    loadDemandes();
  }, [user?.id]);

  const filteredDemandes = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return demandes;

    return demandes.filter((item) => {
      const patient = (item.patientNom || "").toLowerCase();
      const assureId = (item.assureId || "").toLowerCase();
      const statut = (item.statut || "").toLowerCase();
      const factureId = (item.factureId || "").toLowerCase();
      const ordonnanceId = (item.ordonnanceId || "").toLowerCase();

      return (
        patient.includes(value) ||
        assureId.includes(value) ||
        statut.includes(value) ||
        factureId.includes(value) ||
        ordonnanceId.includes(value)
      );
    });
  }, [demandes, search]);

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Demandes de prise en charge</h1>
          <p className="text-muted-foreground">
            Liste des demandes transmises à l’assureur
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Rechercher par patient, assuré, statut, facture..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Liste des demandes</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : filteredDemandes.length === 0 ? (
              <p className="text-muted-foreground">Aucune demande trouvée.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-3 pr-4 font-medium">Patient</th>
                      <th className="py-3 pr-4 font-medium">Montant demandé</th>
                      <th className="py-3 pr-4 font-medium">Montant validé</th>
                      <th className="py-3 pr-4 font-medium">Montant rejeté</th>
                      <th className="py-3 pr-4 font-medium">Statut</th>
                      <th className="py-3 pr-4 font-medium">Date</th>
                      <th className="py-3 pr-4 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDemandes.map((item, index) => {
                      const id = (item as any).$id || item.id || index;

                      return (
                        <tr key={id} className="border-b">
                          <td className="py-3 pr-4">
                            <div className="font-medium">
                              {item.patientNom || item.assureId}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Ordonnance : {item.ordonnanceId}
                            </div>
                          </td>

                          <td className="py-3 pr-4">
                            {formatMontant(item.montantDemande)}
                          </td>

                          <td className="py-3 pr-4">
                            {formatMontant(item.montantValide)}
                          </td>

                          <td className="py-3 pr-4">
                            {formatMontant(item.montantRejete)}
                          </td>

                          <td className="py-3 pr-4">
                            <span
                              className={`text-xs px-2 py-1 rounded ${getPECBadgeClass(item.statut)}`}
                            >
                              {labelStatutPEC(item.statut)}
                            </span>
                          </td>

                          <td className="py-3 pr-4">
                            {formatDate(item.dateCreation)}
                          </td>

                          <td className="py-3 pr-4">
                            <Link href={`/assureur/demandes/${id}`}>
                              <Button variant="outline" size="sm">
                                Voir détail
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
