"use client";

import { useEffect, useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getRapportClotureSession,
  getSessionsCaisseCloturees,
} from "@/lib/services/caisse.service";
import { CaisseClotureReport } from "@/components/pharmacien/caisse-cloture-report";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type SessionType = {
  $id?: string;
  id?: string;
  dateOuverture: string;
  dateCloture?: string;
  montantInitial: number;
  totalEncaisseTheorique?: number;
  totalDecaisseTheorique?: number;
  soldeTheorique?: number;
  montantPhysiqueCloture?: number;
  ecartCaisse?: number;
  commentaireOuverture?: string;
  commentaireCloture?: string;
  statut: "ouverte" | "cloturee";
};

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 16).replace("T", " ");
}

function toDateOnly(value?: string) {
  if (!value) return "";
  return value.slice(0, 10);
}

export default function HistoriqueCaissePage() {
  const { user } = useAuth();

  const [sessions, setSessions] = useState<SessionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [selectedRapport, setSelectedRapport] = useState<any | null>(null);

  const loadData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await getSessionsCaisseCloturees(
        user.organisationId || null,
      );
      setSessions(data as any[]);
    } catch (error) {
      console.error("Erreur chargement historique caisse :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    loadData();
  }, [user?.id]);

  const filteredSessions = useMemo(() => {
    const value = search.trim().toLowerCase();

    return sessions.filter((item: any) => {
      const id = String(item.$id || item.id || "").toLowerCase();
      const ouverture = String(item.dateOuverture || "").toLowerCase();
      const cloture = String(item.dateCloture || "").toLowerCase();
      const commentaire = String(item.commentaireCloture || "").toLowerCase();

      const matchTexte =
        !value ||
        id.includes(value) ||
        ouverture.includes(value) ||
        cloture.includes(value) ||
        commentaire.includes(value);

      const dateRef = toDateOnly(item.dateCloture || item.dateOuverture);

      const matchDateDebut = !dateDebut || dateRef >= dateDebut;
      const matchDateFin = !dateFin || dateRef <= dateFin;

      return matchTexte && matchDateDebut && matchDateFin;
    });
  }, [sessions, search, dateDebut, dateFin]);

  const resume = useMemo(() => {
    const nombreSessions = filteredSessions.length;

    const totalEncaissements = filteredSessions.reduce(
      (sum, item: any) => sum + (item.totalEncaisseTheorique || 0),
      0,
    );

    const totalDecaissements = filteredSessions.reduce(
      (sum, item: any) => sum + (item.totalDecaisseTheorique || 0),
      0,
    );

    const totalEcarts = filteredSessions.reduce(
      (sum, item: any) => sum + (item.ecartCaisse || 0),
      0,
    );

    return {
      nombreSessions,
      totalEncaissements,
      totalDecaissements,
      totalEcarts,
    };
  }, [filteredSessions]);

  const handleVoirRapport = async (sessionId: string) => {
    try {
      const rapport = await getRapportClotureSession(sessionId);
      setSelectedRapport(rapport);
    } catch (error) {
      console.error("Erreur chargement rapport clôture :", error);
      alert("Erreur lors du chargement du rapport");
    }
  };

  const resetFiltres = () => {
    setSearch("");
    setDateDebut("");
    setDateFin("");
  };

  const handleExportExcel = () => {
    const rows = filteredSessions.map((item: any) => ({
      Session: item.$id || item.id || "",
      "Date ouverture": formatDate(item.dateOuverture),
      "Date clôture": formatDate(item.dateCloture),
      "Montant initial": item.montantInitial || 0,
      "Total encaissements": item.totalEncaisseTheorique || 0,
      "Total décaissements": item.totalDecaisseTheorique || 0,
      "Solde théorique": item.soldeTheorique || 0,
      "Montant physique": item.montantPhysiqueCloture || 0,
      Écart: item.ecartCaisse || 0,
      "Commentaire ouverture": item.commentaireOuverture || "",
      "Commentaire clôture": item.commentaireCloture || "",
      Statut: item.statut || "",
    }));

    const summaryRows = [
      { Indicateur: "Nombre de sessions", Valeur: resume.nombreSessions },
      { Indicateur: "Total encaissements", Valeur: resume.totalEncaissements },
      { Indicateur: "Total décaissements", Valeur: resume.totalDecaissements },
      { Indicateur: "Total écarts", Valeur: resume.totalEcarts },
    ];

    const wb = XLSX.utils.book_new();

    const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
    const wsData = XLSX.utils.json_to_sheet(rows);

    XLSX.utils.book_append_sheet(wb, wsSummary, "Résumé");
    XLSX.utils.book_append_sheet(wb, wsData, "Sessions");

    const suffixePeriode =
      dateDebut || dateFin
        ? `_${dateDebut || "debut"}_${dateFin || "fin"}`
        : "";

    XLSX.writeFile(wb, `historique_caisse${suffixePeriode}.xlsx`);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF("l", "mm", "a4");

    doc.setFontSize(16);
    doc.text("Historique des sessions de caisse", 14, 15);

    doc.setFontSize(10);
    doc.text(
      `Période: ${dateDebut || "-"} au ${dateFin || "-"} | Sessions: ${resume.nombreSessions}`,
      14,
      22,
    );

    doc.text(
      `Encaissements: ${resume.totalEncaissements} F | Décaissements: ${resume.totalDecaissements} F | Écarts: ${resume.totalEcarts} F`,
      14,
      28,
    );

    autoTable(doc, {
      startY: 34,
      head: [
        [
          "Session",
          "Ouverture",
          "Clôture",
          "Montant initial",
          "Encaissements",
          "Décaissements",
          "Solde théorique",
          "Montant physique",
          "Écart",
          "Statut",
        ],
      ],
      body: filteredSessions.map((item: any) => [
        item.$id || item.id || "",
        formatDate(item.dateOuverture),
        formatDate(item.dateCloture),
        String(item.montantInitial || 0),
        String(item.totalEncaisseTheorique || 0),
        String(item.totalDecaisseTheorique || 0),
        String(item.soldeTheorique || 0),
        String(item.montantPhysiqueCloture || 0),
        String(item.ecartCaisse || 0),
        item.statut || "",
      ]),
      styles: {
        fontSize: 8,
      },
      headStyles: {
        fillColor: [230, 230, 230],
        textColor: [20, 20, 20],
      },
    });

    const suffixePeriode =
      dateDebut || dateFin
        ? `_${dateDebut || "debut"}_${dateFin || "fin"}`
        : "";

    doc.save(`historique_caisse${suffixePeriode}.pdf`);
  };

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Historique des caisses</h1>
          <p className="text-muted-foreground">
            Consultation des sessions clôturées et impression des rapports
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Recherche</label>
                <Input
                  placeholder="Session, date, commentaire..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date début</label>
                <Input
                  type="date"
                  value={dateDebut}
                  onChange={(e) => setDateDebut(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date fin</label>
                <Input
                  type="date"
                  value={dateFin}
                  onChange={(e) => setDateFin(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={resetFiltres}>
                Réinitialiser
              </Button>

              <Button variant="outline" onClick={handleExportExcel}>
                Export Excel
              </Button>

              <Button onClick={handleExportPdf}>Export PDF</Button>

              <div className="text-sm text-muted-foreground self-center">
                {filteredSessions.length} session(s) trouvée(s)
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                Nombre de sessions
              </p>
              <p className="text-2xl font-bold">{resume.nombreSessions}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                Total encaissements
              </p>
              <p className="text-2xl font-bold">
                {formatMontant(resume.totalEncaissements)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                Total décaissements
              </p>
              <p className="text-2xl font-bold">
                {formatMontant(resume.totalDecaissements)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">Total écarts</p>
              <p className="text-2xl font-bold">
                {formatMontant(resume.totalEcarts)}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sessions clôturées</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : filteredSessions.length === 0 ? (
              <p className="text-muted-foreground">
                Aucune session clôturée trouvée.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-3 pr-4 font-medium">Session</th>
                      <th className="py-3 pr-4 font-medium">Ouverture</th>
                      <th className="py-3 pr-4 font-medium">Clôture</th>
                      <th className="py-3 pr-4 font-medium">Solde théorique</th>
                      <th className="py-3 pr-4 font-medium">
                        Montant physique
                      </th>
                      <th className="py-3 pr-4 font-medium">Écart</th>
                      <th className="py-3 pr-4 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSessions.map((item: any, index: number) => {
                      const id = item.$id || item.id || index;

                      return (
                        <tr key={id} className="border-b">
                          <td className="py-3 pr-4 font-medium">{id}</td>
                          <td className="py-3 pr-4">
                            {formatDate(item.dateOuverture)}
                          </td>
                          <td className="py-3 pr-4">
                            {formatDate(item.dateCloture)}
                          </td>
                          <td className="py-3 pr-4">
                            {formatMontant(item.soldeTheorique)}
                          </td>
                          <td className="py-3 pr-4">
                            {formatMontant(item.montantPhysiqueCloture)}
                          </td>
                          <td className="py-3 pr-4 font-medium">
                            {formatMontant(item.ecartCaisse)}
                          </td>
                          <td className="py-3 pr-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleVoirRapport(id)}
                            >
                              Voir rapport
                            </Button>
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

        {selectedRapport ? (
          <Card>
            <CardHeader>
              <CardTitle>Rapport de clôture</CardTitle>
            </CardHeader>
            <CardContent>
              <CaisseClotureReport
                appName="WELIYA"
                pharmacieNom="Pharmacie Welliya"
                sessionId={
                  (selectedRapport.session as any).$id ||
                  (selectedRapport.session as any).id
                }
                dateOuverture={selectedRapport.session.dateOuverture}
                dateCloture={selectedRapport.session.dateCloture}
                montantInitial={selectedRapport.session.montantInitial || 0}
                totalEncaisse={selectedRapport.totalEncaisse || 0}
                totalDecaisse={selectedRapport.totalDecaisse || 0}
                soldeTheorique={selectedRapport.soldeTheorique || 0}
                montantPhysiqueCloture={
                  selectedRapport.session.montantPhysiqueCloture || 0
                }
                ecartCaisse={selectedRapport.session.ecartCaisse || 0}
                commentaireOuverture={
                  selectedRapport.session.commentaireOuverture
                }
                commentaireCloture={selectedRapport.session.commentaireCloture}
                mouvements={selectedRapport.journal || []}
              />
            </CardContent>
          </Card>
        ) : null}
      </div>
    </ProtectedRoute>
  );
}
