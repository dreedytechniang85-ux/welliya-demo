import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  SESSION_COOKIE,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

type ValidationStatus = "en_attente" | "valide" | "rejete";

function resolveValidationStatus(userDoc: any): ValidationStatus {
  if (userDoc?.statutValidation) {
    return userDoc.statutValidation as ValidationStatus;
  }

  // Compatibilité avec l’existant :
  // si actif = true => on considère valide
  // sinon => en_attente
  return userDoc?.actif ? "valide" : "en_attente";
}

async function destroyCreatedSession(secret?: string) {
  if (!secret) return;

  try {
    const { account: sessionAccount } = await createSessionClient(secret);
    await sessionAccount.deleteSession("current");
  } catch (e) {
    console.error("Erreur suppression session :", e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email et mot de passe requis" },
        { status: 400 },
      );
    }

    const { account, databases } = createAdminClient();

    // 1. Créer la session Appwrite
    const session = await account.createEmailPasswordSession(email, password);

    // 2. Charger le profil user en base
    const userDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      session.userId,
    );

    if (!userDoc) {
      await destroyCreatedSession(session.secret);

      return NextResponse.json(
        { error: "Utilisateur non trouvé dans la base" },
        { status: 404 },
      );
    }

    const validationStatus = resolveValidationStatus(userDoc);

    if (validationStatus === "en_attente") {
      await destroyCreatedSession(session.secret);

      return NextResponse.json(
        { error: "Votre compte est en attente de validation" },
        { status: 403 },
      );
    }

    if (validationStatus === "rejete") {
      await destroyCreatedSession(session.secret);

      return NextResponse.json(
        {
          error:
            userDoc.commentaireValidation ||
            "Votre demande a été rejetée. Contactez l’administrateur.",
        },
        { status: 403 },
      );
    }

    if (!userDoc.actif) {
      await destroyCreatedSession(session.secret);

      return NextResponse.json(
        { error: "Votre compte est inactif" },
        { status: 403 },
      );
    }

    const response = NextResponse.json({
      success: true,
      user: {
        id: userDoc.$id,
        prenom: userDoc.prenom,
        nom: userDoc.nom,
        email: userDoc.email,
        telephone: userDoc.telephone,
        role: userDoc.role,
        dateCreation: userDoc.dateCreation,
        actif: userDoc.actif,
        organisationId: userDoc.organisationId ?? null,
        isOwner: userDoc.isOwner ?? false,

        // optionnel / futur
        statutValidation: userDoc.statutValidation ?? validationStatus,
        commentaireValidation: userDoc.commentaireValidation ?? "",
      },
    });

    response.cookies.set(SESSION_COOKIE, session.secret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(session.expire),
    });

    return response;
  } catch (error: any) {
    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur de connexion" },
      { status: 401 },
    );
  }
}
