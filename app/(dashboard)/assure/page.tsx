"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Shield,
  CreditCard,
  Heart,
  Video,
  FileText,
  Clock,
  Pill,
  Receipt,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";
import { getAssureData } from "@/lib/services/assure.service";
import { ProtectedRoute } from "@/components/auth/protected-route";

type AssureDashboardData = {
  profile?: {
    id: string;
    prenom?: string;
    nom?: string;
    email?: string;
    telephone?: string;
    role?: string;
  };
  stats: {
    contratsActifs: number;
    nbOrdonnancesEnAttente: number;
    totalPaye: number;
    resteAPayer: number;
    nbDemandesEnCours: number;
    tauxCouvertureMoyen: number;
  };
  contrats: any[];
  consultations: any[];
  ordonnances: any[];
  paiements: any[];
  factures: any[];
  prisesEnCharge: any[];
  recus: any[];
};

function formatMontant(value?: number | null) {
  return `${value || 0} F`;
}

function formatDate(value?: string) {
  if (!value) return "-";
  return value.slice(0, 10);
}

function labelStatutContrat(statut?: string) {
  switch (statut) {
    case "actif":
      return "Actif";
    case "suspendu":
      return "Suspendu";
    case "expire":
      return "Expiré";
    case "resilie":
      return "Résilié";
    default:
      return statut || "-";
  }
}

function labelStatutOrdonnance(statut?: string) {
  switch (statut) {
    case "emise":
      return "Émise";
    case "en_cours":
      return "En cours";
    case "dispensee":
      return "Dispensée";
    case "expiree":
      return "Expirée";
    default:
      return statut || "-";
  }
}

function labelStatutPEC(statut?: string) {
  switch (statut) {
    case "en_attente":
      return "En attente";
    case "en_etude":
      return "En étude";
    case "acceptee":
      return "Acceptée";
    case "rejetee":
      return "Rejetée";
    case "partiellement_acceptee":
      return "Partiellement acceptée";
    case "remboursee":
      return "Remboursée";
    default:
      return statut || "-";
  }
}

