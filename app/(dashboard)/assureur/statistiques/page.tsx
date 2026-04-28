"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, FileText, ShieldCheck, Users } from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import {
  getContratsAssureur,
  getDemandesAssureur,
} from "@/lib/services/assureur.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import type { Contrat, PriseEnCharge } from "@/types";

type ContratItem = Contrat & { id: string };
type DemandeItem = PriseEnCharge & { id: string };

function formatMontant(value?: number | null) {
  return new Intl.NumberFormat("fr-FR").format(value || 0) + " F CFA";
}

export default function AssureurStatistiquesPage() {
  const { user, isLoading: authLoading } = useAuth();

  const [contrats, setContrats] = useState<ContratItem[]>([]);
  const [demandes, setDemandes] = useState<DemandeItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);

      const [contratsData, demandesData] = await Promise.all([
        getContratsAssureur({
          assureurId: user.id,
          organisationId: user.organisationId || null,
        }),
        getDemandesAssureur({
          assureurId: user.id,
          organisationId: user.organisationId || null,
        }),
      ]);

      setContrats(contratsData);
      setDemandes(demandesData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.id]);

  const stats = useMemo(() => {
    const totalContrats = contrats.length;
    const assures = new Set(contrats.map((c) => c.assureId)).size;

    const totalDemande = demandes.reduce(
      (sum, item) => sum + (item.montantDemande || 0),
      0,
    );

    const totalValide = demandes.reduce(
      (sum, item) => sum + (item.montantValide || 0),
      0,
    );

    const acceptees = demandes.filter((d) => d.statut === "acceptee").length;
    const rejetees = demandes.filter((d) => d.statut === "rejetee").length;
    const remboursees = demandes.filter(
      (d) => d.statut === "remboursee",
    ).length;

    return {
      totalContrats,
      assures,
      totalDemande,
      totalValide,
      acceptees,
      rejetees,
      remboursees,
    };
  }, [contrats, demandes]);

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Statistiques assureur</h1>
          <p className="text-muted-foreground">
            Vue synthétique sur les contrats, assurés et prises en charge.
          </p>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement...
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-4">
              <StatCard
                title="Contrats"
                value={stats.totalContrats}
                icon={<FileText className="h-5 w-5 text-portal-assureur" />}
              />

              <StatCard
                title="Assurés"
                value={stats.assures}
                icon={<Users className="h-5 w-5 text-blue-500" />}
              />

              <StatCard
                title="Demandé"
                value={formatMontant(stats.totalDemande)}
                icon={<ShieldCheck className="h-5 w-5 text-yellow-500" />}
              />

              <StatCard
                title="Validé"
                value={formatMontant(stats.totalValide)}
                icon={<BarChart3 className="h-5 w-5 text-green-600" />}
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Répartition des décisions</CardTitle>
              </CardHeader>

              <CardContent className="grid gap-4 md:grid-cols-3">
                <Decision label="Acceptées" value={stats.acceptees} />
                <Decision label="Rejetées" value={stats.rejetees} />
                <Decision label="Remboursées" value={stats.remboursees} />
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}

function Decision({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-slate-50 p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
