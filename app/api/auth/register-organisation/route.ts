import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  ID,
  buildPermissions,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      organisationNom,
      typeOrganisation,
      organisationEmail,
      organisationTelephone,
      organisationAdresse,
      prenom,
      nom,
      email,
      telephone,
      password,
    } = body;

    if (!organisationNom || !prenom || !nom || !email || !password) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires" },
        { status: 400 },
      );
    }

    const { account, databases } = createAdminClient();

    // 1. Créer le compte Auth Appwrite
    const newAccount = await account.create(
      ID.unique(),
      email,
      password,
      `${prenom} ${nom}`,
    );

    // 2. Créer l’organisation en attente
    const organisation = await databases.createDocument(
      databaseId,
      COLLECTIONS.ORGANISATIONS,
      ID.unique(),
      {
        nom: organisationNom,
        typeOrganisation: typeOrganisation || "clinique",
        email: organisationEmail || email,
        telephone: organisationTelephone || telephone || "",
        adresse: organisationAdresse || "",
        actif: false,
        dateCreation: new Date().toISOString(),
        ownerUserId: newAccount.$id,
        plan: "starter",

        // nouveaux champs si présents dans le schéma Appwrite
        statutValidation: "en_attente",
        commentaireValidation: "",
        validatedBy: null,
        dateValidation: null,
      },
      buildPermissions(newAccount.$id),
    );

    // 3. Créer le profil utilisateur admin organisation en attente
    await databases.createDocument(
      databaseId,
      COLLECTIONS.USERS,
      newAccount.$id,
      {
        prenom,
        nom,
        email,
        telephone: telephone || "",
        role: "admin_organisation",
        actif: false,
        dateCreation: new Date().toISOString(),
        organisationId: organisation.$id,
        isOwner: true,
        documents: [],

        // nouveaux champs si présents dans le schéma Appwrite
        statutValidation: "en_attente",
        commentaireValidation: "",
        validatedBy: null,
        dateValidation: null,
      },
      buildPermissions(newAccount.$id),
    );

    // 4. Pas de session automatique : le compte doit être validé d’abord
    return NextResponse.json({
      success: true,
      message:
        "Votre demande a été enregistrée. Elle sera examinée par un administrateur avant activation.",
      redirectTo: "/auth/pending",
    });
  } catch (error: any) {
    console.error("REGISTER ORGANISATION ERROR:", error);

    if (error?.code === 409) {
      return NextResponse.json(
        { error: "Un compte avec cet email existe déjà" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: error?.message || "Erreur lors de la création" },
      { status: 500 },
    );
  }
}
