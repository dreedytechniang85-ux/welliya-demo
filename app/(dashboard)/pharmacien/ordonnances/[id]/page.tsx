"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  dispenserOrdonnance,
  getOrdonnanceById,
  parseMedicaments,
  verifierStockPourOrdonnance,
} from "@/lib/services/ordonnance.service";
import type { Medicament, Ordonnance } from "@/types";
import Link from "next/link";

type OrdonnanceDetail = Ordonnance & {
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
    stockId?: string | null;
    nom: string;
    dosage: string;
    quantiteDemandee: number;
    quantiteDisponible: number;
    statut: "ok" | "manquant" | "insuffisant";
  }>;
};

export default function PharmacienOrdonnanceDetailPage() {
  const searchParams = useSearchParams();
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const ordonnanceId = params?.id as string;
  const refreshParam = searchParams.get("refresh");
  const returnTo = `/pharmacien/ordonnances/${ordonnanceId}`;

  const [ordonnance, setOrdonnance] = useState<OrdonnanceDetail | null>(null);
  const [analyse, setAnalyse] = useState<AnalyseOrdonnance | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadOrdonnance = async () => {
    try {
      setLoading(true);

      const data = (await getOrdonnanceById(ordonnanceId)) as OrdonnanceDetail;
      setOrdonnance(data);

      const analyseData = await verifierStockPourOrdonnance(data as any);
      setAnalyse(analyseData as AnalyseOrdonnance);
    } catch (error) {
      console.error("Erreur chargement ordonnance :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ordonnanceId) return;
    loadOrdonnance();
  }, [ordonnanceId, refreshParam]);
  const recheckStock = async () => {
    if (!ordonnance) return;

    try {
      setSaving(true);

      const freshOrdonnance = (await getOrdonnanceById(
        ordonnanceId,
      )) as OrdonnanceDetail;
      setOrdonnance(freshOrdonnance);

      const analyseData = await verifierStockPourOrdonnance(
        freshOrdonnance as any,
      );
      setAnalyse(analyseData as AnalyseOrdonnance);
    } catch (error) {
      console.error("Erreur re-vérification stock :", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDispense = async () => {
    if (!user?.id || !ordonnance) return;

    try {
      setSaving(true);
      await dispenserOrdonnance(ordonnance.$id, user.id);
      await loadOrdonnance();
      alert("Ordonnance dispensée avec succès");
    } catch (error) {
      console.error("Erreur dispensation :", error);

      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de la dispensation";

      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const renderGlobalBadge = () => {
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

  const renderMedicamentBadge = (statut: "ok" | "manquant" | "insuffisant") => {
    if (statut === "ok") {
      return (
        <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">
          OK
        </span>
      );
    }

    if (statut === "manquant") {
      return (
        <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">
          Manquant
        </span>
      );
    }

    return (
      <span className="text-xs px-2 py-1 rounded bg-orange-100 text-orange-700">
        Insuffisant
      </span>
    );
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["pharmacien"]}>
        <p>Chargement...</p>
      </ProtectedRoute>
    );
  }

  if (!ordonnance) {
    return (
      <ProtectedRoute allowedRoles={["pharmacien"]}>
        <p>Ordonnance introuvable</p>
      </ProtectedRoute>
    );
  }

  const medicaments: Medicament[] = parseMedicaments(ordonnance.medicaments);
  const ordonnanceBloquee = analyse && analyse.statutGlobal !== "disponible";
  const medicamentsManquants =
    analyse?.details.filter((item) => item.statut === "manquant") || [];

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Détail ordonnance</h1>
            <p className="text-muted-foreground">
              Vérification complète avant dispensation
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => router.back()}>
              Retour
            </Button>

            <Button variant="outline" onClick={recheckStock} disabled={saving}>
              {saving ? "Vérification..." : "Re-vérifier maintenant"}
            </Button>
          </div>
        </div>
        {refreshParam === "1" && (
          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-green-700">
                ✅ Le stock a été mis à jour. Vérification relancée.
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Informations générales</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                {ordonnance.statut}
              </span>
              {renderGlobalBadge()}
            </div>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="font-medium">Patient :</span>{" "}
              {ordonnance.patientNom || ordonnance.assureId}
            </p>

            <p>
              <span className="font-medium">Médecin :</span>{" "}
              {ordonnance.medecinNom || ordonnance.medecinId}
            </p>

            <p>
              <span className="font-medium">Date prescription :</span>{" "}
              {ordonnance.date?.slice(0, 16).replace("T", " ") || "-"}
            </p>

            <p>
              <span className="font-medium">Statut paiement :</span>{" "}
              {ordonnance.statutPaiement || "-"}
            </p>

            <p>
              <span className="font-medium">Montant total :</span>{" "}
              {ordonnance.montantTotal || 0} F
            </p>

            <p>
              <span className="font-medium">Motif :</span>{" "}
              {ordonnance.consultationMotif || "-"}
            </p>

            <p>
              <span className="font-medium">Diagnostic :</span>{" "}
              {ordonnance.consultationDiagnostic || "-"}
            </p>

            {ordonnance.dateDispensation && (
              <p>
                <span className="font-medium">Date dispensation :</span>{" "}
                {ordonnance.dateDispensation.slice(0, 16).replace("T", " ")}
              </p>
            )}
          </CardContent>
        </Card>

        {ordonnanceBloquee && analyse && (
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="text-red-700">
                Blocage de dispensation
              </CardTitle>
            </CardHeader>
            {medicamentsManquants.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/pharmacien/ordonnances/${ordonnanceId}/creer-stocks?returnTo=${encodeURIComponent(
                    `/pharmacien/ordonnances/${ordonnanceId}`,
                  )}`}
                >
                  <Button variant="outline" size="sm">
                    Créer tout le stock manquant
                  </Button>
                </Link>
              </div>
            )}

            <CardContent className="space-y-2">
              {analyse.details
                .filter((item) => item.statut !== "ok")
                .map((item, index) => {
                  const quantiteManquante = Math.max(
                    0,
                    item.quantiteDemandee - item.quantiteDisponible,
                  );

                  return (
                    <div
                      key={index}
                      className="rounded-md border border-red-200 bg-red-50 p-3 space-y-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-red-700">
                          {item.nom} {item.dosage}
                        </p>
                        <p className="text-xs text-red-700">
                          Demandé : {item.quantiteDemandee} — Disponible :{" "}
                          {item.quantiteDisponible}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {item.stockId ? (
                          <Link
                            href={`/pharmacien/stock/${item.stockId}/entree?quantite=${quantiteManquante || item.quantiteDemandee}&motif=${encodeURIComponent(
                              `Réapprovisionnement pour ordonnance ${ordonnanceId}`,
                            )}&returnTo=${encodeURIComponent(returnTo)}`}
                          >
                            <Button variant="outline" size="sm">
                              Entrée stock
                            </Button>
                          </Link>
                        ) : (
                          <Link
                            href={`/pharmacien/stock/nouveau?nom=${encodeURIComponent(
                              item.nom,
                            )}&dosage=${encodeURIComponent(
                              item.dosage,
                            )}&quantite=${item.quantiteDemandee}&motif=${encodeURIComponent(
                              `Création de stock depuis ordonnance ${ordonnanceId}`,
                            )}&returnTo=${encodeURIComponent(returnTo)}`}
                          >
                            <Button variant="outline" size="sm">
                              Créer dans le stock
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Médicaments prescrits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {medicaments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun médicament trouvé
              </p>
            ) : (
              medicaments.map((med, index) => {
                const detailAnalyse = analyse?.details.find(
                  (item) =>
                    item.nom === med.nom &&
                    item.dosage === med.dosage &&
                    item.quantiteDemandee === med.quantite,
                );

                return (
                  <div
                    key={index}
                    className="border rounded-lg p-4 space-y-3 bg-gray-50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-base">{med.nom}</p>
                        <p className="text-sm text-muted-foreground">
                          Dosage : {med.dosage}
                        </p>
                      </div>

                      {detailAnalyse &&
                        renderMedicamentBadge(detailAnalyse.statut)}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <p>
                        <span className="font-medium">Posologie :</span>{" "}
                        {med.posologie}
                      </p>
                      <p>
                        <span className="font-medium">Durée :</span> {med.duree}
                      </p>
                      <p>
                        <span className="font-medium">
                          Quantité prescrite :
                        </span>{" "}
                        {med.quantite}
                      </p>
                      <p>
                        <span className="font-medium">
                          Quantité disponible :
                        </span>{" "}
                        {detailAnalyse?.quantiteDisponible ?? "-"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => router.back()}>
            Retour
          </Button>

          {ordonnance.statut !== "dispensee" && (
            <Button
              variant="pharmacien"
              onClick={handleDispense}
              disabled={saving || analyse?.statutGlobal !== "disponible"}
            >
              {saving ? "Validation..." : "Confirmer la dispensation"}
            </Button>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
