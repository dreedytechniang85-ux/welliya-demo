"use client";

import React from "react";
import { Users, FileText, CreditCard, BarChart3, TrendingUp, Briefcase, UserPlus, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";

export default function EntrepriseDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Espace Entreprise 🏢
        </h1>
        <p className="text-muted-foreground mt-1">
          Gestion de la couverture santé de vos employés
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Employés couverts"
          value={234}
          icon={<Users className="h-5 w-5 text-portal-entreprise" />}
          trend={{ value: 5, positive: true }}
        />
        <StatCard
          title="Contrat collectif"
          value="Actif"
          subtitle="Expire le 31/12/2025"
          icon={<FileText className="h-5 w-5 text-green-600" />}
        />
        <StatCard
          title="Cotisation mensuelle"
          value="3.5M F"
          subtitle="Prochaine échéance : 1er avril"
          icon={<CreditCard className="h-5 w-5 text-weliya-gold-500" />}
        />
        <StatCard
          title="Taux d'utilisation"
          value="72%"
          subtitle="Ce trimestre"
          icon={<BarChart3 className="h-5 w-5 text-portal-medecin" />}
          trend={{ value: 8, positive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Actions rapides */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Ajouter un employé", icon: UserPlus, color: "bg-cyan-50 text-cyan-700" },
                { label: "Payer cotisation", icon: CreditCard, color: "bg-green-50 text-green-700" },
                { label: "Voir le contrat", icon: FileText, color: "bg-purple-50 text-purple-700" },
                { label: "Statistiques santé", icon: BarChart3, color: "bg-blue-50 text-blue-700" },
                { label: "Demandes en cours", icon: AlertCircle, color: "bg-orange-50 text-orange-700" },
                { label: "Liste employés", icon: Users, color: "bg-gray-50 text-gray-700" },
              ].map((action) => (
                <button
                  key={action.label}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl ${action.color} hover:opacity-80 transition-opacity`}
                >
                  <action.icon className="h-6 w-6" />
                  <span className="text-xs font-medium text-center">{action.label}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Résumé couverture */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Couverture</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {[
                { label: "Consultation", taux: 80 },
                { label: "Hospitalisation", taux: 90 },
                { label: "Pharmacie", taux: 70 },
                { label: "Téléconsultation", taux: 100 },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{item.label}</span>
                    <span className="font-medium">{item.taux}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-portal-entreprise"
                      style={{ width: `${item.taux}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Plafond annuel : 5 000 000 FCFA / employé
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Demandes récentes des employés */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Demandes récentes des employés</CardTitle>
          <Button variant="outline" size="sm">Voir tout</Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { employe: "Aminata Diop", demande: "Ajout conjoint(e) au contrat", date: "Il y a 1 jour", statut: "En attente" },
              { employe: "Ibrahima Sarr", demande: "Remboursement consultation spécialiste", date: "Il y a 2 jours", statut: "Validée" },
              { employe: "Fatou Mbaye", demande: "Attestation d'assurance", date: "Il y a 3 jours", statut: "Traitée" },
              { employe: "Moussa Ndiaye", demande: "Inscription nouvel employé", date: "Il y a 5 jours", statut: "En attente" },
            ].map((d, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">{d.employe}</p>
                  <p className="text-xs text-muted-foreground">{d.demande} — {d.date}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  d.statut === "Validée" ? "bg-green-100 text-green-700" :
                  d.statut === "Traitée" ? "bg-blue-100 text-blue-700" :
                  "bg-yellow-100 text-yellow-700"
                }`}>
                  {d.statut}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
