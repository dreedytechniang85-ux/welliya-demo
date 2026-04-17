"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getOrdonnancesEmises,
  dispenserOrdonnance,
  parseMedicaments,
  analyserOrdonnancesEnAttente,
} from "@/lib/services/ordonnance.service";
import type { Ordonnance } from "@/types";
import { useSearchParams } from "next/navigation";

type OrdonnancePharmacien = Ordonnance & {
  $id: string;
  patientNom?: string;
  medecinNom?: string;
  consultationMotif?: string;
  consultationDiagnostic?: string;
};

type AnalyseOrdonnance = {
  ordonnanceId: string;
  patientNom?: string;
  assureId: string;
  medecinNom?: string;
  statutGlobal: "disponible" | "stock_manquant" | "stock_insuffisant";
  details: Array<{
    nom: string;
    dosage: string;
    quantiteDemandee: number;
    quantiteDisponible: number;
    statut: "ok" | "manquant" | "insuffisant";
  }>;
};

export default function PharmacienOrdonnancesPage() {
  const { user } = useAuth();

  const [ordonnances, setOrdonnances] = useState<OrdonnancePharmacien[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dispensingId, setDispensingId] = useState<string | null>(null);
  const [analysesMap, setAnalysesMap] = useState<
    Record<string, AnalyseOrdonnance>
  >({});
  const searchParams = useSearchParams();
  const refresh = searchParams.get("refresh");

  const loadOrdonnances = async () => {
    try {
      setLoading(true);

      const data = (await getOrdonnancesEmises()) as OrdonnancePharmacien[];
      setOrdonnances(data);

      const analyse = await analyserOrdonnancesEnAttente(data as any[]);

      const map: Record<string, AnalyseOrdonnance> = {};
      analyse.toutes.forEach((item) => {
        map[item.ordonnanceId] = item as AnalyseOrdonnance;
      });

      setAnalysesMap(map);
    } catch (error) {
      console.error("Erreur chargement ordonnances :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    loadOrdonnances();
  }, [user?.id, refresh]);

  const filteredOrdonnances = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return ordonnances;

    return ordonnances.filter((ord) => {
      const patient = (ord.patientNom || "").toLowerCase();
      const medecin = (ord.medecinNom || "").toLowerCase();
      const motif = (ord.consultationMotif || "").toLowerCase();
      const diagnostic = (ord.consultationDiagnostic || "").toLowerCase();

      return (
        patient.includes(value) ||
        medecin.includes(value) ||
        motif.includes(value) ||
        diagnostic.includes(value) ||
        ord.assureId.toLowerCase().includes(value) ||
        ord.medecinId.toLowerCase().includes(value)
      );
    });
  }, [ordonnances, search]);

  const handleDispense = async (id: string) => {
    if (!user?.id) return;

    try {
      setDispensingId(id);
      await dispenserOrdonnance(id, user.id);
      await loadOrdonnances();
    } catch (error) {
      console.error("Erreur dispensation :", error);

      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de la dispensation";

      alert(message);
    } finally {
      setDispensingId(null);
    }
  };

  const renderStockBadge = (ordonnanceId: string) => {
    const analyse = analysesMap[ordonnanceId];

    if (!analyse) {
      return (
        <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
          Vérification...
        </span>
      );
    }

    if (analyse.statutGlobal === "disponible") {
      return (
        <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">
          Disponible
        </span>
      );
    }

    if (analyse.statutGlobal === "stock_manquant") {
      return (
        <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">
          Stock manquant
        </span>
      );
    }

    return (
      <span className="text-xs px-2 py-1 rounded bg-orange-100 text-orange-700">
        Stock insuffisant
      </span>
    );
  };

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Ordonnances à dispenser</h1>
            <p className="text-muted-foreground">
              Liste des ordonnances émises par les médecins
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Rechercher par patient, médecin, motif, diagnostic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </CardContent>
        </Card>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredOrdonnances.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune ordonnance en attente.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredOrdonnances.map((ord) => {
              const meds = parseMedicaments(ord.medicaments);
              const analyse = analysesMap[ord.$id];
              const ordonnanceBloquee =
                analyse && analyse.statutGlobal !== "disponible";

              return (
                <Card key={ord.$id}>
                  <CardContent className="py-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-lg">
                          {ord.patientNom || ord.assureId}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Médecin : {ord.medecinNom || ord.medecinId}
                        </p>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                          {ord.statut}
                        </span>

                        {renderStockBadge(ord.$id)}
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="font-medium">Date :</span>{" "}
                        {ord.date?.slice(0, 16).replace("T", " ") || "-"}
                      </p>

                      <p>
                        <span className="font-medium">Motif :</span>{" "}
                        {ord.consultationMotif || "-"}
                      </p>

                      <p>
                        <span className="font-medium">Diagnostic :</span>{" "}
                        {ord.consultationDiagnostic || "-"}
                      </p>

                      <p>
                        <span className="font-medium">Médicaments :</span>{" "}
                        {meds.length}
                      </p>

                      <p>
                        <span className="font-medium">Montant :</span>{" "}
                        {ord.montantTotal || 0} F
                      </p>
                    </div>

                    {ordonnanceBloquee && (
                      <div className="rounded-md border border-red-200 bg-red-50 p-2 space-y-1">
                        {analyse.details
                          .filter((item) => item.statut !== "ok")
                          .slice(0, 2)
                          .map((item, index) => (
                            <p key={index} className="text-xs text-red-700">
                              {item.nom} {item.dosage} — demandé :{" "}
                              {item.quantiteDemandee}, disponible :{" "}
                              {item.quantiteDisponible}
                            </p>
                          ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Link href={`/pharmacien/ordonnances/${ord.$id}`}>
                        <Button variant="outline">Voir détail</Button>
                      </Link>

                      <Button
                        variant="pharmacien"
                        onClick={() => handleDispense(ord.$id)}
                        disabled={
                          dispensingId === ord.$id ||
                          analyse?.statutGlobal !== "disponible"
                        }
                      >
                        {dispensingId === ord.$id
                          ? "Dispensation..."
                          : "Dispenser"}
                      </Button>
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
