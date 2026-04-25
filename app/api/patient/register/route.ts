import { NextRequest, NextResponse } from "next/server";
import { Query } from "node-appwrite";
import {
  COLLECTIONS,
  createAdminClient,
  buildPermissions,
  ID,
  databaseId,
  SESSION_COOKIE,
} from "@/lib/server/appwrite";

type RegisterPatientBody = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  password: string;
  dateNaissance: string;
  sexe: "homme" | "femme";
  adresse: string;
  numeroCNI?: string;
  contactUrgenceNom?: string;
  contactUrgenceTelephone?: string;
};

function clearString(value?: string) {
  return value?.trim() || "";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RegisterPatientBody;

    const prenom = clearString(body.prenom);
    const nom = clearString(body.nom);
    const emailNormalized = clearString(body.email).toLowerCase();
    const telephoneNormalized = clearString(body.telephone);
    const password = body.password || "";
    const dateNaissance = clearString(body.dateNaissance);
    const sexe = body.sexe;
    const adresse = clearString(body.adresse);
    const numeroCNI = clearString(body.numeroCNI);
    const contactUrgenceNom = clearString(body.contactUrgenceNom);
    const contactUrgenceTelephone = clearString(body.contactUrgenceTelephone);

    if (
      !prenom ||
      !nom ||
      !emailNormalized ||
      !telephoneNormalized ||
      !password ||
      !dateNaissance ||
      !sexe ||
      !adresse
    ) {
      return NextResponse.json(
        { error: "Veuillez remplir tous les champs obligatoires." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Le mot de passe doit contenir au moins 8 caractères." },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();

    const { account, databases } = createAdminClient();

    // 1. Vérifier si email déjà utilisé
    const existingUsersByEmail = await databases.listDocuments(
      databaseId,
      COLLECTIONS.USERS,
      [Query.equal("email", emailNormalized)],
    );

    if (existingUsersByEmail.documents.length > 0) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cet email." },
        { status: 409 },
      );
    }

    // 2. Vérifier si téléphone déjà utilisé
    const existingUsersByPhone = await databases.listDocuments(
      databaseId,
      COLLECTIONS.USERS,
      [Query.equal("telephone", telephoneNormalized)],
    );

    if (existingUsersByPhone.documents.length > 0) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec ce numéro de téléphone." },
        { status: 409 },
      );
    }

    // 3. Créer le compte Appwrite Auth
    const authUser = await account.create(
      ID.unique(),
      emailNormalized,
      password,
      `${prenom} ${nom}`,
    );

    // 4. Créer la session
    const session = await account.createEmailPasswordSession(
      emailNormalized,
      password,
    );

    const permissions = buildPermissions(authUser.$id);

    // 5. Créer le document users
    const userDoc = await databases.createDocument(
      databaseId,
      COLLECTIONS.USERS,
      authUser.$id,
      {
        prenom,
        nom,
        email: emailNormalized,
        telephone: telephoneNormalized,
        role: "patient_libre",
        actif: true,
        dateCreation: now,
        organisationId: null,
        isOwner: false,
        statutValidation: "valide",
        commentaireValidation: "Compte patient libre créé automatiquement",
        validatedBy: null,
        dateValidation: now,
      },
      permissions,
    );

    // 6. Créer le profil étendu
    await databases.createDocument(
      databaseId,
      COLLECTIONS.PROFILS,
      authUser.$id,
      {
        userId: authUser.$id,
        prenom,
        nom,
        email: emailNormalized,
        telephone: telephoneNormalized,
        role: "patient_libre",
        dateNaissance,
        sexe,
        adresse,
        numeroCNI,
        soldePortefeuille: 0,
        contactUrgenceNom,
        contactUrgenceTelephone,
        photoUrl: "",
        dateCreation: now,
      },
      permissions,
    );

    // 7. Créer le dossier médical initial
    await databases.createDocument(
      databaseId,
      COLLECTIONS.DOSSIERS_MEDICAUX,
      authUser.$id,
      {
        patientId: authUser.$id,
        groupeSanguin: "",
        allergies: "",
        maladiesChroniques: "",
        traitementsEnCours: "",
        taille: "",
        poids: "",
        contactUrgenceNom,
        contactUrgenceTelephone,
        medecinTraitantId: "",
        dateCreation: now,
        dateMiseAJour: now,
      },
      permissions,
    );

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: userDoc.$id,
          prenom: userDoc.prenom,
          nom: userDoc.nom,
          email: userDoc.email,
          telephone: userDoc.telephone,
          role: userDoc.role,
          actif: userDoc.actif,
          dateCreation: userDoc.dateCreation,
          organisationId: userDoc.organisationId ?? null,
          isOwner: userDoc.isOwner ?? false,
          statutValidation: userDoc.statutValidation ?? "valide",
          commentaireValidation: userDoc.commentaireValidation ?? "",
          validatedBy: userDoc.validatedBy ?? null,
          dateValidation: userDoc.dateValidation ?? null,
        },
      },
      { status: 201 },
    );

    response.cookies.set(SESSION_COOKIE, session.secret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error: any) {
    console.error("Erreur inscription patient :", error);

    const message =
      error?.message || "Erreur interne lors de la création du compte.";

    if (
      message.includes("already exists") ||
      message.includes("already registered") ||
      message.includes(
        "A user with the same id, email, or phone already exists",
      )
    ) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cet email ou ce téléphone." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Impossible de créer le compte patient pour le moment." },
      { status: 500 },
    );
  }
}
