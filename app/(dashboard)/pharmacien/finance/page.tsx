"use client";

import { useEffect, useState } from "react";
import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FinancePage() {
  const [data, setData] = useState<any[]>([]);

  const [stats, setStats] = useState({
    total: 0,
    totalPaye: 0,
    totalFacture: 0,
    nbOrdonnances: 0,
    nbDispensees: 0,
  });

  const fetchData = async () => {
    const res = await databases.listDocuments(DB_ID, COLLECTIONS.ORDONNANCES, [
      Query.orderDesc("date"),
    ]);

    const ords = res.documents;

    let total = 0;
    let totalPaye = 0;
    let totalFacture = 0;

    let nbDispensees = 0;

    for (const o of ords) {
      const montant = o.montantTotal || 0;

      total += montant;

      if (o.statutPaiement === "paye") {
        totalPaye += montant;
      }

      if (o.statutPaiement === "facture") {
        totalFacture += montant;
      }

      if (o.statut === "dispensee") {
        nbDispensees++;
      }
    }

    setStats({
      total,
      totalPaye,
      totalFacture,
      nbOrdonnances: ords.length,
      nbDispensees,
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard financier 📊</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total généré</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-green-600">
              {stats.total} FCFA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total encaissé</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-blue-600">
              {stats.totalPaye} FCFA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>À récupérer (assureur)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-red-600">
              {stats.totalFacture} FCFA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ordonnances totales</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{stats.nbOrdonnances}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dispensées</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">{stats.nbDispensees}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
