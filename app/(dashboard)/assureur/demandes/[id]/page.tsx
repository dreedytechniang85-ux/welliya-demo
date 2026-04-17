"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  accepterPriseEnCharge,
  accepterPartiellementPriseEnCharge,
  getFactureTiersPayantById,
  getPriseEnChargeById,
  rejeterPriseEnCharge,
} from "@/lib/services/assureur-tiers-payant.service";
import type { FactureTiersPayant, PriseEnCharge } from "@/types";
import { enregistrerRemboursementAssureur } from "@/lib/services/assureur-tiers-payant.service";

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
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
      return statut || "-";
  }
}

function getPECBadgeClass(statut?: string) {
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

export default function AssureurDemandeDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const demandeId = String(params?.id || "");

  const [demande, setDemande] = useState<PriseEnCharge | null>(null);
  const [facture, setFacture] = useState<FactureTiersPayant | null>(null);
  const [loading, setLoading] = useState(true);

  const [commentaire, setCommentaire] = useState("");
  const [montantPartiel, setMontantPartiel] = useState("");
  const [saving, setSaving] = useState(false);
  const [montantRemboursement, setMontantRemboursement] = useState("");
  const [modeRemboursement, setModeRemboursement] = useState<
    "especes" | "wave" | "orange_money" | "free_money" | "virement" | "cheque"
  >("virement");
  const [referenceRemboursement, setReferenceRemboursement] = useState("");
  const [commentaireRemboursement, setCommentaireRemboursement] = useState("");
  const [savingRemboursement, setSavingRemboursement] = useState(false);

  const loadData = async () => {
    if (!demandeId) return;

    try {
      setLoading(true);

      const demandeData = await getPriseEnChargeById(demandeId);
      setDemande(demandeData);

      const factureData = await getFactureTiersPayantById(
        demandeData.factureId,
      );
      setFacture(factureData);
    } catch (error) {
      console.error("Erreur chargement détail demande :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id || !demandeId) return;
    loadData();
  }, [user?.id, demandeId]);
  const resteAssureur = useMemo(() => {
    if (!facture) return 0;
    return Math.max(
      0,
      (facture.montantCouvert || 0) - (facture.montantPayeAssureur || 0),
    );
  }, [facture]);

  const handleAccepter = async () => {
    if (!user?.id || !demandeId) return;

    try {
      setSaving(true);
      await accepterPriseEnCharge({
        priseEnChargeId: demandeId,
        utilisateurId: user.id,
        commentaire: commentaire.trim(),
      });

      alert("✅ Demande acceptée");
      await loadData();
    } catch (error) {
      console.error("Erreur acceptation :", error);
      alert(
        error instanceof Error ? error.message : "Erreur lors de l'acceptation",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRejeter = async () => {
    if (!user?.id || !demandeId) return;

    try {
      setSaving(true);
      await rejeterPriseEnCharge({
        priseEnChargeId: demandeId,
        utilisateurId: user.id,
        commentaire: commentaire.trim(),
      });

      alert("✅ Demande rejetée");
      await loadData();
    } catch (error) {
      console.error("Erreur rejet :", error);
      alert(error instanceof Error ? error.message : "Erreur lors du rejet");
    } finally {
      setSaving(false);
    }
  };

  const handleAccepterPartiellement = async () => {
    if (!user?.id || !demandeId) return;

    const montantValide = Number(montantPartiel);

    if (!montantPartiel || Number.isNaN(montantValide) || montantValide < 0) {
      alert("Veuillez saisir un montant valide");
      return;
    }

    try {
      setSaving(true);
      await accepterPartiellementPriseEnCharge({
        priseEnChargeId: demandeId,
        utilisateurId: user.id,
        montantValide,
        commentaire: commentaire.trim(),
      });

      alert("✅ Demande partiellement acceptée");
      await loadData();
    } catch (error) {
      console.error("Erreur acceptation partielle :", error);
      alert(
        error instanceof Error
          ? error.message
          : "Erreur lors de l'acceptation partielle",
      );
    } finally {
      setSaving(false);
    }
  };
  const handleEnregistrerRemboursement = async () => {
    if (!user?.id || !demandeId || !demande) return;

    const montant = Number(montantRemboursement);

    if (!montantRemboursement || Number.isNaN(montant) || montant <= 0) {
      alert("Veuillez saisir un montant valide");
      return;
    }

    try {
      setSavingRemboursement(true);

      await enregistrerRemboursementAssureur({
        priseEnChargeId: demandeId,
        utilisateurId: user.id,
        montant,
        modePaiement: modeRemboursement,
        reference: referenceRemboursement.trim(),
        commentaire: commentaireRemboursement.trim(),
      });

      alert("✅ Remboursement assureur enregistré");
      setMontantRemboursement("");
      setReferenceRemboursement("");
      setCommentaireRemboursement("");
      await loadData();
    } catch (error) {
      console.error("Erreur remboursement assureur :", error);
      alert(
        error instanceof Error
          ? error.message
          : "Erreur lors de l'enregistrement du remboursement",
      );
    } finally {
      setSavingRemboursement(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["assureur"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Détail demande</h1>
            <p className="text-muted-foreground">
              Analyse et traitement de la prise en charge
            </p>
          </div>

          <Link href="/assureur/demandes">
            <Button variant="outline">Retour</Button>
          </Link>
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : !demande ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Demande introuvable.
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Prise en charge</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 text-sm">
                <div className="space-y-2">
                  <p>
                    <span className="font-medium">Patient :</span>{" "}
                    {demande.patientNom || demande.assureId}
                  </p>
                  <p>
                    <span className="font-medium">Assuré :</span>{" "}
                    {demande.assureId}
                  </p>
                  <p>
                    <span className="font-medium">Assureur :</span>{" "}
                    {demande.assureurId}
                  </p>
                  <p>
                    <span className="font-medium">Contrat :</span>{" "}
                    {demande.contratId || "-"}
                  </p>
                  <p>
                    <span className="font-medium">Date création :</span>{" "}
                    {formatDate(demande.dateCreation)}
                  </p>
                </div>

                <div className="space-y-2">
                  <p>
                    <span className="font-medium">Taux couverture :</span>{" "}
                    {demande.tauxCouverture || 0} %
                  </p>
                  <p>
                    <span className="font-medium">Montant demandé :</span>{" "}
                    {formatMontant(demande.montantDemande)}
                  </p>
                  <p>
                    <span className="font-medium">Montant validé :</span>{" "}
                    {formatMontant(demande.montantValide)}
                  </p>
                  <p>
                    <span className="font-medium">Montant rejeté :</span>{" "}
                    {formatMontant(demande.montantRejete)}
                  </p>
                  <p>
                    <span className="font-medium">Statut :</span>{" "}
                    <span
                      className={`text-xs px-2 py-1 rounded ${getPECBadgeClass(demande.statut)}`}
                    >
                      {labelStatutPEC(demande.statut)}
                    </span>
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Facture liée</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 text-sm">
                {!facture ? (
                  <p className="text-muted-foreground">Facture introuvable.</p>
                ) : (
                  <>
                    <div className="space-y-2">
                      <p>
                        <span className="font-medium">Ordonnance :</span>{" "}
                        {facture.ordonnanceId}
                      </p>
                      <p>
                        <span className="font-medium">Montant total :</span>{" "}
                        {formatMontant(facture.montantTotal)}
                      </p>
                      <p>
                        <span className="font-medium">Montant couvert :</span>{" "}
                        {formatMontant(facture.montantCouvert)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p>
                        <span className="font-medium">Montant patient :</span>{" "}
                        {formatMontant(facture.montantPatient)}
                      </p>
                      <p>
                        <span className="font-medium">Date création :</span>{" "}
                        {formatDate(facture.dateCreation)}
                      </p>
                      <p>
                        <span className="font-medium">Facture :</span>{" "}
                        {facture.$id || facture.id}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Décision assureur</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Commentaire</label>
                    <Input
                      value={commentaire}
                      onChange={(e) => setCommentaire(e.target.value)}
                      placeholder="Motif ou note de traitement"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Montant validé partiel
                    </label>
                    <Input
                      type="number"
                      value={montantPartiel}
                      onChange={(e) => setMontantPartiel(e.target.value)}
                      placeholder="Ex: 5000"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleAccepter} disabled={saving}>
                    {saving ? "Traitement..." : "Accepter"}
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleAccepterPartiellement}
                    disabled={saving}
                  >
                    {saving ? "Traitement..." : "Accepter partiellement"}
                  </Button>

                  <Button
                    variant="destructive"
                    onClick={handleRejeter}
                    disabled={saving}
                  >
                    {saving ? "Traitement..." : "Rejeter"}
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Remboursement assureur</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-md border p-3">
                    <p className="text-sm text-muted-foreground">
                      Montant couvert
                    </p>
                    <p className="text-xl font-bold">
                      {formatMontant(facture?.montantCouvert)}
                    </p>
                  </div>

                  <div className="rounded-md border p-3">
                    <p className="text-sm text-muted-foreground">
                      Déjà payé assureur
                    </p>
                    <p className="text-xl font-bold">
                      {formatMontant(facture?.montantPayeAssureur)}
                    </p>
                  </div>

                  <div className="rounded-md border p-3">
                    <p className="text-sm text-muted-foreground">
                      Reste à rembourser
                    </p>
                    <p className="text-xl font-bold">
                      {formatMontant(resteAssureur)}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Montant remboursé
                    </label>
                    <Input
                      type="number"
                      value={montantRemboursement}
                      onChange={(e) => setMontantRemboursement(e.target.value)}
                      placeholder="Ex: 5000"
                      disabled={resteAssureur <= 0}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Mode de remboursement
                    </label>
                    <select
                      className="w-full border rounded-md px-3 py-2 bg-background"
                      value={modeRemboursement}
                      onChange={(e) =>
                        setModeRemboursement(
                          e.target.value as
                            | "especes"
                            | "wave"
                            | "orange_money"
                            | "free_money"
                            | "virement"
                            | "cheque",
                        )
                      }
                      disabled={resteAssureur <= 0}
                    >
                      <option value="virement">Virement</option>
                      <option value="cheque">Chèque</option>
                      <option value="especes">Espèces</option>
                      <option value="wave">Wave</option>
                      <option value="orange_money">Orange Money</option>
                      <option value="free_money">Free Money</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Référence</label>
                    <Input
                      value={referenceRemboursement}
                      onChange={(e) =>
                        setReferenceRemboursement(e.target.value)
                      }
                      placeholder="Ex: VIR-2026-001"
                      disabled={resteAssureur <= 0}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Commentaire</label>
                    <Input
                      value={commentaireRemboursement}
                      onChange={(e) =>
                        setCommentaireRemboursement(e.target.value)
                      }
                      placeholder="Ex: remboursement validé"
                      disabled={resteAssureur <= 0}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={handleEnregistrerRemboursement}
                    disabled={savingRemboursement || resteAssureur <= 0}
                  >
                    {savingRemboursement
                      ? "Enregistrement..."
                      : "Enregistrer remboursement"}
                  </Button>

                  {resteAssureur <= 0 ? (
                    <span className="text-sm text-green-700 self-center">
                      Le remboursement assureur est soldé.
                    </span>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
