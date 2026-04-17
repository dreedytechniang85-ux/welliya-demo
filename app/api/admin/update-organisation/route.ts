import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

type ValidationStatus = "en_attente" | "valide" | "rejete";

function isValidValidationStatus(value: unknown): value is ValidationStatus {
  return ["en_attente", "valide", "rejete"].includes(String(value));
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { organisationId, statutValidation, commentaireValidation } = body;

    if (!organisationId) {
      return NextResponse.json(
        { error: "organisationId requis" },
        { status: 400 },
      );
    }

    if (!isValidValidationStatus(statutValidation)) {
      return NextResponse.json(
        { error: "statutValidation invalide" },
        { status: 400 },
      );
    }

    const { account: sessionAccount } = await createSessionClient();
    const currentUser = await sessionAccount.get();

    const { databases } = createAdminClient();

    const adminDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      currentUser.$id,
    );

    if (!adminDoc || adminDoc.role !== "super_admin") {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 },
      );
    }

    const organisation = await databases.getDocument(
      databaseId,
      COLLECTIONS.ORGANISATIONS,
      organisationId,
    );

    if (!organisation) {
      return NextResponse.json(
        { error: "Organisation introuvable" },
        { status: 404 },
      );
    }

    const orgPayload: Record<string, any> = {
      statutValidation,
      commentaireValidation: commentaireValidation || "",
    };

    if (statutValidation === "valide") {
      orgPayload.actif = true;
      orgPayload.dateValidation = new Date().toISOString();
      orgPayload.validatedBy = currentUser.$id;
    }

    if (statutValidation === "en_attente") {
      orgPayload.actif = false;
      orgPayload.dateValidation = null;
      orgPayload.validatedBy = null;
    }

    if (statutValidation === "rejete") {
      orgPayload.actif = false;
      orgPayload.dateValidation = new Date().toISOString();
      orgPayload.validatedBy = currentUser.$id;
    }

    const updatedOrganisation = await databases.updateDocument(
      databaseId,
      COLLECTIONS.ORGANISATIONS,
      organisationId,
      orgPayload,
    );

    // Activer ou désactiver aussi le owner principal
    if (organisation.ownerUserId) {
      const ownerPayload: Record<string, any> = {
        statutValidation,
        commentaireValidation: commentaireValidation || "",
      };

      if (statutValidation === "valide") {
        ownerPayload.actif = true;
        ownerPayload.dateValidation = new Date().toISOString();
        ownerPayload.validatedBy = currentUser.$id;
      }

      if (statutValidation === "en_attente") {
        ownerPayload.actif = false;
        ownerPayload.dateValidation = null;
        ownerPayload.validatedBy = null;
      }

      if (statutValidation === "rejete") {
        ownerPayload.actif = false;
        ownerPayload.dateValidation = new Date().toISOString();
        ownerPayload.validatedBy = currentUser.$id;
      }

      await databases.updateDocument(
        databaseId,
        COLLECTIONS.USERS,
        organisation.ownerUserId,
        ownerPayload,
      );
    }

    return NextResponse.json({
      success: true,
      organisation: updatedOrganisation,
    });
  } catch (error: any) {
    console.error("UPDATE ORGANISATION ERROR:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur lors de la mise à jour" },
      { status: error?.code || 500 },
    );
  }
}
