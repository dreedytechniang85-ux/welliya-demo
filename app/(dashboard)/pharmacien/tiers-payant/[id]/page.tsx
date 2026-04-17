"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import {
  getFactureTiersPayantById,
  getPriseEnChargeByFactureId,
  getReglementsByFactureId,
  enregistrerReglementPatient,
} from "@/lib/services/tiers-payant.service";
import { getSessionCaisseOuverte } from "@/lib/services/caisse.service";
import type {
  FactureTiersPayant,
  PriseEnCharge,
  ReglementTiersPayant,
  TypePayeur,
  ModeReglement,
} from "@/types";
import { PatientReceiptCard } from "@/components/pharmacien/patient-receipt-card";

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
}

function getDocId(doc: { $id?: string; id?: string }) {
  return doc.$id || doc.id || "";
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

function labelPayeur(payeur?: string) {
  switch (payeur) {
    case "patient":
      return "Patient";
    case "assureur":
      return "Assureur";
    default:
      return payeur || "-";
  }
}

function labelModePaiement(mode?: string) {
  switch (mode) {
    case "especes":
      return "Espèces";
    case "wave":
      return "Wave";
    case "orange_money":
      return "Orange Money";
    case "free_money":
      return "Free Money";
    case "virement":
      return "Virement";
    case "cheque":
      return "Chèque";
    default:
      return mode || "-";
  }
}

export default function DetailTiersPayantPharmacienPage() {
  const { user } = useAuth();
  const params = useParams();

  const factureId = String(params?.id || "");

  const [facture, setFacture] = useState<FactureTiersPayant | null>(null);
  const [priseEnCharge, setPriseEnCharge] = useState<PriseEnCharge | null>(
    null,
  );
  const [reglements, setReglements] = useState<ReglementTiersPayant[]>([]);
  const [sessionCaisse, setSessionCaisse] = useState<any>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [payeur, setPayeur] = useState<TypePayeur>("patient");
  const [montant, setMontant] = useState("");
  const [modePaiement, setModePaiement] = useState<ModeReglement>("especes");
  const [reference, setReference] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [savingReglement, setSavingReglement] = useState(false);

  const loadData = async () => {
    if (!factureId || !user?.id) return;

    try {
      setLoading(true);
      setError("");

      const [factureData, reglementsData, session] = await Promise.all([
        getFactureTiersPayantById(factureId),
        getReglementsByFactureId(factureId),
        getSessionCaisseOuverte({
          organisationId: user.organisationId || null,
          utilisateurId: user.id,
        }),
      ]);

      setFacture(factureData);
      setReglements(reglementsData);
      setSessionCaisse(session);

      const factureDocId = getDocId(factureData as any);
      if (factureDocId) {
        const pecData = await getPriseEnChargeByFactureId(factureDocId);
        setPriseEnCharge(pecData);
      } else {
        setPriseEnCharge(null);
      }
    } catch (err) {
      console.error("Erreur chargement détail tiers payant :", err);
      setError("Impossible de charger le détail du dossier tiers payant");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id || !factureId) return;
    loadData();
  }, [user?.id, factureId]);

  const calculs = useMemo(() => {
    const totalPayePatient = reglements
      .filter((item) => item.payeur === "patient")
      .reduce((sum, item) => sum + (item.montant || 0), 0);

    const totalPayeAssureur = reglements
      .filter((item) => item.payeur === "assureur")
      .reduce((sum, item) => sum + (item.montant || 0), 0);

    const montantPatient = facture?.montantPatient || 0;
    const montantCouvert = facture?.montantCouvert || 0;

    const restePatient = Math.max(0, montantPatient - totalPayePatient);
    const resteAssureur = Math.max(0, montantCouvert - totalPayeAssureur);

    return {
      totalPayePatient,
      totalPayeAssureur,
      restePatient,
      resteAssureur,
    };
  }, [facture, reglements]);

  const dernierReglementPatient = useMemo(() => {
    return reglements.find((item) => item.payeur === "patient") || null;
  }, [reglements]);

  const ouvrirFormulaire = (typePayeur: TypePayeur) => {
    setPayeur(typePayeur);
    setMontant("");
    setModePaiement("especes");
    setReference("");
    setCommentaire("");
    setShowForm(true);
  };

  const handleSaveReglement = async () => {
    if (!user?.id || !facture) return;

    const montantNumber = Number(montant);

    if (!montant || Number.isNaN(montantNumber) || montantNumber <= 0) {
      alert("Veuillez saisir un montant valide");
      return;
    }

    try {
      setSavingReglement(true);

      if (payeur === "patient") {
        if (!sessionCaisse) {
          alert(
            "Aucune caisse ouverte. Ouvrez une session de caisse avant d'enregistrer un paiement patient.",
          );
          return;
        }

        await enregistrerReglementPatient({
          factureId: getDocId(facture),
          sessionCaisseId: getDocId(sessionCaisse),
          utilisateurId: user.id,
          montant: montantNumber,
          modePaiement,
          reference: reference.trim(),
          commentaire: commentaire.trim(),
        });
      } else {
        alert(
          "Le règlement assureur n'est pas encore finalisé dans ce flux. Nous sécurisons d'abord le paiement patient.",
        );
        return;
      }

      alert("✅ Règlement enregistré avec succès");
      setShowForm(false);
      await loadData();
    } catch (err) {
      console.error("Erreur enregistrement règlement :", err);

      const message =
        err instanceof Error
          ? err.message
          : "Erreur lors de l'enregistrement du règlement";

      alert(message);
    } finally {
      setSavingReglement(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Détail tiers payant</h1>
            <p className="text-muted-foreground">
              Facture, prise en charge et historique des règlements
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={() => ouvrirFormulaire("patient")}
              disabled={!facture || calculs.restePatient <= 0}
            >
              Enregistrer règlement patient
            </Button>

            <Button variant="outline" disabled>
              Règlement assureur bientôt disponible
            </Button>

            <Link href="/pharmacien/tiers-payant">
              <Button variant="outline">Retour</Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : !facture ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Facture introuvable.
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">Reste patient</p>
                  <p className="text-2xl font-bold">
                    {formatMontant(calculs.restePatient)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">
                    Reste assureur
                  </p>
                  <p className="text-2xl font-bold">
                    {formatMontant(calculs.resteAssureur)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">
                    Déjà payé patient
                  </p>
                  <p className="text-2xl font-bold">
                    {formatMontant(calculs.totalPayePatient)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">
                    Déjà payé assureur
                  </p>
                  <p className="text-2xl font-bold">
                    {formatMontant(calculs.totalPayeAssureur)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {showForm && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    Nouveau règlement{" "}
                    {payeur === "patient" ? "patient" : "assureur"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!sessionCaisse && payeur === "patient" ? (
                    <p className="text-sm text-red-600">
                      Aucune caisse ouverte. Ouvrez une caisse avant de valider
                      ce règlement.
                    </p>
                  ) : null}

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Montant</label>
                      <Input
                        type="number"
                        value={montant}
                        onChange={(e) => setMontant(e.target.value)}
                        placeholder="Ex: 5000"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Mode de paiement
                      </label>
                      <select
                        className="w-full border rounded-md px-3 py-2 bg-background"
                        value={modePaiement}
                        onChange={(e) =>
                          setModePaiement(e.target.value as ModeReglement)
                        }
                      >
                        <option value="especes">Espèces</option>
                        <option value="wave">Wave</option>
                        <option value="orange_money">Orange Money</option>
                        <option value="free_money">Free Money</option>
                        <option value="virement">Virement</option>
                        <option value="cheque">Chèque</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Référence</label>
                      <Input
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                        placeholder="Ex: TRX-12345"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Commentaire</label>
                      <Input
                        value={commentaire}
                        onChange={(e) => setCommentaire(e.target.value)}
                        placeholder="Ex: Règlement partiel"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={() => setShowForm(false)}
                      disabled={savingReglement}
                    >
                      Annuler
                    </Button>

                    <Button
                      onClick={handleSaveReglement}
                      disabled={
                        savingReglement ||
                        (payeur === "patient" && !sessionCaisse)
                      }
                    >
                      {savingReglement
                        ? "Enregistrement..."
                        : "Valider le règlement"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Détail facture</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Patient :</span>{" "}
                    {facture.patientNom || facture.assureId}
                  </p>
                  <p>
                    <span className="font-medium">Ordonnance :</span>{" "}
                    {facture.ordonnanceId}
                  </p>
                  <p>
                    <span className="font-medium">Contrat :</span>{" "}
                    {facture.contratId || "-"}
                  </p>
                  <p>
                    <span className="font-medium">Assureur :</span>{" "}
                    {facture.assureurId || "-"}
                  </p>
                  <p>
                    <span className="font-medium">Date création :</span>{" "}
                    {formatDate(facture.dateCreation)}
                  </p>
                </div>

                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Montant total :</span>{" "}
                    {formatMontant(facture.montantTotal)}
                  </p>
                  <p>
                    <span className="font-medium">Taux couverture :</span>{" "}
                    {facture.tauxCouverture || 0} %
                  </p>
                  <p>
                    <span className="font-medium">Montant couvert :</span>{" "}
                    {formatMontant(facture.montantCouvert)}
                  </p>
                  <p>
                    <span className="font-medium">Montant patient :</span>{" "}
                    {formatMontant(facture.montantPatient)}
                  </p>
                  <p>
                    <span className="font-medium">Statut facture :</span>{" "}
                    <span
                      className={`text-xs px-2 py-1 rounded ${getFactureBadgeClass(
                        facture.statut,
                      )}`}
                    >
                      {labelStatutFacture(facture.statut)}
                    </span>
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Détail prise en charge</CardTitle>
              </CardHeader>
              <CardContent>
                {!priseEnCharge ? (
                  <p className="text-sm text-muted-foreground">
                    Aucune prise en charge associée à cette facture.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 text-sm">
                    <div className="space-y-2">
                      <p>
                        <span className="font-medium">Assureur :</span>{" "}
                        {priseEnCharge.assureurId}
                      </p>
                      <p>
                        <span className="font-medium">Contrat :</span>{" "}
                        {priseEnCharge.contratId || "-"}
                      </p>
                      <p>
                        <span className="font-medium">Taux couverture :</span>{" "}
                        {priseEnCharge.tauxCouverture || 0} %
                      </p>
                      <p>
                        <span className="font-medium">Montant demandé :</span>{" "}
                        {formatMontant(priseEnCharge.montantDemande)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p>
                        <span className="font-medium">Montant validé :</span>{" "}
                        {formatMontant(priseEnCharge.montantValide)}
                      </p>
                      <p>
                        <span className="font-medium">Montant rejeté :</span>{" "}
                        {formatMontant(priseEnCharge.montantRejete)}
                      </p>
                      <p>
                        <span className="font-medium">Date création :</span>{" "}
                        {formatDate(priseEnCharge.dateCreation)}
                      </p>
                      <p>
                        <span className="font-medium">Statut :</span>{" "}
                        <span
                          className={`text-xs px-2 py-1 rounded ${getPECBadgeClass(
                            priseEnCharge.statut,
                          )}`}
                        >
                          {labelStatutPEC(priseEnCharge.statut)}
                        </span>
                      </p>

                      {priseEnCharge.commentaire ? (
                        <p>
                          <span className="font-medium">Commentaire :</span>{" "}
                          {priseEnCharge.commentaire}
                        </p>
                      ) : null}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reçu patient</CardTitle>
              </CardHeader>
              <CardContent>
                {!dernierReglementPatient ? (
                  <p className="text-sm text-muted-foreground">
                    Aucun paiement patient enregistré.
                  </p>
                ) : (
                  <PatientReceiptCard
                    appName="WELIYA"
                    pharmacieNom="Pharmacie Welliya"
                    patientNom={facture?.patientNom}
                    assureId={facture?.assureId}
                    ordonnanceId={facture?.ordonnanceId}
                    factureId={(facture as any)?.$id || facture?.id}
                    montantPaye={dernierReglementPatient.montant || 0}
                    modePaiement={dernierReglementPatient.modePaiement}
                    reference={dernierReglementPatient.reference}
                    datePaiement={dernierReglementPatient.datePaiement}
                    soldeRestant={calculs.restePatient}
                    commentaire={dernierReglementPatient.commentaire}
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historique des règlements</CardTitle>
              </CardHeader>
              <CardContent>
                {reglements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucun règlement enregistré.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b text-left">
                          <th className="py-3 pr-4 font-medium">Date</th>
                          <th className="py-3 pr-4 font-medium">Payeur</th>
                          <th className="py-3 pr-4 font-medium">Montant</th>
                          <th className="py-3 pr-4 font-medium">Mode</th>
                          <th className="py-3 pr-4 font-medium">Référence</th>
                          <th className="py-3 pr-4 font-medium">Commentaire</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reglements.map((item, index) => {
                          const rowId = (item as any).$id || item.id || index;

                          return (
                            <tr key={rowId} className="border-b">
                              <td className="py-3 pr-4">
                                {formatDate(item.datePaiement)}
                              </td>
                              <td className="py-3 pr-4">
                                {labelPayeur(item.payeur)}
                              </td>
                              <td className="py-3 pr-4">
                                {formatMontant(item.montant)}
                              </td>
                              <td className="py-3 pr-4">
                                {labelModePaiement(item.modePaiement)}
                              </td>
                              <td className="py-3 pr-4">
                                {item.reference || "-"}
                              </td>
                              <td className="py-3 pr-4">
                                {item.commentaire || "-"}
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
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
