"use client";

import { useEffect, useState } from "react";
import { FileText, Link } from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { getContratsAssureur } from "@/lib/services/assureur.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Contrat } from "@/types";

type ContratItem = Contrat & { id: string };

function formatMontant(value?: number | null) {
  return new Intl.NumberFormat("fr-FR").format(value || 0) + " F CFA";
}

export default function AssureurContratsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [contrats, setContrats] = useState<ContratItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await getContratsAssureur({
        assureurId: user.id,
        organisationId: user.organisationId || null,
      });
      setContrats(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.id]);

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Contrats</h1>
          <p className="text-muted-foreground">
            Liste des contrats rattachés à votre espace assureur.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Contrats assurance</CardTitle>
          </CardHeader>

          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : contrats.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun contrat trouvé.
              </p>
            ) : (
              <div className="space-y-3">
                {contrats.map((contrat) => (
                  <div key={contrat.id} className="rounded-2xl border p-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-portal-assureur" />
                      <p className="font-semibold">
                        Contrat {contrat.typeAssurance.toUpperCase()}
                      </p>
                    </div>

                    <div className="mt-3 grid gap-3 md:grid-cols-4">
                      <Info label="Assuré" value={contrat.assureId} />
                      <Info label="Statut" value={contrat.statut} />
                      <Info
                        label="Prime"
                        value={formatMontant(contrat.prime)}
                      />
                      <Info
                        label="Couverture"
                        value={`${contrat.tauxCouverture || 0}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}

function Info({ label, value }: { label: string; value: any }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value || "-"}</p>
    </div>
  );
}
