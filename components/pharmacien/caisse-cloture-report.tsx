"use client";

import React from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Button } from "@/components/ui/button";

type MouvementItem = {
  $id?: string;
  id?: string;
  dateOperation: string;
  typeMouvement?: "encaissement" | "decaissement";
  libelle: string;
  patientNom?: string;
  assureId?: string;
  montant: number;
  modePaiement?: string;
  reference?: string;
  commentaire?: string;
};

type RapportClotureProps = {
  appName?: string;
  pharmacieNom?: string;
  sessionId?: string;
  dateOuverture?: string;
  dateCloture?: string;
  montantInitial: number;
  totalEncaisse: number;
  totalDecaisse: number;
  soldeTheorique: number;
  montantPhysiqueCloture?: number;
  ecartCaisse?: number;
  commentaireOuverture?: string;
  commentaireCloture?: string;
  mouvements?: MouvementItem[];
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

export function CaisseClotureReport({
  appName = "WELIYA",
  pharmacieNom = "Pharmacie",
  sessionId,
  dateOuverture,
  dateCloture,
  montantInitial,
  totalEncaisse,
  totalDecaisse,
  soldeTheorique,
  montantPhysiqueCloture,
  ecartCaisse,
  commentaireOuverture,
  commentaireCloture,
  mouvements = [],
}: RapportClotureProps) {
  const encaissements = mouvements.filter(
    (item) => item.typeMouvement === "encaissement",
  );
  const decaissements = mouvements.filter(
    (item) => item.typeMouvement === "decaissement",
  );

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = async () => {
    const target = document.getElementById("rapport-cloture-print");
    if (!target) return;

    const canvas = await html2canvas(target, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      windowWidth: target.scrollWidth,
      windowHeight: target.scrollHeight,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = margin;

    pdf.addImage(imgData, "PNG", margin, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - margin * 2;

    while (heightLeft > 0) {
      pdf.addPage();
      position = margin - (imgHeight - heightLeft);
      pdf.addImage(imgData, "PNG", margin, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - margin * 2;
    }

    pdf.save(`${sessionId || "rapport-cloture-caisse"}.pdf`);
  };

  const TableMouvements = ({
    title,
    items,
  }: {
    title: string;
    items: MouvementItem[];
  }) => (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>

      {items.length === 0 ? (
        <div className="rounded-lg border px-4 py-3 text-sm text-muted-foreground">
          Aucun mouvement.
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b bg-muted/30 text-left">
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Libellé</th>
                <th className="px-3 py-2 font-medium">Patient</th>
                <th className="px-3 py-2 font-medium">Montant</th>
                <th className="px-3 py-2 font-medium">Mode</th>
                <th className="px-3 py-2 font-medium">Référence</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const id = item.$id || item.id || index;

                return (
                  <tr key={id} className="border-b last:border-0">
                    <td className="px-3 py-2">
                      {formatDate(item.dateOperation)}
                    </td>
                    <td className="px-3 py-2">{item.libelle}</td>
                    <td className="px-3 py-2">
                      {item.patientNom || item.assureId || "-"}
                    </td>
                    <td className="px-3 py-2 font-medium">
                      {formatMontant(item.montant)}
                    </td>
                    <td className="px-3 py-2">
                      {labelModePaiement(item.modePaiement)}
                    </td>
                    <td className="px-3 py-2">{item.reference || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }

          #rapport-cloture-print,
          #rapport-cloture-print * {
            visibility: visible;
          }

          #rapport-cloture-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white;
            padding: 24px;
          }

          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="space-y-4">
        <div
          id="rapport-cloture-print"
          className="rounded-xl border bg-white shadow-sm"
        >
          <div className="border-b px-6 py-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xl font-bold tracking-wide">{appName}</p>
                <p className="text-sm text-muted-foreground">{pharmacieNom}</p>
              </div>

              <div className="text-right">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Rapport de clôture de caisse
                </p>
                <p className="text-sm font-semibold">{sessionId || "-"}</p>
              </div>
            </div>
          </div>

          <div className="px-6 py-5 space-y-6">
            <div className="grid gap-4 md:grid-cols-2 text-sm">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Date ouverture :</span>{" "}
                  {formatDate(dateOuverture)}
                </p>
                <p>
                  <span className="font-medium">Date clôture :</span>{" "}
                  {formatDate(dateCloture)}
                </p>
                <p>
                  <span className="font-medium">Commentaire ouverture :</span>{" "}
                  {commentaireOuverture || "-"}
                </p>
              </div>

              <div className="space-y-2">
                <p>
                  <span className="font-medium">Commentaire clôture :</span>{" "}
                  {commentaireCloture || "-"}
                </p>
                <p>
                  <span className="font-medium">Nombre d'opérations :</span>{" "}
                  {mouvements.length}
                </p>
              </div>
            </div>

            <div className="rounded-lg border">
              <div className="grid grid-cols-2 border-b bg-muted/30 px-4 py-3 text-sm font-medium">
                <span>Élément</span>
                <span className="text-right">Montant</span>
              </div>

              <div className="grid grid-cols-2 px-4 py-3 text-sm border-b">
                <span>Montant initial</span>
                <span className="text-right">
                  {formatMontant(montantInitial)}
                </span>
              </div>

              <div className="grid grid-cols-2 px-4 py-3 text-sm border-b">
                <span>Total encaissements</span>
                <span className="text-right">
                  {formatMontant(totalEncaisse)}
                </span>
              </div>

              <div className="grid grid-cols-2 px-4 py-3 text-sm border-b">
                <span>Total décaissements</span>
                <span className="text-right">
                  {formatMontant(totalDecaisse)}
                </span>
              </div>

              <div className="grid grid-cols-2 px-4 py-3 text-sm border-b bg-muted/20">
                <span className="font-medium">Solde théorique</span>
                <span className="text-right font-semibold">
                  {formatMontant(soldeTheorique)}
                </span>
              </div>

              <div className="grid grid-cols-2 px-4 py-3 text-sm border-b">
                <span>Montant physique clôture</span>
                <span className="text-right">
                  {formatMontant(montantPhysiqueCloture)}
                </span>
              </div>

              <div className="grid grid-cols-2 px-4 py-3 text-sm bg-muted/20">
                <span className="font-medium">Écart de caisse</span>
                <span className="text-right font-semibold">
                  {formatMontant(ecartCaisse)}
                </span>
              </div>
            </div>

            <TableMouvements title="Encaissements" items={encaissements} />
            <TableMouvements title="Décaissements" items={decaissements} />

            <div className="grid gap-6 md:grid-cols-2 pt-6">
              <div>
                <p className="text-xs text-muted-foreground mb-10">
                  Signature pharmacien
                </p>
                <div className="border-t w-48" />
              </div>

              <div className="md:text-right">
                <p className="text-xs text-muted-foreground mb-10">
                  Signature administration
                </p>
                <div className="border-t w-48 md:ml-auto" />
              </div>
            </div>
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            Imprimer le rapport
          </Button>

          <Button onClick={handleExportPdf}>Export PDF</Button>
        </div>
      </div>
    </>
  );
}
