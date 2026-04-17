import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

type ValidationStatus = "en_attente" | "valide" | "rejete";

const ALLOWED_ROLES = [
  "medecin",
  "pharmacien",
  "assureur",
  "entreprise",
  "assure",
  "patient_libre",
  "admin_organisation",
] as const;

function isValidValidationStatus(value: unknown): value is ValidationStatus {
  return ["en_attente", "valide", "rejete"].includes(String(value));
}

function isAllowedRole(role: unknown): role is (typeof ALLOWED_ROLES)[number] {
  return typeof role === "string" && ALLOWED_ROLES.includes(role as any);
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, role, actif, statutValidation, commentaireValidation } =
      body;

    if (!userId) {
      return NextResponse.json({ error: "userId requis" }, { status: 400 });
    }

    const { account: sessionAccount } = await createSessionClient();
    const currentUser = await sessionAccount.get();

    const { databases } = createAdminClient();

    const adminUserDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      currentUser.$id,
    );

    if (!adminUserDoc || adminUserDoc.role !== "admin_organisation") {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 },
      );
    }

    const targetUser = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      userId,
    );

    if (!targetUser) {
      return NextResponse.json(
        { error: "Utilisateur introuvable" },
        { status: 404 },
      );
    }

    if (targetUser.organisationId !== adminUserDoc.organisationId) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas modifier cet utilisateur" },
        { status: 403 },
      );
    }

    if (targetUser.isOwner) {
      return NextResponse.json(
        { error: "Impossible de modifier le propriétaire de l’organisation" },
        { status: 403 },
      );
    }

    const payload: Record<string, any> = {};

    if (isAllowedRole(role)) {
      payload.role = role;
    }

    if (typeof commentaireValidation === "string") {
      payload.commentaireValidation = commentaireValidation;
    }

    if (isValidValidationStatus(statutValidation)) {
      payload.statutValidation = statutValidation;

      if (statutValidation === "valide") {
        payload.actif = true;
        payload.dateValidation = new Date().toISOString();
        payload.validatedBy = currentUser.$id;
      }

      if (statutValidation === "en_attente") {
        payload.actif = false;
        payload.dateValidation = null;
        payload.validatedBy = null;
      }

      if (statutValidation === "rejete") {
        payload.actif = false;
        payload.dateValidation = new Date().toISOString();
        payload.validatedBy = currentUser.$id;
      }
    } else if (typeof actif === "boolean") {
      payload.actif = actif;

      // Compatibilité si on agit seulement via actif
      if (actif) {
        payload.statutValidation = "valide";
        payload.dateValidation = new Date().toISOString();
        payload.validatedBy = currentUser.$id;
      } else {
        payload.statutValidation = "en_attente";
        payload.dateValidation = null;
        payload.validatedBy = null;
      }
    }

    if (Object.keys(payload).length === 0) {
      return NextResponse.json(
        { error: "Aucune donnée à modifier" },
        { status: 400 },
      );
    }

    const updatedUser = await databases.updateDocument(
      databaseId,
      COLLECTIONS.USERS,
      userId,
      payload,
    );

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("UPDATE USER ERROR:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur lors de la mise à jour" },
      { status: error?.code || 500 },
    );
  }
}
