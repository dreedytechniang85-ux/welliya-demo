"use client";

import React from "react";
import {
  Shield,
  CreditCard,
  Heart,
  Video,
  FileText,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";

export default function AssureDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Salutation */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Bonjour, {user?.prenom} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          Bienvenue dans votre espace assuré WELIYA
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Contrats actifs"
          value={2}
          subtitle="CMU + Mutuelle"
          icon={<Shield className="h-5 w-5 text-portal-assure" />}
        />
        <StatCard
          title="Prochain paiement"
          value="15 000 F"
          subtitle="Échéance dans 12 jours"
          icon={<CreditCard className="h-5 w-5 text-weliya-gold-500" />}
        />
        <StatCard
          title="Consultations"
          value={8}
          subtitle="Cette année"
          icon={<Heart className="h-5 w-5 text-weliya-accent-500" />}
        />
        <StatCard
          title="Téléconsultations"
          value={3}
          subtitle="Disponibles"
          icon={<Video className="h-5 w-5 text-blue-500" />}
        />
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                {
                  label: "Payer ma cotisation",
                  icon: CreditCard,
                  color: "bg-green-50 text-green-700",
                },
                {
                  label: "Téléconsultation",
                  icon: Video,
                  color: "bg-blue-50 text-blue-700",
                },
                {
                  label: "Mon DMP",
                  icon: Heart,
                  color: "bg-red-50 text-red-700",
                },
                {
                  label: "Mes contrats",
                  icon: FileText,
                  color: "bg-purple-50 text-purple-700",
                },
                {
                  label: "Trouver un médecin",
                  icon: Shield,
                  color: "bg-orange-50 text-orange-700",
                },
                {
                  label: "Historique",
                  icon: Clock,
                  color: "bg-gray-50 text-gray-700",
                },
              ].map((action) => (
                <button
                  key={action.label}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl ${action.color} hover:opacity-80 transition-opacity`}
                >
                  <action.icon className="h-6 w-6" />
                  <span className="text-xs font-medium text-center">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Prochain RDV */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Prochain rendez-vous</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-portal-medecin/20 flex items-center justify-center">
                  <Video className="h-5 w-5 text-portal-medecin" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Dr. Fatou Ndiaye</p>
                  <p className="text-xs text-muted-foreground">
                    Médecine générale
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Demain, 10h00 — Téléconsultation
                </span>
              </div>
              <Button variant="assure" size="sm" className="w-full mt-3">
                Rejoindre
              </Button>
            </div>

            <div className="text-center">
              <Button variant="link" size="sm" className="text-portal-assure">
                Voir tous mes rendez-vous →
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dernières activités */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Activité récente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              {
                text: "Paiement cotisation CMU confirmé",
                date: "Il y a 2 jours",
                type: "paiement",
              },
              {
                text: "Consultation avec Dr. Ndiaye",
                date: "Il y a 5 jours",
                type: "consultation",
              },
              {
                text: "Ordonnance dispensée — Pharmacie Medina",
                date: "Il y a 5 jours",
                type: "pharmacie",
              },
              {
                text: "Renouvellement contrat Mutuelle",
                date: "Il y a 2 semaines",
                type: "contrat",
              },
            ].map((activity, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      activity.type === "paiement"
                        ? "bg-green-500"
                        : activity.type === "consultation"
                          ? "bg-blue-500"
                          : activity.type === "pharmacie"
                            ? "bg-orange-500"
                            : "bg-purple-500"
                    }`}
                  />
                  <span className="text-sm">{activity.text}</span>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                  {activity.date}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
