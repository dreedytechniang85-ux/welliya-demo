"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getRecusByFactureId,
  searchRecus,
} from "@/lib/services/recu-paiement.service";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { Query } from "appwrite";
import type { RecuPaiement } from "@/types";

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
}

function labelModePaiement(mode?: string) {
  switch (mode) {
    case "especes":
      return "Espèces";
    case "wave":
      return "Wave";
    case "orange_money":
      return "Orange Money";
    case "free_money":
      return "Free Money";
    case "virement":
      return "Virement";
    case "cheque":
      return "Chèque";
    default:
      return mode || "-";
  }
}

async function getRecusByOrganisation(
  organisationId?: string | null,
): Promise<RecuPaiement[]> {
  const queries = [Query.orderDesc("datePaiement"), Query.limit(200)];

  if (organisationId) {
    queries.unshift(Query.equal("organisationId", organisationId));
  }

  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.RECU_PAIEMENTS,
    queries,
  );

  return res.documents as unknown as RecuPaiement[];
}

export default function PharmacienRecusPage() {
  const { user } = useAuth();

  const [recus, setRecus] = useState<RecuPaiement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadRecus = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await getRecusByOrganisation(user.organisationId || null);
      setRecus(data);
    } catch (error) {
      console.error("Erreur chargement reçus :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    loadRecus();
  }, [user?.id]);

  const filteredRecus = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return recus;

    return recus.filter((item: any) => {
      const numero = String(item.numeroRecu || "").toLowerCase();
      const patient = String(item.patientNom || "").toLowerCase();
      const assureId = String(item.assureId || "").toLowerCase();
      const reference = String(item.reference || "").toLowerCase();
      const factureId = String(item.factureId || "").toLowerCase();
      const ordonnanceId = String(item.ordonnanceId || "").toLowerCase();

      return (
        numero.includes(value) ||
        patient.includes(value) ||
        assureId.includes(value) ||
        reference.includes(value) ||
        factureId.includes(value) ||
        ordonnanceId.includes(value)
      );
    });
  }, [recus, search]);

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Reçus patients</h1>
            <p className="text-muted-foreground">
              Recherche et consultation des reçus de paiement archivés
            </p>
          </div>

          <div className="flex gap-2">
            <Link href="/pharmacien/tiers-payant">
              <Button variant="outline">Retour tiers payant</Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Rechercher par numéro de reçu, patient, référence, facture..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Liste des reçus</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : filteredRecus.length === 0 ? (
              <p className="text-muted-foreground">Aucun reçu trouvé.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-3 pr-4 font-medium">N° reçu</th>
                      <th className="py-3 pr-4 font-medium">Patient</th>
                      <th className="py-3 pr-4 font-medium">Montant payé</th>
                      <th className="py-3 pr-4 font-medium">Mode</th>
                      <th className="py-3 pr-4 font-medium">Référence</th>
                      <th className="py-3 pr-4 font-medium">Date</th>
                      <th className="py-3 pr-4 font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRecus.map((item: any, index) => {
                      const recuId = item.$id || item.id || index;

                      return (
                        <tr key={recuId} className="border-b">
                          <td className="py-3 pr-4 font-medium">
                            {item.numeroRecu || "-"}
                          </td>

                          <td className="py-3 pr-4">
                            <div className="font-medium">
                              {item.patientNom || item.assureId || "-"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Ordonnance : {item.ordonnanceId || "-"}
                            </div>
                          </td>

                          <td className="py-3 pr-4">
                            {formatMontant(item.montantPaye)}
                          </td>

                          <td className="py-3 pr-4">
                            {labelModePaiement(item.modePaiement)}
                          </td>

                          <td className="py-3 pr-4">{item.reference || "-"}</td>

                          <td className="py-3 pr-4">
                            {formatDate(item.datePaiement)}
                          </td>

                          <td className="py-3 pr-4">
                            <Link
                              href={`/pharmacien/tiers-payant/${item.factureId}`}
                            >
                              <Button variant="outline" size="sm">
                                Ouvrir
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
