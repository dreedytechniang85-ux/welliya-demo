"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  PackageCheck,
  Boxes,
  AlertCircle,
  Clock,
} from "lucide-react";
import { Query } from "appwrite";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { ProtectedRoute } from "@/components/auth/protected-route";

import { useAuth } from "@/lib/auth-context";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

import { getStockAlertsSummary } from "@/lib/services/stock.service";
import { analyserOrdonnancesEnAttente } from "@/lib/services/ordonnance.service";

import type { Ordonnance, StockMedicament } from "@/types";

type OrdonnanceDashboard = Ordonnance & {
  $id: string;
  patientNom?: string;
  medecinNom?: string;
};

type AnalyseOrdonnance = {
  ordonnanceId: string;
  patientNom?: string;
  assureId: string;
  medecinNom?: string;
  statutGlobal: "disponible" | "stock_manquant" | "stock_insuffisant";
  details: Array<{
    nom: string;
    dosage: string;
    quantiteDemandee: number;
    quantiteDisponible: number;
    statut: "ok" | "manquant" | "insuffisant";
  }>;
};

export default function PharmacienDashboard() {
  const { user } = useAuth();

  const [ordonnances, setOrdonnances] = useState<OrdonnanceDashboard[]>([]);
  const [dispensees, setDispensees] = useState<OrdonnanceDashboard[]>([]);
  const [alertesStock, setAlertesStock] = useState<StockMedicament[]>([]);
  const [rupturesStock, setRupturesStock] = useState<StockMedicament[]>([]);
  const [ordonnancesBloquees, setOrdonnancesBloquees] = useState<
    AnalyseOrdonnance[]
  >([]);
  const [nbStockManquant, setNbStockManquant] = useState(0);
  const [nbStockInsuffisant, setNbStockInsuffisant] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [ordonnancesRes, stockSummary] = await Promise.all([
        databases.listDocuments(DB_ID, COLLECTIONS.ORDONNANCES, [
          Query.orderDesc("date"),
        ]),
        getStockAlertsSummary(),
      ]);

      const all = ordonnancesRes.documents as unknown as OrdonnanceDashboard[];

      const emises = all.filter((o) => o.statut === "emise");
      const dispenseesData = all.filter((o) => o.statut === "dispensee");

      setOrdonnances(emises);
      setDispensees(dispenseesData);

      setAlertesStock(stockSummary.alertes);
      setRupturesStock(stockSummary.ruptures);

      const analyse = await analyserOrdonnancesEnAttente(emises);

      setOrdonnancesBloquees(analyse.bloquees as AnalyseOrdonnance[]);
      setNbStockManquant(analyse.nbStockManquant);
      setNbStockInsuffisant(analyse.nbStockInsuffisant);
    } catch (error) {
      console.error("Erreur chargement dashboard pharmacien :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    fetchData();
  }, [user?.id]);

  const today = new Date().toISOString().slice(0, 10);

  const dispensedToday = dispensees.filter(
    (o) => o.dateDispensation?.slice(0, 10) === today,
  ).length;

  const getMedicamentsCount = (ord: OrdonnanceDashboard) => {
    try {
      const meds = JSON.parse(ord.medicaments || "[]");
      return Array.isArray(meds) ? meds.length : 0;
    } catch (error) {
      console.error("Erreur parsing médicaments :", error);
      return 0;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["pharmacien"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Pharmacie {user?.nom ? `— ${user.prenom} ${user.nom}` : ""} 💊
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestion des ordonnances, dispensations et stock
          </p>
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard
                title="Ordonnances en attente"
                value={ordonnances.length}
                icon={
                  <ClipboardList className="h-5 w-5 text-portal-pharmacien" />
                }
              />

              <StatCard
                title="Dispensées aujourd'hui"
                value={dispensedToday}
                icon={<PackageCheck className="h-5 w-5 text-green-600" />}
              />

              <StatCard
                title="Alertes stock"
                value={alertesStock.length}
                subtitle={
                  rupturesStock.length > 0
                    ? `${rupturesStock.length} rupture(s)`
                    : "Surveillance active"
                }
                icon={<Boxes className="h-5 w-5 text-weliya-accent-500" />}
              />

              <StatCard
                title="Ruptures stock"
                value={rupturesStock.length}
                subtitle={
                  rupturesStock.length > 0
                    ? "Produits indisponibles"
                    : "Aucune rupture"
                }
                icon={<AlertCircle className="h-5 w-5 text-red-600" />}
              />

              <StatCard
                title="Ordonnances bloquées"
                value={ordonnancesBloquees.length}
                subtitle={
                  ordonnancesBloquees.length > 0
                    ? `${nbStockManquant} manquant(s), ${nbStockInsuffisant} insuffisant(es)`
                    : "Aucun blocage"
                }
                icon={<AlertCircle className="h-5 w-5 text-red-600" />}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">
                    Ordonnances à dispenser
                  </CardTitle>

                  <Link href="/pharmacien/ordonnances">
                    <Button variant="outline" size="sm">
                      Voir tout
                    </Button>
                  </Link>
                </CardHeader>

                <CardContent className="space-y-3">
                  {ordonnances.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Aucune ordonnance en attente
                    </p>
                  )}

                  {ordonnances.slice(0, 5).map((ord) => {
                    const medsCount = getMedicamentsCount(ord);

                    return (
                      <div
                        key={ord.$id}
                        className="flex items-center justify-between p-3 rounded-lg border hover:border-portal-pharmacien/30 transition-colors"
                      >
                        <div>
                          <p className="font-medium text-sm">
                            {ord.patientNom || ord.assureId}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Médecin : {ord.medecinNom || ord.medecinId}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {medsCount} médicament{medsCount > 1 ? "s" : ""}
                          </p>

                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {ord.date?.slice(0, 10)}
                            </span>
                          </div>
                        </div>

                        <Link href={`/pharmacien/ordonnances/${ord.$id}`}>
                          <Button variant="pharmacien" size="sm">
                            Ouvrir
                          </Button>
                        </Link>
                      </div>
                    );
                  })}

                  <div className="pt-2">
                    <Link href="/pharmacien/ordonnances">
                      <Button variant="outline" size="sm" className="w-full">
                        Voir toutes les ordonnances
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-weliya-accent-500" />
                    Produits critiques
                  </CardTitle>

                  <Link href="/pharmacien/stock">
                    <Button variant="outline" size="sm">
                      Voir le stock
                    </Button>
                  </Link>
                </CardHeader>

                <CardContent className="space-y-3">
                  {alertesStock.length === 0 && rupturesStock.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Aucun produit critique pour le moment
                    </p>
                  )}

                  {rupturesStock.slice(0, 5).map((item: any) => (
                    <div
                      key={item.$id}
                      className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50"
                    >
                      <div>
                        <p className="font-medium text-sm">{item.nom}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.dosage} — quantité : {item.quantite}
                        </p>
                      </div>

                      <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">
                        Rupture
                      </span>
                    </div>
                  ))}

                  {alertesStock.slice(0, 5).map((item: any) => (
                    <div
                      key={item.$id}
                      className="flex items-center justify-between p-3 rounded-lg border border-yellow-200 bg-yellow-50"
                    >
                      <div>
                        <p className="font-medium text-sm">{item.nom}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.dosage} — {item.quantite} restant(s), seuil :{" "}
                          {item.seuilAlerte}
                        </p>
                      </div>

                      <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                        Alerte
                      </span>
                    </div>
                  ))}

                  <div className="pt-2">
                    <Link href="/pharmacien/stock/mouvements">
                      <Button variant="outline" size="sm" className="w-full">
                        Voir les mouvements de stock
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  Ordonnances bloquées par le stock
                </CardTitle>

                <Link href="/pharmacien/ordonnances">
                  <Button variant="outline" size="sm">
                    Voir les ordonnances
                  </Button>
                </Link>
              </CardHeader>

              <CardContent className="space-y-3">
                {ordonnancesBloquees.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Aucune ordonnance bloquée pour le moment
                  </p>
                )}

                {ordonnancesBloquees.slice(0, 5).map((item) => (
                  <div
                    key={item.ordonnanceId}
                    className="p-3 rounded-lg border border-red-200 bg-red-50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-sm">
                          {item.patientNom || item.assureId}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Médecin : {item.medecinNom || "-"}
                        </p>
                      </div>

                      <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700">
                        {item.statutGlobal === "stock_manquant"
                          ? "Stock manquant"
                          : "Stock insuffisant"}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {item.details
                        .filter((d) => d.statut !== "ok")
                        .slice(0, 3)
                        .map((detail, index) => (
                          <p
                            key={`${item.ordonnanceId}-${index}`}
                            className="text-xs text-muted-foreground"
                          >
                            {detail.nom} {detail.dosage} — demandé :{" "}
                            {detail.quantiteDemandee}, disponible :{" "}
                            {detail.quantiteDisponible}
                          </p>
                        ))}
                    </div>

                    <Link href={`/pharmacien/ordonnances/${item.ordonnanceId}`}>
                      <Button variant="outline" size="sm">
                        Ouvrir l’ordonnance
                      </Button>
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/pharmacien/ordonnances">
                <Card className="hover:border-portal-pharmacien/40 transition-colors cursor-pointer">
                  <CardContent className="py-5">
                    <p className="font-medium">Ordonnances</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Consulter et dispenser les ordonnances
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/pharmacien/dispensations">
                <Card className="hover:border-green-400/40 transition-colors cursor-pointer">
                  <CardContent className="py-5">
                    <p className="font-medium">Historique des dispensations</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Suivre les ordonnances déjà dispensées
                    </p>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/pharmacien/stock">
                <Card className="hover:border-weliya-accent-500/40 transition-colors cursor-pointer">
                  <CardContent className="py-5">
                    <p className="font-medium">Gestion du stock</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Gérer les médicaments, alertes et mouvements
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
