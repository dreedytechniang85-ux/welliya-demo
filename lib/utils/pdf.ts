import jsPDF from "jspdf";

export function generateOrdonnancePDF(data: any) {
  const doc = new jsPDF();

  doc.text("ORDONNANCE MEDICALE", 20, 20);

  doc.text(`Médecin: ${data.medecin}`, 20, 40);
  doc.text(`Patient: ${data.patient}`, 20, 50);
  doc.text(`Date: ${data.date}`, 20, 60);

  let y = 80;

  data.medicaments.forEach((m: any, i: number) => {
    doc.text(`${i + 1}. ${m.nom} - ${m.dosage} - ${m.posologie}`, 20, y);
    y += 10;
  });

  doc.save("ordonnance.pdf");
}
