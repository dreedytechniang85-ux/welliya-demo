"use client";

import React from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Button } from "@/components/ui/button";

type PatientReceiptCardProps = {
  appName?: string;
  pharmacieNom?: string;
  numeroRecu?: string;
  patientNom?: string;
  assureId?: string;
  ordonnanceId?: string;
  factureId?: string;
  montantPaye: number;
  modePaiement?: string;
  reference?: string;
  datePaiement?: string;
  soldeRestant?: number;
  commentaire?: string;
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

export function PatientReceiptCard({
  appName = "WELIYA",
  pharmacieNom = "Pharmacie",
  numeroRecu,
  patientNom,
  assureId,
  ordonnanceId,
  factureId,
  montantPaye,
  modePaiement,
  reference,
  datePaiement,
  soldeRestant,
  commentaire,
}: PatientReceiptCardProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = async () => {
    const target = document.getElementById("patient-receipt-print");
    if (!target) return;

    const canvas = await html2canvas(target, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgWidth = pageWidth - 20;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
    pdf.save(`${numeroRecu || "recu-paiement"}.pdf`);
  };

  return (
    <>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }

          #patient-receipt-print,
          #patient-receipt-print * {
            visibility: visible;
          }

          #patient-receipt-print {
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
          id="patient-receipt-print"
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
                  Reçu de paiement
                </p>
                <p className="text-sm font-semibold">{numeroRecu || "-"}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(datePaiement)}
                </p>
              </div>
            </div>
          </div>

          <div className="px-6 py-5 space-y-5">
            <div className="grid gap-4 md:grid-cols-2 text-sm">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Patient :</span>{" "}
                  {patientNom || assureId || "-"}
                </p>
                <p>
                  <span className="font-medium">Assuré :</span>{" "}
                  {assureId || "-"}
                </p>
                <p>
                  <span className="font-medium">Ordonnance :</span>{" "}
                  {ordonnanceId || "-"}
                </p>
              </div>

              <div className="space-y-2">
                <p>
                  <span className="font-medium">Facture :</span>{" "}
                  {factureId || "-"}
                </p>
                <p>
                  <span className="font-medium">Référence :</span>{" "}
                  {reference || "-"}
                </p>
                <p>
                  <span className="font-medium">Mode de paiement :</span>{" "}
                  {labelModePaiement(modePaiement)}
                </p>
              </div>
            </div>

            <div className="rounded-lg border">
              <div className="grid grid-cols-2 border-b bg-muted/30 px-4 py-3 text-sm font-medium">
                <span>Désignation</span>
                <span className="text-right">Montant</span>
              </div>

              <div className="grid grid-cols-2 px-4 py-3 text-sm">
                <span>Paiement patient</span>
                <span className="text-right font-semibold">
                  {formatMontant(montantPaye)}
                </span>
              </div>

              <div className="grid grid-cols-2 border-t bg-muted/20 px-4 py-3 text-sm">
                <span className="font-medium">Solde restant</span>
                <span className="text-right font-semibold">
                  {formatMontant(soldeRestant)}
                </span>
              </div>
            </div>

            {commentaire ? (
              <div className="rounded-lg border bg-muted/20 px-4 py-3 text-sm">
                <span className="font-medium">Commentaire :</span> {commentaire}
              </div>
            ) : null}

            <div className="grid gap-6 md:grid-cols-2 pt-6">
              <div>
                <p className="text-xs text-muted-foreground mb-10">
                  Signature / Cachet pharmacie
                </p>
                <div className="border-t w-48" />
              </div>

              <div className="md:text-right">
                <p className="text-xs text-muted-foreground mb-10">
                  Signature patient
                </p>
                <div className="border-t w-48 md:ml-auto" />
              </div>
            </div>
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <Button variant="outline" onClick={handlePrint}>
            Imprimer le reçu
          </Button>

          <Button onClick={handleExportPdf}>Export PDF</Button>
        </div>
      </div>
    </>
  );
}
