"use client";

import { useEffect, useState } from "react";
import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { Button } from "@/components/ui/button";
import { generateFacturePDF } from "@/lib/utils/facture";

export default function FacturesPage() {
  const [factures, setFactures] = useState<any[]>([]);
  const [usersMap, setUsersMap] = useState<any>({});

  // 🔥 Charger factures
  const fetchFactures = async () => {
    const res = await databases.listDocuments(DB_ID, COLLECTIONS.ORDONNANCES, [
      Query.equal("statutPaiement", "facture"),
      Query.orderDesc("date"),
    ]);

    setFactures(res.documents);

    // 🔥 récupérer users
    const idsArray = res.documents.flatMap((o) => [o.assureId, o.assureurId]);

    const userIds = idsArray.filter(
      (id, index) => id && idsArray.indexOf(id) === index,
    );
    const users: any = {};

    for (const id of userIds) {
      if (!id) continue;

      try {
        const u = await databases.getDocument(DB_ID, COLLECTIONS.USERS, id);
        users[id] = u;
      } catch {}
    }

    setUsersMap(users);
  };

  useEffect(() => {
    fetchFactures();
  }, []);

  // 🔥 marquer comme payé
  const markAsPaid = async (id: string) => {
    await databases.updateDocument(DB_ID, COLLECTIONS.ORDONNANCES, id, {
      statutPaiement: "paye",
    });

    fetchFactures();
  };
  const handleGenerateFacture = async (facture: any) => {
    const meds = JSON.parse(facture.medicaments || "[]");

    const enrichedMeds = [];

    for (const m of meds) {
      const res = await databases.listDocuments(DB_ID, COLLECTIONS.STOCKS, [
        Query.equal("nom", m.nom),
        Query.equal("dosage", m.dosage),
      ]);

      const stock = res.documents[0];

      enrichedMeds.push({
        ...m,
        prixUnitaire: stock?.prixUnitaire || 0,
      });
    }

    const patient = usersMap[facture.assureId];
    const assureur = usersMap[facture.assureurId];

    generateFacturePDF({
      patient: patient ? `${patient.prenom} ${patient.nom}` : "Patient",
      medecin: assureur ? assureur.societe || assureur.nom : "Assureur",
      date: facture.date,
      medicaments: enrichedMeds,
      total: facture.montantTotal || 0,
    });
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Factures assureur 💰</h1>

      {factures.length === 0 && (
        <p className="text-muted-foreground">Aucune facture en attente</p>
      )}

      <div className="space-y-3">
        {factures.map((f) => {
          const patient = usersMap[f.assureId];
          const assureur = usersMap[f.assureurId];

          return (
            <div
              key={f.$id}
              className="border p-4 rounded flex justify-between items-center"
            >
              <div>
                <p className="font-medium">
                  {patient ? `${patient.prenom} ${patient.nom}` : "Patient"}
                </p>

                <p className="text-sm text-gray-500">
                  Assureur : {assureur ? assureur.societe || assureur.nom : "—"}
                </p>

                <p className="text-sm">
                  Montant : <strong>{f.montantTotal} FCFA</strong>
                </p>

                <p className="text-xs text-muted-foreground">
                  {f.date?.slice(0, 10)}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleGenerateFacture(f)}
                >
                  🧾 Facture
                </Button>

                <Button variant="pharmacien" onClick={() => markAsPaid(f.$id)}>
                  ✔ Payé
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
