"use client";

import { useEffect, useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  getOrdonnancesDispensees,
  parseMedicaments,
} from "@/lib/services/ordonnance.service";
import type { Ordonnance } from "@/types";

export default function PharmacienDispensationsPage() {
  const [dispensations, setDispensations] = useState<Ordonnance[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getOrdonnancesDispensees();
      setDispensations(data);
    } catch (error) {
      console.error("Erreur chargement dispensations :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredData = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return dispensations;

    return dispensations.filter((item) => {
      const patientNom = (item as any).patientNom?.toLowerCase() || "";
      const medecinNom = (item as any).medecinNom?.toLowerCase() || "";
      const motif = (item as any).consultationMotif?.toLowerCase() || "";

      return (
        patientNom.includes(value) ||
        medecinNom.includes(value) ||
        motif.includes(value) ||
        item.assureId.toLowerCase().includes(value)
      );
    });
  }, [dispensations, search]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);

    return {
      total: dispensations.length,
      today: dispensations.filter(
        (item) => item.dateDispensation?.slice(0, 10) === today,
      ).length,
    };
  }, [dispensations]);

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Historique des dispensations</h1>
          <p className="text-muted-foreground">
            Suivi des ordonnances déjà dispensées
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Total dispensées</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-5">
              <p className="text-sm text-muted-foreground">Aujourd’hui</p>
              <p className="text-2xl font-bold">{stats.today}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Rechercher par patient, médecin, motif..."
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
              Aucune dispensation trouvée.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredData.map((item) => {
              const meds = parseMedicaments(item.medicaments);

              return (
                <Card key={(item as any).$id}>
                  <CardContent className="py-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-lg">
                          {(item as any).patientNom || item.assureId}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Médecin : {(item as any).medecinNom || item.medecinId}
                        </p>
                      </div>

                      <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">
                        {item.statut}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="font-medium">Prescription :</span>{" "}
                        {item.date?.slice(0, 16).replace("T", " ") || "-"}
                      </p>

                      <p>
                        <span className="font-medium">Dispensation :</span>{" "}
                        {item.dateDispensation
                          ?.slice(0, 16)
                          .replace("T", " ") || "-"}
                      </p>

                      <p>
                        <span className="font-medium">Motif :</span>{" "}
                        {(item as any).consultationMotif || "-"}
                      </p>

                      <p>
                        <span className="font-medium">
                          Nombre de médicaments :
                        </span>{" "}
                        {meds.length}
                      </p>

                      <p>
                        <span className="font-medium">Montant :</span>{" "}
                        {item.montantTotal || 0} F
                      </p>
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
