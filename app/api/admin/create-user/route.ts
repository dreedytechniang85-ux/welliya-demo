import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  ID,
  buildPermissions,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

const ALLOWED_ROLES = [
  "medecin",
  "pharmacien",
  "assureur",
  "entreprise",
  "assure",
  "patient_libre",
] as const;

type AllowedRole = (typeof ALLOWED_ROLES)[number];

function isAllowedRole(role: string): role is AllowedRole {
  return ALLOWED_ROLES.includes(role as AllowedRole);
}

export async function POST(req: NextRequest) {
  let createdAuthUserId: string | null = null;

  try {
    const body = await req.json();
    const { prenom, nom, email, telephone, role, password } = body;

    if (!prenom || !nom || !email || !role || !password) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires." },
        { status: 400 },
      );
    }

    if (!isAllowedRole(role)) {
      return NextResponse.json(
        {
          error:
            "Rôle invalide. Une organisation peut créer médecin, pharmacien, assureur, entreprise, assuré ou patient libre.",
        },
        { status: 400 },
      );
    }

    const { account: sessionAccount } = await createSessionClient();
    const currentUser = await sessionAccount.get();

    const { users, databases } = createAdminClient();

    const adminUserDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      currentUser.$id,
    );

    if (adminUserDoc.role !== "admin_organisation") {
      return NextResponse.json(
        { error: "Accès non autorisé." },
        { status: 403 },
      );
    }

    if (!adminUserDoc.actif || adminUserDoc.statutValidation !== "valide") {
      return NextResponse.json(
        {
          error:
            "Votre compte administrateur organisation n’est pas encore validé.",
        },
        { status: 403 },
      );
    }

    if (!adminUserDoc.organisationId) {
      return NextResponse.json(
        { error: "Aucune organisation liée à cet administrateur." },
        { status: 400 },
      );
    }

    const organisation = await databases.getDocument(
      databaseId,
      COLLECTIONS.ORGANISATIONS,
      adminUserDoc.organisationId,
    );

    if (!organisation?.actif) {
      return NextResponse.json(
        { error: "Votre organisation n’est pas active." },
        { status: 403 },
      );
    }

    const newUserId = ID.unique();

    const authUser = await users.create(
      newUserId,
      email,
      undefined,
      password,
      `${prenom} ${nom}`,
    );

    createdAuthUserId = authUser.$id;

    const payload = {
      prenom,
      nom,
      email,
      telephone: telephone || "",
      role,

      actif: false,
      statutValidation: "en_attente",
      commentaireValidation: "",
      dateCreation: new Date().toISOString(),

      organisationId: adminUserDoc.organisationId,
      isOwner: false,
      documents: [],

      typeCompte: role === "patient_libre" ? "libre" : "organisationnel",
      modeExercice: role === "patient_libre" ? "independant" : "organisation",

      creeParOrganisationId: adminUserDoc.organisationId,
      creeParUserId: currentUser.$id,
    };

    const userDoc = await databases.createDocument(
      databaseId,
      COLLECTIONS.USERS,
      authUser.$id,
      payload,
      buildPermissions(authUser.$id),
    );

    return NextResponse.json({
      success: true,
      user: userDoc,
      message:
        "Utilisateur créé avec succès et ajouté dans la collection users.",
    });
  } catch (error: any) {
    console.error("CREATE USER ERROR:", error);

    if (createdAuthUserId) {
      try {
        const { users } = createAdminClient();
        await users.delete(createdAuthUserId);
      } catch (rollbackError) {
        console.error("ROLLBACK USER ERROR:", rollbackError);
      }
    }

    if (error?.code === 409) {
      return NextResponse.json(
        { error: "Un compte avec cet email existe déjà." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        error: error?.message || "Erreur lors de la création de l'utilisateur.",
        code: error?.code,
        type: error?.type,
      },
      { status: error?.code || 500 },
    );
  }
}
