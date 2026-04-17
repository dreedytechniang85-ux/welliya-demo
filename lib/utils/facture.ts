import jsPDF from "jspdf";

export const generateFacturePDF = ({
  patient,
  medecin,
  date,
  medicaments,
  total,
}: {
  patient: string;
  medecin: string;
  date: string;
  medicaments: any[];
  total: number;
}) => {
  const doc = new jsPDF();

  // 🔥 TITRE
  doc.setFontSize(18);
  doc.text("FACTURE PHARMACIE", 20, 20);

  // 🔹 Infos
  doc.setFontSize(12);
  doc.text(`Patient : ${patient}`, 20, 40);
  doc.text(`Médecin : ${medecin}`, 20, 50);
  doc.text(`Date : ${date}`, 20, 60);

  // 🔥 TABLE HEADER
  let y = 80;

  doc.text("Médicament", 20, y);
  doc.text("Qté", 100, y);
  doc.text("Prix", 120, y);
  doc.text("Total", 160, y);

  y += 10;

  // 🔥 CONTENU
  medicaments.forEach((m) => {
    const prix = m.prixUnitaire || 0;
    const qte = m.quantite || 1;
    const totalMed = prix * qte;

    doc.text(m.nom, 20, y);
    doc.text(String(qte), 100, y);
    doc.text(`${prix}`, 120, y);
    doc.text(`${totalMed}`, 160, y);

    y += 10;
  });

  // 🔥 TOTAL
  y += 10;
  doc.setFontSize(14);
  doc.text(`TOTAL : ${total} FCFA`, 20, y);

  // 🔥 SAVE
  doc.save("facture.pdf");
};
