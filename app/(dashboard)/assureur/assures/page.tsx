"use client";

import { useEffect, useState } from "react";
import { UserCircle } from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { getAssuresAssureur } from "@/lib/services/assureur.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { User } from "@/types";

type AssureItem = User & { id: string };

export default function AssureurAssuresPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [assures, setAssures] = useState<AssureItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await getAssuresAssureur({
        assureurId: user.id,
        organisationId: user.organisationId || null,
      });
      setAssures(data);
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
          <h1 className="text-2xl font-bold">Assurés</h1>
          <p className="text-muted-foreground">
            Bénéficiaires couverts par vos contrats.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Liste des assurés</CardTitle>
          </CardHeader>

          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : assures.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun assuré trouvé.
              </p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {assures.map((assure) => (
                  <div key={assure.id} className="rounded-2xl border p-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-slate-100 p-3">
                        <UserCircle className="h-6 w-6 text-portal-assureur" />
                      </div>

                      <div>
                        <p className="font-semibold">
                          {assure.prenom} {assure.nom}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {assure.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 text-sm text-muted-foreground">
                      Téléphone : {assure.telephone || "-"}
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
