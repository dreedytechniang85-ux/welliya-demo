"use client";

import React from "react";
import {
  Stethoscope,
  Video,
  Heart,
  CreditCard,
  ShieldPlus,
  Clock,
  Wallet,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function PatientLibreDashboard() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        {/* En-tête */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour, {user?.prenom} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Votre espace santé — consultez et payez directement, sans assurance
          </p>
        </div>

        {/* Bannière souscription assurance */}
        <Card className="border-portal-patient-libre/30 bg-gradient-to-r from-red-50 to-orange-50">
          <CardContent className="p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-full bg-portal-patient-libre/10">
                  <ShieldPlus className="h-6 w-6 text-portal-patient-libre" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">
                    Vous n&apos;avez pas encore d&apos;assurance santé
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Souscrivez à une CMU, mutuelle ou assurance privée et
                    économisez jusqu&apos;à 80% sur vos soins
                  </p>
                </div>
              </div>
              <Button
                variant="patient_libre"
                size="sm"
                className="whitespace-nowrap"
              >
                <ShieldPlus className="h-4 w-4 mr-2" /> Voir les offres
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Solde portefeuille"
            value="25 000 F"
            subtitle="Recharger via Mobile Money"
            icon={<Wallet className="h-5 w-5 text-portal-patient-libre" />}
          />
          <StatCard
            title="Consultations"
            value={3}
            subtitle="Cette année"
            icon={<Stethoscope className="h-5 w-5 text-blue-500" />}
          />
          <StatCard
            title="Dépenses santé"
            value="45 000 F"
            subtitle="Ce trimestre"
            icon={<CreditCard className="h-5 w-5 text-weliya-gold-500" />}
          />
          <StatCard
            title="Prochaine consultation"
            value="Aucune"
            subtitle="Prendre rendez-vous"
            icon={<Clock className="h-5 w-5 text-green-600" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Actions rapides */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">
                Que souhaitez-vous faire ?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  {
                    label: "Consulter un médecin",
                    icon: Stethoscope,
                    color: "bg-blue-50 text-blue-700",
                  },
                  {
                    label: "Téléconsultation",
                    icon: Video,
                    color: "bg-cyan-50 text-cyan-700",
                  },
                  {
                    label: "Mon DMP",
                    icon: Heart,
                    color: "bg-red-50 text-red-700",
                  },
                  {
                    label: "Recharger mon solde",
                    icon: Wallet,
                    color: "bg-green-50 text-green-700",
                  },
                  {
                    label: "Souscrire assurance",
                    icon: ShieldPlus,
                    color: "bg-purple-50 text-purple-700",
                  },
                  {
                    label: "Mes paiements",
                    icon: CreditCard,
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

          {/* Tarifs indicatifs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-weliya-gold-500" />
                Tarifs sans assurance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  soin: "Consultation générale",
                  prix: "10 000 F",
                  assure: "2 000 F",
                },
                {
                  soin: "Téléconsultation",
                  prix: "7 500 F",
                  assure: "1 500 F",
                },
                {
                  soin: "Consultation spécialiste",
                  prix: "20 000 F",
                  assure: "4 000 F",
                },
                {
                  soin: "Analyses de base",
                  prix: "15 000 F",
                  assure: "3 000 F",
                },
              ].map((tarif, i) => (
                <div key={i} className="py-2 border-b last:border-0">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{tarif.soin}</span>
                    <span className="text-sm font-bold text-portal-patient-libre">
                      {tarif.prix}
                    </span>
                  </div>
                  <p className="text-xs text-green-600 mt-0.5">
                    Avec assurance : {tarif.assure}
                  </p>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 text-portal-patient-libre border-portal-patient-libre/30"
              >
                Comparer les assurances →
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Historique des consultations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Historique</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                {
                  text: "Consultation — Dr. Fall (Médecine générale)",
                  date: "12 mars 2025",
                  montant: "10 000 F",
                  paye: true,
                },
                {
                  text: "Téléconsultation — Dr. Ndiaye",
                  date: "28 février 2025",
                  montant: "7 500 F",
                  paye: true,
                },
                {
                  text: "Consultation — Dr. Diop (Dermato)",
                  date: "15 janvier 2025",
                  montant: "20 000 F",
                  paye: true,
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="text-sm">{item.text}</p>
                    <p className="text-xs text-muted-foreground">{item.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{item.montant}</p>
                    <span className="text-xs text-green-600">Payé</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