function getBadgeClass(statut?: string) {
  switch (statut) {
    case "actif":
    case "dispensee":
    case "acceptee":
    case "remboursee":
      return "bg-green-100 text-green-700";
    case "en_attente":
    case "en_etude":
    case "emise":
    case "en_cours":
      return "bg-yellow-100 text-yellow-700";
    case "rejetee":
    case "expire":
    case "expiree":
    case "resilie":
    case "suspendu":
      return "bg-red-100 text-red-700";
    case "partiellement_acceptee":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function AssureDashboard() {
  const { user } = useAuth();

  const [data, setData] = useState<AssureDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await getAssureData();
        setData(res);
      } catch (err) {
        console.error("Erreur dashboard assuré :", err);
        setError("Impossible de charger l’espace assuré");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  return (
    <ProtectedRoute allowedRoles={["assure"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour, {user?.prenom} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Bienvenue dans votre espace assuré WELIYA
          </p>
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : error ? (
          <Card>
            <CardContent className="py-6">
              <p className="text-red-600">{error}</p>
            </CardContent>
          </Card>
        ) : !data ? (
          <Card>
            <CardContent className="py-6">
              <p className="text-muted-foreground">Aucune donnée disponible.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Contrats actifs"
                value={data.stats.contratsActifs}
                icon={<Shield className="h-5 w-5 text-portal-assure" />}
              />

              <StatCard
                title="Ordonnances en attente"
                value={data.stats.nbOrdonnancesEnAttente}
                icon={<Pill className="h-5 w-5 text-weliya-accent-500" />}
              />

              <StatCard
                title="Total payé"
                value={formatMontant(data.stats.totalPaye)}
                icon={<CreditCard className="h-5 w-5 text-weliya-gold-500" />}
              />

              <StatCard
                title="Reste à payer"
                value={formatMontant(data.stats.resteAPayer)}
                icon={<Receipt className="h-5 w-5 text-red-500" />}
              />
            </div>

            {/* PROFIL + ACTIONS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Actions rapides</CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <Link
                      href="/assure/paiements"
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <CreditCard className="h-6 w-6" />
                      <span className="text-xs text-center">Mes paiements</span>
                    </Link>

                    <Link
                      href="/assure/teleconsultation"
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <Video className="h-6 w-6" />
                      <span className="text-xs text-center">
                        Téléconsultation
                      </span>
                    </Link>

                    <Link
                      href="/dmp"
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <Heart className="h-6 w-6" />
                      <span className="text-xs text-center">Mon DMP</span>
                    </Link>

                    <Link
                      href="/assure/contrats"
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <FileText className="h-6 w-6" />
                      <span className="text-xs text-center">Mes contrats</span>
                    </Link>

                    <Link
                      href="/assure/ordonnances"
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <Pill className="h-6 w-6" />
                      <span className="text-xs text-center">
                        Mes ordonnances
                      </span>
                    </Link>

                    <Link
                      href="/assure/annuaire"
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <Clock className="h-6 w-6" />
                      <span className="text-xs text-center">
                        Trouver médecin
                      </span>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Ma couverture</CardTitle>
                </CardHeader>

                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Taux moyen couverture
                    </span>
                    <span className="font-semibold">
                      {data.stats.tauxCouvertureMoyen}%
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Demandes en cours
                    </span>
                    <span className="font-semibold">
                      {data.stats.nbDemandesEnCours}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Reçus disponibles
                    </span>
                    <span className="font-semibold">{data.recus.length}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ORDONNANCES + PEC */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">
                    Ordonnances récentes
                  </CardTitle>
                  <Link
                    href="/assure/ordonnances"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Voir tout
                  </Link>
                </CardHeader>

                <CardContent className="space-y-3">
                  {data.ordonnances.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Aucune ordonnance pour le moment
                    </p>
                  ) : (
                    data.ordonnances.slice(0, 5).map((ord: any, i: number) => (
                      <div
                        key={ord.$id || ord.id || i}
                        className="flex justify-between items-start border-b py-2 gap-3"
                      >
                        <div>
                          <p className="font-medium text-sm">
                            {ord.consultationMotif || "Ordonnance médicale"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Médecin : {ord.medecinNom || ord.medecinId || "-"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(ord.date)}
                          </p>
                        </div>

                        <span
                          className={`text-xs px-2 py-1 rounded ${getBadgeClass(
                            ord.statut,
                          )}`}
                        >
                          {labelStatutOrdonnance(ord.statut)}
                        </span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">
                    Prises en charge récentes
                  </CardTitle>
                  <Link
                    href="/assure/prises-en-charge"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Voir tout
                  </Link>
                </CardHeader>

                <CardContent className="space-y-3">
                  {data.prisesEnCharge.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Aucune prise en charge pour le moment
                    </p>
                  ) : (
                    data.prisesEnCharge
                      .slice(0, 5)
                      .map((pec: any, i: number) => (
                        <div
                          key={pec.$id || pec.id || i}
                          className="flex justify-between items-start border-b py-2 gap-3"
                        >
                          <div>
                            <p className="font-medium text-sm">
                              Demande de PEC
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Montant demandé :{" "}
                              {formatMontant(pec.montantDemande)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(pec.dateCreation)}
                            </p>
                          </div>

                          <span
                            className={`text-xs px-2 py-1 rounded ${getBadgeClass(
                              pec.statut,
                            )}`}
                          >
                            {labelStatutPEC(pec.statut)}
                          </span>
                        </div>
                      ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* CONTRATS */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Mes contrats</CardTitle>
                <Link
                  href="/assure/contrats"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Voir tout
                </Link>
              </CardHeader>

              <CardContent className="space-y-3">
                {data.contrats.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucun contrat disponible
                  </p>
                ) : (
                  data.contrats.slice(0, 5).map((c: any, i: number) => (
                    <div
                      key={c.$id || c.id || i}
                      className="flex justify-between items-center border-b py-2 gap-3"
                    >
                      <div>
                        <p className="font-medium text-sm">
                          {c.typeAssurance || "Contrat"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Début : {formatDate(c.dateDebut)} — Fin :{" "}
                          {formatDate(c.dateFin)}
                        </p>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-xs px-2 py-1 rounded ${getBadgeClass(
                            c.statut,
                          )}`}
                        >
                          {labelStatutContrat(c.statut)}
                        </span>
                        <p className="text-sm font-semibold mt-1">
                          {formatMontant(c.prime)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* PAIEMENTS */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Paiements récents</CardTitle>
                <Link
                  href="/assure/paiements"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Voir tout
                </Link>
              </CardHeader>

              <CardContent className="space-y-3">
                {data.paiements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucun paiement pour le moment
                  </p>
                ) : (
                  data.paiements.slice(0, 5).map((p: any, i: number) => (
                    <div
                      key={p.$id || p.id || i}
                      className="flex justify-between items-center border-b py-2 gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          Référence : {p.reference || "-"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(p.dateCreation)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold">
                          {formatMontant(p.montant)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.statut || "-"}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* CONSULTATIONS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Consultations récentes
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                {data.consultations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucune consultation pour le moment
                  </p>
                ) : (
                  data.consultations.slice(0, 5).map((c: any, i: number) => (
                    <div
                      key={c.$id || c.id || i}
                      className="flex justify-between items-center border-b py-2 gap-3"
                    >
                      <div>
                        <p className="font-medium text-sm">
                          {c.motif || "Consultation"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {c.type || "-"} — {formatDate(c.date)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold">
                          {formatMontant(c.montant)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
