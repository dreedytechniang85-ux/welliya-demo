"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function MedecinDisponibilitesRouterPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;

    if (
      user.role === "medecin" &&
      user.typeCompte === "libre" &&
      user.modeExercice === "independant"
    ) {
      router.replace("/medecin-libre/disponibilites");
      return;
    }

    router.replace("/medecin/planning");
  }, [user, router]);

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="p-6 text-sm text-muted-foreground">
        Chargement des disponibilités...
      </div>
    </ProtectedRoute>
  );
}
