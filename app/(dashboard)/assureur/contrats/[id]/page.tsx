"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getContratById,
  getProduitAssuranceById,
  type ProduitAssurance,
} from "@/lib/services/contrats-assureur.service";
import type { Contrat } from "@/types";

type ContratDoc = Contrat & {
  id: string;
  $id: string;
};

function formatMontant(value?: number | null) {
  return new Intl.NumberFormat("fr-FR").format(value || 0) + " F CFA";
}

function formatDate(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("fr-FR");
}

export default function DetailContratAssureurPage() {
  const params = useParams();
  const contratId = String(params.id || "");

  const [contrat, setContrat] = useState<ContratDoc | null>(null);
  const [produit, setProduit] = useState<ProduitAssurance | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!contratId) return;

    try {
      setLoading(true);

      const contratData = await getContratById(contratId);
      setContrat(contratData);

      if (contratData.produitId) {
        const produitData = await getProduitAssuranceById(
          contratData.produitId,
        );
        setProduit(produitData);
      }
    } catch (error) {
      console.error("Erreur détail contrat :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contratId]);

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Détail contrat</h1>
            <p className="text-muted-foreground">
              Informations du contrat et du produit associé.
            </p>
          </div>

          <Link href="/assureur/contrats">
            <Button variant="outline">Retour</Button>
          </Link>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement...
            </CardContent>
          </Card>
        ) : !contrat ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Contrat introuvable.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Contrat</CardTitle>
              </CardHeader>

              <CardContent className="grid gap-3 text-sm">
                <Info label="Numéro contrat" value={contrat.numeroContrat} />
                <Info label="Assuré" value={contrat.assureId} />
                <Info label="Assureur" value={contrat.assureurId} />
                <Info label="Type assurance" value={contrat.typeAssurance} />
                <Info label="Statut" value={contrat.statut} />
                <Info
                  label="Date début"
                  value={formatDate(contrat.dateDebut)}
                />
                <Info label="Date fin" value={formatDate(contrat.dateFin)} />
                <Info label="Prime" value={formatMontant(contrat.prime)} />
                <Info
                  label="Statut paiement prime"
                  value={contrat.statutPaiementPrime || "-"}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Couverture</CardTitle>
              </CardHeader>

              <CardContent className="grid gap-3 text-sm">
                <Info
                  label="Produit lié"
                  value={produit?.nom || contrat.produitId || "-"}
                />
                <Info
                  label="Taux couverture global"
                  value={`${contrat.tauxCouverture || 0}%`}
                />
                <Info
                  label="Plafond annuel"
                  value={formatMontant(contrat.plafondAnnuel)}
                />
                <Info
                  label="Plafond par acte"
                  value={formatMontant(contrat.plafondParActe)}
                />
                <Info
                  label="Consommation annuelle"
                  value={formatMontant(contrat.consommationAnnuelle)}
                />

                {produit && (
                  <>
                    <Info
                      label="Couverture consultation"
                      value={`${produit.tauxCouvertureConsultation || 0}%`}
                    />
                    <Info
                      label="Couverture pharmacie"
                      value={`${produit.tauxCouverturePharmacie || 0}%`}
                    />
                    <Info
                      label="Couverture hospitalisation"
                      value={`${produit.tauxCouvertureHospitalisation || 0}%`}
                    />
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}

function Info({ label, value }: { label: string; value: any }) {
  return (
    <div className="rounded-xl border bg-slate-50 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value || "-"}</p>
    </div>
  );
}
