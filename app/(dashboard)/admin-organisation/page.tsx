"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";

export default function AdminOrganisationDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["admin_organisation"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard organisation</h1>
          <p className="text-muted-foreground">
            Bienvenue dans l’espace d’administration de votre organisation.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Utilisateurs</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Créer, valider et gérer les comptes de votre organisation.
            </p>
            <Button asChild className="mt-4">
              <Link href="/admin-organisation/utilisateurs">
                Gérer les utilisateurs
              </Link>
            </Button>
          </div>

          <div className="rounded-lg border bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Organisation</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Consulter les informations de votre structure.
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/admin-organisation/organisation">
                Voir l’organisation
              </Link>
            </Button>
          </div>

          <div className="rounded-lg border bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Compte administrateur</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
