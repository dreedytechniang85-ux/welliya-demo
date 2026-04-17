import { NextResponse } from "next/server";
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

  return userDoc?.actif ? "valide" : "en_attente";
}

export async function GET() {
  try {
    const { account } = await createSessionClient();
    const me = await account.get();

    const { databases } = createAdminClient();

    const userDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      me.$id,
    );

    if (!userDoc) {
      const response = NextResponse.json({ user: null }, { status: 200 });
      response.cookies.set(SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
      });
      return response;
    }

    const validationStatus = resolveValidationStatus(userDoc);

    if (!userDoc.actif || validationStatus !== "valide") {
      try {
        await account.deleteSession("current");
      } catch (e) {
        console.error("Erreur suppression session /me :", e);
      }

      const response = NextResponse.json({ user: null }, { status: 200 });
      response.cookies.set(SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
      });
      return response;
    }

    return NextResponse.json({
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
  } catch (error) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
