"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Receipt, Shield, CreditCard, FileText } from "lucide-react";
import { getDossiersTiersPayantPharmacien } from "@/lib/services/tiers-payant.service";
import type { FactureTiersPayant, PriseEnCharge } from "@/types";

type DossierTiersPayant = FactureTiersPayant & {
  $id?: string;
  id?: string;
  priseEnCharge?: PriseEnCharge | null;
};

function getDocId(doc: { $id?: string; id?: string }) {
  return doc.$id || doc.id || "";
}

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
}

function getFactureBadgeClass(statut?: string) {
  switch (statut) {
    case "payee":
      return "bg-green-100 text-green-700";
    case "payee_partiellement":
      return "bg-orange-100 text-orange-700";
    case "validee":
      return "bg-blue-100 text-blue-700";
    case "rejetee":
      return "bg-red-100 text-red-700";
    case "envoyee_assureur":
      return "bg-purple-100 text-purple-700";
    case "emise":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getPriseEnChargeBadgeClass(statut?: string) {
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

function labelStatutFacture(statut?: string) {
  switch (statut) {
    case "payee":
      return "Payée";
    case "payee_partiellement":
      return "Payée partiellement";
    case "validee":
      return "Validée";
    case "rejetee":
      return "Rejetée";
    case "envoyee_assureur":
      return "Envoyée assureur";
    case "emise":
      return "Émise";
    case "brouillon":
      return "Brouillon";
    default:
      return statut || "-";
  }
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
      return "Aucune";
  }
}

export default function PharmacienTiersPayantPage() {
  const { user } = useAuth();

  const [dossiers, setDossiers] = useState<DossierTiersPayant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadDossiers = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError("");

      const data = await getDossiersTiersPayantPharmacien(
        user.organisationId || null,
      );

      setDossiers(data as DossierTiersPayant[]);
    } catch (err) {
      console.error("Erreur chargement dossiers tiers payant :", err);
      setError("Impossible de charger les dossiers tiers payant");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    loadDossiers();
  }, [user?.id]);

  const filteredDossiers = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return dossiers;

    return dossiers.filter((item) => {
      const patientNom = String(item.patientNom || "").toLowerCase();
      const statutFacture = String(item.statut || "").toLowerCase();
      const statutPEC = String(item.priseEnCharge?.statut || "").toLowerCase();
      const assureId = String(item.assureId || "").toLowerCase();
      const ordonnanceId = String(item.ordonnanceId || "").toLowerCase();
      const assureurId = String(item.assureurId || "").toLowerCase();
      const contratId = String(item.contratId || "").toLowerCase();
      const id = getDocId(item).toLowerCase();

      return (
        patientNom.includes(value) ||
        statutFacture.includes(value) ||
        statutPEC.includes(value) ||
        assureId.includes(value) ||
        ordonnanceId.includes(value) ||
        assureurId.includes(value) ||
        contratId.includes(value) ||
        id.includes(value)
      );
    });
  }, [dossiers, search]);

  const stats = useMemo(() => {
    const montantTotal = dossiers.reduce(
      (sum, item) => sum + Number(item.montantTotal || 0),
      0,
    );

    const montantCouvert = dossiers.reduce(
      (sum, item) => sum + Number(item.montantCouvert || 0),
      0,
    );

    const montantPatient = dossiers.reduce(
      (sum, item) => sum + Number(item.montantPatient || 0),
      0,
    );

    const restePatient = dossiers.reduce(
      (sum, item) => sum + Number(item.soldePatient || 0),
      0,
    );

    const resteAssureur = dossiers.reduce(
      (sum, item) => sum + Number(item.soldeAssureur || 0),
      0,
    );

    return {
      total: dossiers.length,
      montantTotal,
      montantCouvert,
      montantPatient,
      restePatient,
      resteAssureur,
    };
  }, [dossiers]);

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Tiers payant</h1>
            <p className="text-muted-foreground">
              Liste des dossiers de facturation et prise en charge
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={loadDossiers} disabled={loading}>
              {loading ? "Actualisation..." : "Actualiser"}
            </Button>

            <Link href="/pharmacien/caisse">
              <Button variant="outline">Aller à la caisse</Button>
            </Link>
          </div>
        </div>

        {error ? (
          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-red-600">{error}</p>
            </CardContent>
          </Card>
        ) : null}

        <div className="grid gap-4 md:grid-cols-6">
          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">Dossiers</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">Montant total</p>
              <p className="text-2xl font-bold">
                {formatMontant(stats.montantTotal)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">Part assureur</p>
              <p className="text-2xl font-bold">
                {formatMontant(stats.montantCouvert)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">Part patient</p>
              <p className="text-2xl font-bold">
                {formatMontant(stats.montantPatient)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">Reste patient</p>
              <p className="text-2xl font-bold">
                {formatMontant(stats.restePatient)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">Reste assureur</p>
              <p className="text-2xl font-bold">
                {formatMontant(stats.resteAssureur)}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative max-w-md">
              <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
              <Input
                placeholder="Patient, assuré, ordonnance, assureur, statut..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Liste des dossiers</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : filteredDossiers.length === 0 ? (
              <p className="text-muted-foreground">
                Aucun dossier tiers payant trouvé.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-3 pr-4 font-medium">Patient</th>
                      <th className="py-3 pr-4 font-medium">Montant total</th>
                      <th className="py-3 pr-4 font-medium">Montant couvert</th>
                      <th className="py-3 pr-4 font-medium">Montant patient</th>
                      <th className="py-3 pr-4 font-medium">Reste patient</th>
                      <th className="py-3 pr-4 font-medium">Reste assureur</th>
                      <th className="py-3 pr-4 font-medium">Statut facture</th>
                      <th className="py-3 pr-4 font-medium">Prise en charge</th>
                      <th className="py-3 pr-4 font-medium">Date</th>
                      <th className="py-3 pr-4 font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDossiers.map((item) => {
                      const factureId = getDocId(item);

                      return (
                        <tr key={factureId} className="border-b align-middle">
                          <td className="py-3 pr-4">
                            <div className="font-medium">
                              {item.patientNom || item.assureId}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Ordonnance : {item.ordonnanceId}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Assureur : {item.assureurId || "-"}
                            </div>
                          </td>

                          <td className="py-3 pr-4">
                            {formatMontant(item.montantTotal)}
                          </td>

                          <td className="py-3 pr-4">
                            {formatMontant(item.montantCouvert)}
                          </td>

                          <td className="py-3 pr-4">
                            {formatMontant(item.montantPatient)}
                          </td>

                          <td className="py-3 pr-4 font-medium">
                            {formatMontant(item.soldePatient)}
                          </td>

                          <td className="py-3 pr-4 font-medium">
                            {formatMontant(item.soldeAssureur)}
                          </td>

                          <td className="py-3 pr-4">
                            <span
                              className={`text-xs px-2 py-1 rounded ${getFactureBadgeClass(
                                item.statut,
                              )}`}
                            >
                              {labelStatutFacture(item.statut)}
                            </span>
                          </td>

                          <td className="py-3 pr-4">
                            <span
                              className={`text-xs px-2 py-1 rounded ${getPriseEnChargeBadgeClass(
                                item.priseEnCharge?.statut,
                              )}`}
                            >
                              {labelStatutPEC(item.priseEnCharge?.statut)}
                            </span>
                          </td>

                          <td className="py-3 pr-4">
                            {formatDate(item.dateCreation)}
                          </td>

                          <td className="py-3 pr-4">
                            <Link
                              href={`/pharmacien/tiers-payant/${factureId}`}
                            >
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
