"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  cloturerSessionCaisse,
  getJournalCaisseBySession,
  getSessionCaisseOuverte,
  ouvrirSessionCaisse,
  recalculerSessionCaisse,
  enregistrerDecaissementCaisse,
} from "@/lib/services/caisse.service";

type SessionCaisseType = {
  $id?: string;
  id?: string;
  montantInitial: number;
  totalEncaisseTheorique?: number;
  totalDecaisseTheorique?: number;
  soldeTheorique?: number;
  montantPhysiqueCloture?: number;
  ecartCaisse?: number;
  dateOuverture: string;
  dateCloture?: string;
  statut: "ouverte" | "cloturee";
  commentaireOuverture?: string;
  commentaireCloture?: string;
};

type JournalItem = {
  $id?: string;
  id?: string;
  dateOperation: string;
  libelle: string;
  patientNom?: string;
  assureId?: string;
  montant: number;
  modePaiement?: string;
  reference?: string;
  typeMouvement?: "encaissement" | "decaissement";
};

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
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

function getDocId(doc: { $id?: string; id?: string }) {
  return doc.$id || doc.id || "";
}

export default function PharmacienCaissePage() {
  const { user } = useAuth();

  const [session, setSession] = useState<SessionCaisseType | null>(null);
  const [journal, setJournal] = useState<JournalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [montantInitial, setMontantInitial] = useState("");
  const [commentaireOuverture, setCommentaireOuverture] = useState("");
  const [montantPhysique, setMontantPhysique] = useState("");
  const [commentaireCloture, setCommentaireCloture] = useState("");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const [showDecaissementForm, setShowDecaissementForm] = useState(false);
  const [libelleDecaissement, setLibelleDecaissement] = useState("");
  const [montantDecaissement, setMontantDecaissement] = useState("");
  const [modeDecaissement, setModeDecaissement] = useState("especes");
  const [referenceDecaissement, setReferenceDecaissement] = useState("");
  const [commentaireDecaissement, setCommentaireDecaissement] = useState("");

  const loadData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError("");

      const sessionOuverte = await getSessionCaisseOuverte({
        organisationId: user.organisationId || null,
        utilisateurId: user.id,
      });

      if (!sessionOuverte) {
        setSession(null);
        setJournal([]);
        return;
      }

      const sessionId = getDocId(sessionOuverte as any);
      const sessionMaj = await recalculerSessionCaisse(sessionId);

      let journalData: JournalItem[] = [];
      try {
        journalData = (await getJournalCaisseBySession(sessionId)) as any[];
      } catch (journalError) {
        console.error("Erreur chargement journal caisse :", journalError);
        setError(
          "La session est ouverte, mais le journal n'a pas pu être chargé. Vérifiez le schéma Appwrite de journaux-caisse.",
        );
      }

      setSession(sessionMaj as any);
      setJournal(journalData);
    } catch (err) {
      console.error("Erreur chargement caisse :", err);
      setError("Impossible de charger la caisse");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    loadData();
  }, [user?.id]);

  const filteredJournal = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return journal;

    return journal.filter((item) => {
      const patient = String(item.patientNom || "").toLowerCase();
      const reference = String(item.reference || "").toLowerCase();
      const libelle = String(item.libelle || "").toLowerCase();
      const mode = String(item.modePaiement || "").toLowerCase();
      const type = String(item.typeMouvement || "").toLowerCase();

      return (
        patient.includes(value) ||
        reference.includes(value) ||
        libelle.includes(value) ||
        mode.includes(value) ||
        type.includes(value)
      );
    });
  }, [journal, search]);

  const handleOpenCaisse = async () => {
    if (!user?.id) return;

    const montant = Number(montantInitial);

    if (!montantInitial || Number.isNaN(montant) || montant < 0) {
      alert("Veuillez saisir un montant initial valide");
      return;
    }

    try {
      setSaving(true);

      await ouvrirSessionCaisse({
        organisationId: user.organisationId || null,
        utilisateurId: user.id,
        montantInitial: montant,
        commentaireOuverture: commentaireOuverture.trim(),
      });

      alert("✅ Caisse ouverte avec succès");
      setMontantInitial("");
      setCommentaireOuverture("");
      await loadData();
    } catch (err) {
      console.error("Erreur ouverture caisse :", err);

      const message =
        err instanceof Error
          ? err.message
          : "Erreur lors de l'ouverture de caisse";

      alert(message);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleCloseCaisse = async () => {
    if (!session) return;

    const montant = Number(montantPhysique);
    const sessionId = getDocId(session);

    if (!montantPhysique || Number.isNaN(montant) || montant < 0) {
      alert("Veuillez saisir un montant physique valide");
      return;
    }

    try {
      setSaving(true);

      await cloturerSessionCaisse({
        sessionCaisseId: sessionId,
        montantPhysiqueCloture: montant,
        commentaireCloture: commentaireCloture.trim(),
      });

      alert("✅ Caisse clôturée avec succès");
      setMontantPhysique("");
      setCommentaireCloture("");
      setShowDecaissementForm(false);
      await loadData();
    } catch (err) {
      console.error("Erreur clôture caisse :", err);
      alert(
        err instanceof Error
          ? err.message
          : "Erreur lors de la clôture de caisse",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDecaissement = async () => {
    if (!user?.id || !session) return;

    const montant = Number(montantDecaissement);
    const sessionId = getDocId(session);

    if (!libelleDecaissement.trim()) {
      alert("Veuillez saisir un libellé");
      return;
    }

    if (!montantDecaissement || Number.isNaN(montant) || montant <= 0) {
      alert("Veuillez saisir un montant valide");
      return;
    }

    try {
      setSaving(true);

      await enregistrerDecaissementCaisse({
        organisationId: user.organisationId || null,
        utilisateurId: user.id,
        sessionCaisseId: sessionId,
        montant,
        libelle: libelleDecaissement.trim(),
        modePaiement: modeDecaissement,
        reference: referenceDecaissement.trim(),
        commentaire: commentaireDecaissement.trim(),
      });

      alert("✅ Décaissement enregistré avec succès");

      setLibelleDecaissement("");
      setMontantDecaissement("");
      setModeDecaissement("especes");
      setReferenceDecaissement("");
      setCommentaireDecaissement("");
      setShowDecaissementForm(false);

      await loadData();
    } catch (err) {
      console.error("Erreur décaissement caisse :", err);
      alert(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'enregistrement du décaissement",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Caisse pharmacie</h1>
            <p className="text-muted-foreground">
              Ouverture, suivi et clôture de caisse
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={loadData} disabled={loading}>
              {loading ? "Actualisation..." : "Actualiser"}
            </Button>

            {session ? (
              <Link href="/pharmacien/point-de-vente">
                <Button>Aller au point de vente</Button>
              </Link>
            ) : null}
          </div>
        </div>

        {error ? (
          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-red-600">{error}</p>
            </CardContent>
          </Card>
        ) : null}

        {loading ? (
          <p>Chargement...</p>
        ) : !session ? (
          <Card>
            <CardHeader>
              <CardTitle>Ouvrir la caisse</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Montant initial</label>
                  <Input
                    type="number"
                    value={montantInitial}
                    onChange={(e) => setMontantInitial(e.target.value)}
                    placeholder="Ex: 10000"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Commentaire ouverture
                  </label>
                  <Input
                    value={commentaireOuverture}
                    onChange={(e) => setCommentaireOuverture(e.target.value)}
                    placeholder="Ex: Fonds de caisse du matin"
                  />
                </div>
              </div>

              <div>
                <Button onClick={handleOpenCaisse} disabled={saving}>
                  {saving ? "Ouverture..." : "Ouvrir la caisse"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-green-700 font-medium">
                  Une session de caisse est déjà ouverte pour cet utilisateur.
                </p>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">
                    Montant initial
                  </p>
                  <p className="text-2xl font-bold">
                    {formatMontant(session.montantInitial)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">Encaissements</p>
                  <p className="text-2xl font-bold">
                    {formatMontant(session.totalEncaisseTheorique)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">Décaissements</p>
                  <p className="text-2xl font-bold">
                    {formatMontant(session.totalDecaisseTheorique)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-4">
                  <p className="text-sm text-muted-foreground">
                    Solde théorique
                  </p>
                  <p className="text-2xl font-bold">
                    {formatMontant(session.soldeTheorique)}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Session ouverte</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 text-sm">
                <div className="space-y-2">
                  <p>
                    <span className="font-medium">Date ouverture :</span>{" "}
                    {formatDate(session.dateOuverture)}
                  </p>
                  <p>
                    <span className="font-medium">Statut :</span>{" "}
                    {session.statut}
                  </p>
                  <p>
                    <span className="font-medium">Commentaire :</span>{" "}
                    {session.commentaireOuverture || "-"}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Montant physique clôture
                  </label>
                  <Input
                    type="number"
                    value={montantPhysique}
                    onChange={(e) => setMontantPhysique(e.target.value)}
                    placeholder="Ex: 25000"
                  />

                  <label className="text-sm font-medium">
                    Commentaire clôture
                  </label>
                  <Input
                    value={commentaireCloture}
                    onChange={(e) => setCommentaireCloture(e.target.value)}
                    placeholder="Ex: RAS"
                  />

                  <div className="pt-2 flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      onClick={() =>
                        setShowDecaissementForm(!showDecaissementForm)
                      }
                      disabled={saving}
                    >
                      {showDecaissementForm
                        ? "Fermer le formulaire"
                        : "Nouveau décaissement"}
                    </Button>

                    <Button onClick={handleCloseCaisse} disabled={saving}>
                      {saving ? "Clôture..." : "Clôturer la caisse"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {showDecaissementForm ? (
              <Card>
                <CardHeader>
                  <CardTitle>Enregistrer un décaissement</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Libellé</label>
                      <Input
                        value={libelleDecaissement}
                        onChange={(e) => setLibelleDecaissement(e.target.value)}
                        placeholder="Ex: Achat urgent / Fournitures / Transport"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Montant</label>
                      <Input
                        type="number"
                        value={montantDecaissement}
                        onChange={(e) => setMontantDecaissement(e.target.value)}
                        placeholder="Ex: 2500"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Mode de paiement
                      </label>
                      <select
                        className="w-full border rounded-md px-3 py-2 bg-background"
                        value={modeDecaissement}
                        onChange={(e) => setModeDecaissement(e.target.value)}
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
                        value={referenceDecaissement}
                        onChange={(e) =>
                          setReferenceDecaissement(e.target.value)
                        }
                        placeholder="Ex: DEC-001"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-medium">Commentaire</label>
                      <Input
                        value={commentaireDecaissement}
                        onChange={(e) =>
                          setCommentaireDecaissement(e.target.value)
                        }
                        placeholder="Ex: Achat urgent de fournitures"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowDecaissementForm(false)}
                      disabled={saving}
                    >
                      Annuler
                    </Button>

                    <Button onClick={handleSaveDecaissement} disabled={saving}>
                      {saving ? "Enregistrement..." : "Valider le décaissement"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Recherche</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Rechercher par patient, référence, libellé, mode..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Journal de la session</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredJournal.length === 0 ? (
                  <p className="text-muted-foreground">
                    Aucun mouvement enregistré.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="border-b text-left">
                          <th className="py-3 pr-4 font-medium">Date</th>
                          <th className="py-3 pr-4 font-medium">Type</th>
                          <th className="py-3 pr-4 font-medium">Libellé</th>
                          <th className="py-3 pr-4 font-medium">Patient</th>
                          <th className="py-3 pr-4 font-medium">Montant</th>
                          <th className="py-3 pr-4 font-medium">Mode</th>
                          <th className="py-3 pr-4 font-medium">Référence</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredJournal.map((item, index) => {
                          const id = (item as any).$id || item.id || index;

                          return (
                            <tr key={id} className="border-b">
                              <td className="py-3 pr-4">
                                {formatDate(item.dateOperation)}
                              </td>
                              <td className="py-3 pr-4">
                                {item.typeMouvement === "decaissement"
                                  ? "Décaissement"
                                  : "Encaissement"}
                              </td>
                              <td className="py-3 pr-4">{item.libelle}</td>
                              <td className="py-3 pr-4">
                                {item.patientNom || item.assureId || "-"}
                              </td>
                              <td className="py-3 pr-4 font-medium">
                                {formatMontant(item.montant)}
                              </td>
                              <td className="py-3 pr-4">
                                {labelModePaiement(item.modePaiement)}
                              </td>
                              <td className="py-3 pr-4">
                                {item.reference || "-"}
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
