"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Video,
  ClipboardList,
  Calendar,
  TrendingUp,
  UserCheck,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";
import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { COLLECTIONS } from "@/lib/constants/collections";
import { DB_ID } from "@/lib/constants/db";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function MedecinLibreDashboard() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    patients: 0,
    consultations: 0,
    teleconsultations: 0,
    revenus: 0,
  });

  const [planning, setPlanning] = useState<any[]>([]);
  const [teleconsultations, setTeleconsultations] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        setLoading(true);

        const consultationsRes = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.CONSULTATIONS,
          [Query.equal("medecinId", user.id)],
        );

        const consultations = consultationsRes.documents;

        const patients = new Set(consultations.map((c: any) => c.assureId))
          .size;

        const today = new Date().toISOString().slice(0, 10);

        const todayConsultations = consultations.filter((c: any) =>
          c.date?.startsWith(today),
        );

        const teleconsults = consultations.filter(
          (c: any) => c.type === "teleconsultation",
        );

        const revenus = consultations.reduce(
          (sum: number, c: any) => sum + (c.montant || 0),
          0,
        );

        setStats({
          patients,
          consultations: todayConsultations.length,
          teleconsultations: teleconsults.length,
          revenus,
        });

        setPlanning(consultations.slice(0, 6));
        setTeleconsultations(teleconsults.slice(0, 3));
      } catch (error) {
        console.error("Erreur chargement dashboard médecin libre :", error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dr. {user?.nom || "Médecin"} 👨‍⚕️
          </h1>

          <p className="text-muted-foreground mt-1">
            Médecin libre indépendant — visibilité publique WELIYA
          </p>

          <div className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Compte validé · Visible dans l’annuaire
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Patients suivis"
            value={stats.patients}
            icon={<Users className="h-5 w-5 text-portal-medecin" />}
          />

          <StatCard
            title="Consultations aujourd'hui"
            value={stats.consultations}
            icon={<ClipboardList className="h-5 w-5 text-green-600" />}
          />

          <StatCard
            title="Téléconsultations"
            value={stats.teleconsultations}
            icon={<Video className="h-5 w-5 text-blue-500" />}
          />

          <StatCard
            title="Revenus"
            value={`${stats.revenus} F`}
            icon={<TrendingUp className="h-5 w-5 text-weliya-gold-500" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Profil public</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-sm">
              <p>
                <span className="font-medium">Type :</span> Médecin libre
              </p>

              <p>
                <span className="font-medium">Mode exercice :</span> Indépendant
              </p>

              <p>
                <span className="font-medium">Annuaire :</span> Visible après
                validation
              </p>

              <Button variant="outline" size="sm">
                <UserCheck className="mr-2 h-4 w-4" />
                Modifier mon profil
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Planning du jour</CardTitle>

              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                Voir tout
              </Button>
            </CardHeader>

            <CardContent>
              {loading ? (
                <p>Chargement...</p>
              ) : planning.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aucune consultation trouvée.
                </p>
              ) : (
                <div className="space-y-3">
                  {planning.map((rdv: any, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 py-2 border-b last:border-0"
                    >
                      <span className="text-sm font-mono text-muted-foreground w-12">
                        {rdv.date?.slice(11, 16) || "--:--"}
                      </span>

                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {rdv.patientNom || "Patient"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {rdv.type || "Consultation"}
                        </p>
                      </div>

                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                        {rdv.statut || "En attente"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Téléconsultations</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            {loading ? (
              <p>Chargement...</p>
            ) : teleconsultations.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucune téléconsultation.
              </p>
            ) : (
              teleconsultations.map((tc: any, i) => (
                <div key={i} className="p-3 rounded-lg border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">
                        {tc.patientNom || "Patient"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tc.motif || "Consultation"}
                      </p>
                    </div>

                    <Button variant="default" size="sm">
                      <Video className="h-3.5 w-3.5 mr-1" />
                      Lancer
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
