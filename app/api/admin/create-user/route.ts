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
  "admin_organisation",
] as const;

type AllowedRole = (typeof ALLOWED_ROLES)[number];

function isAllowedRole(role: string): role is AllowedRole {
  return ALLOWED_ROLES.includes(role as AllowedRole);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prenom, nom, email, telephone, role, password } = body;

    if (!prenom || !nom || !email || !role || !password) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires" },
        { status: 400 },
      );
    }

    if (!isAllowedRole(role)) {
      return NextResponse.json({ error: "Rôle invalide" }, { status: 400 });
    }

    const { account: sessionAccount } = await createSessionClient();
    const currentUser = await sessionAccount.get();

    const { account, databases } = createAdminClient();

    const adminUserDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      currentUser.$id,
    );

    if (!adminUserDoc) {
      return NextResponse.json(
        { error: "Administrateur non trouvé" },
        { status: 404 },
      );
    }

    if (adminUserDoc.role !== "admin_organisation") {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 },
      );
    }

    if (!adminUserDoc.organisationId) {
      return NextResponse.json(
        { error: "Aucune organisation liée à cet administrateur" },
        { status: 400 },
      );
    }

    const newAccount = await account.create(
      ID.unique(),
      email,
      password,
      `${prenom} ${nom}`,
    );

    await databases.createDocument(
      databaseId,
      COLLECTIONS.USERS,
      newAccount.$id,
      {
        prenom,
        nom,
        email,
        telephone: telephone || "",
        role,
        actif: false,
        statutValidation: "en_attente",
        commentaireValidation: "",
        validatedBy: null,
        dateValidation: null,
        dateCreation: new Date().toISOString(),
        organisationId: adminUserDoc.organisationId,
        isOwner: false,
        documents: [],
      },
      buildPermissions(newAccount.$id),
    );

    return NextResponse.json({
      success: true,
      message:
        "Utilisateur créé avec succès. Le compte est en attente de validation.",
    });
  } catch (error: any) {
    console.error("CREATE USER ERROR:", error);

    if (error?.code === 409) {
      return NextResponse.json(
        { error: "Un compte avec cet email existe déjà" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        error: error?.message || "Erreur lors de la création de l'utilisateur",
        code: error?.code,
        type: error?.type,
      },
      { status: error?.code || 500 },
    );
  }
}
