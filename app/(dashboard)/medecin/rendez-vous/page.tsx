"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function MedecinRdvRouter() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;

    const isMedecinLibre =
      user.role === "medecin" &&
      (user.typeCompte === "libre" ||
        user.modeExercice === "independant" ||
        user.organisationId === null ||
        user.organisationId === undefined);

    if (isMedecinLibre) {
      router.replace("/medecin-libre/rendez-vous");
      return;
    }

    router.replace("/medecin/planning");
  }, [user, router]);

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <p className="p-6">Chargement des rendez-vous...</p>
    </ProtectedRoute>
  );
}
