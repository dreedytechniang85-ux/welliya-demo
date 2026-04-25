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

const ORGANISATION_ROLES = [
  "medecin",
  "pharmacien",
  "assureur",
  "entreprise",
  "assure",
  "admin_organisation",
];

function isValidValidationStatus(value: unknown): value is ValidationStatus {
  return ["en_attente", "valide", "rejete"].includes(String(value));
}

function isAllowedRole(role: unknown): role is (typeof ALLOWED_ROLES)[number] {
  return typeof role === "string" && ALLOWED_ROLES.includes(role as any);
}

function isMedecinLibre(user: any) {
  return (
    user.role === "medecin" &&
    user.typeCompte === "libre" &&
    user.modeExercice === "independant"
  );
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      userId,
      role,
      actif,
      statutValidation,
      commentaireValidation,
      organisationId,
    } = body;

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

    if (
      !adminUserDoc ||
      !["super_admin", "admin_organisation"].includes(adminUserDoc.role)
    ) {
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

    const targetIsMedecinLibre = isMedecinLibre(targetUser);

    if (targetUser.isOwner && adminUserDoc.role !== "super_admin") {
      return NextResponse.json(
        { error: "Impossible de modifier le propriétaire de l’organisation" },
        { status: 403 },
      );
    }

    /**
     * Sécurité :
     * un admin organisation ne peut pas valider un médecin libre.
     * Seul le super_admin WELIYA peut le faire.
     */
    if (targetIsMedecinLibre && adminUserDoc.role !== "super_admin") {
      return NextResponse.json(
        {
          error:
            "Seul le super administrateur WELIYA peut valider un médecin libre.",
        },
        { status: 403 },
      );
    }

    const finalRole = isAllowedRole(role) ? role : targetUser.role;
    const isOrganisationRole = ORGANISATION_ROLES.includes(finalRole);

    let finalOrganisationId: string | null = targetUser.organisationId || null;

    /**
     * Cas admin organisation :
     * il ne gère que les comptes rattachés à son organisation.
     */
    if (adminUserDoc.role === "admin_organisation") {
      if (!adminUserDoc.organisationId) {
        return NextResponse.json(
          {
            error:
              "Votre compte administrateur n’est rattaché à aucune organisation",
          },
          { status: 403 },
        );
      }

      if (
        targetUser.organisationId &&
        targetUser.organisationId !== adminUserDoc.organisationId
      ) {
        return NextResponse.json(
          { error: "Vous ne pouvez pas modifier cet utilisateur" },
          { status: 403 },
        );
      }

      finalOrganisationId = adminUserDoc.organisationId;
    }

    /**
     * Cas super admin :
     * il peut rattacher un utilisateur à une organisation si besoin.
     */
    if (adminUserDoc.role === "super_admin") {
      if (organisationId) {
        finalOrganisationId = organisationId;
      }
    }

    /**
     * Validation organisationnelle :
     * on exige organisationId sauf pour le médecin libre.
     */
    if (
      isOrganisationRole &&
      !targetIsMedecinLibre &&
      statutValidation === "valide" &&
      !finalOrganisationId
    ) {
      return NextResponse.json(
        {
          error:
            "Organisation obligatoire pour valider ce compte. Veuillez rattacher l’utilisateur à une organisation.",
        },
        { status: 400 },
      );
    }

    const payload: Record<string, any> = {};

    if (isAllowedRole(role)) {
      payload.role = role;
    }

    if (typeof commentaireValidation === "string") {
      payload.commentaireValidation = commentaireValidation;
    }

    /**
     * Cas médecin libre :
     * pas d'organisation, compte libre, indépendant.
     */
    if (targetIsMedecinLibre) {
      payload.organisationId = null;
      payload.typeCompte = "libre";
      payload.modeExercice = "independant";
      payload.peutExercerEnIndependant = true;
    }

    /**
     * Cas compte organisationnel classique.
     */
    if (!targetIsMedecinLibre && isOrganisationRole && finalOrganisationId) {
      payload.organisationId = finalOrganisationId;
      payload.typeCompte = "organisationnel";
      payload.modeExercice = "organisation";
      payload.peutExercerEnIndependant = false;
    }

    /**
     * Cas patient libre.
     */
    if (finalRole === "patient_libre") {
      payload.organisationId = null;
      payload.typeCompte = "libre";
      payload.modeExercice = null;
      payload.peutExercerEnIndependant = false;
    }

    if (isValidValidationStatus(statutValidation)) {
      payload.statutValidation = statutValidation;

      if (statutValidation === "valide") {
        payload.actif = true;
        payload.dateValidation = new Date().toISOString();
        payload.validatedBy = currentUser.$id;

        /**
         * Point clé :
         * un médecin libre validé devient visible dans l'annuaire.
         */
        if (targetIsMedecinLibre) {
          payload.visibleAnnuaire = true;
        }
      }

      if (statutValidation === "en_attente") {
        payload.actif = false;
        payload.dateValidation = null;
        payload.validatedBy = null;

        if (targetIsMedecinLibre) {
          payload.visibleAnnuaire = false;
        }
      }

      if (statutValidation === "rejete") {
        payload.actif = false;
        payload.dateValidation = new Date().toISOString();
        payload.validatedBy = currentUser.$id;

        if (targetIsMedecinLibre) {
          payload.visibleAnnuaire = false;
        }
      }
    } else if (typeof actif === "boolean") {
      payload.actif = actif;

      if (actif) {
        if (
          isOrganisationRole &&
          !targetIsMedecinLibre &&
          !finalOrganisationId
        ) {
          return NextResponse.json(
            {
              error:
                "Organisation obligatoire pour activer ce compte organisationnel.",
            },
            { status: 400 },
          );
        }

        payload.statutValidation = "valide";
        payload.dateValidation = new Date().toISOString();
        payload.validatedBy = currentUser.$id;

        if (targetIsMedecinLibre) {
          payload.visibleAnnuaire = true;
        }
      } else {
        payload.statutValidation = "en_attente";
        payload.dateValidation = null;
        payload.validatedBy = null;

        if (targetIsMedecinLibre) {
          payload.visibleAnnuaire = false;
        }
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
