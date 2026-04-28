"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard } from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { getRemboursementsAssureur } from "@/lib/services/assureur.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { PriseEnCharge } from "@/types";

type Remboursement = PriseEnCharge & { id: string };

function formatMontant(value?: number | null) {
  return new Intl.NumberFormat("fr-FR").format(value || 0) + " F CFA";
}

export default function AssureurRemboursementsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<Remboursement[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await getRemboursementsAssureur({
        assureurId: user.id,
        organisationId: user.organisationId || null,
      });
      setItems(data);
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
          <h1 className="text-2xl font-bold">Remboursements</h1>
          <p className="text-muted-foreground">
            Suivi des dossiers acceptés, partiels ou déjà remboursés.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Dossiers de remboursement</CardTitle>
          </CardHeader>

          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun remboursement trouvé.
              </p>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <CreditCard className="mt-1 h-5 w-5 text-portal-assureur" />
                      <div>
                        <p className="font-medium">
                          {item.patientNom || item.assureId}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Montant validé :{" "}
                          {formatMontant(
                            item.montantValide || item.montantDemande,
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                        {item.statut}
                      </span>

                      <Link href={`/assureur/demandes/${item.id}`}>
                        <Button size="sm" variant="outline">
                          Ouvrir
                        </Button>
                      </Link>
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
