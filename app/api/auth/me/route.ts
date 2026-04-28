import { NextResponse } from "next/server";
import {
  COLLECTIONS,
  SESSION_COOKIE,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

type ValidationStatus = "en_attente" | "valide" | "rejete";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function resolveValidationStatus(userDoc: any): ValidationStatus {
  if (userDoc?.statutValidation) {
    return userDoc.statutValidation as ValidationStatus;
  }

  return userDoc?.actif ? "valide" : "en_attente";
}

function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return response;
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
      return clearSessionCookie(
        NextResponse.json({ user: null }, { status: 200 }),
      );
    }

    const validationStatus = resolveValidationStatus(userDoc);

    if (!userDoc.actif || validationStatus !== "valide") {
      try {
        await account.deleteSession("current");
      } catch (e) {
        console.error("Erreur suppression session /api/auth/me :", e);
      }

      return clearSessionCookie(
        NextResponse.json({ user: null }, { status: 200 }),
      );
    }

    return NextResponse.json({
      user: {
        id: userDoc.$id,
        prenom: userDoc.prenom,
        nom: userDoc.nom,
        email: userDoc.email,
        telephone: userDoc.telephone,
        role: userDoc.role,
        avatar: userDoc.avatar ?? "",
        dateCreation: userDoc.dateCreation,
        actif: userDoc.actif,

        organisationId: userDoc.organisationId ?? null,
        isOwner: userDoc.isOwner ?? false,

        statutValidation: userDoc.statutValidation ?? validationStatus,
        commentaireValidation: userDoc.commentaireValidation ?? "",
        validatedBy: userDoc.validatedBy ?? null,
        dateValidation: userDoc.dateValidation ?? null,

        // ✅ important médecin libre
        typeCompte: userDoc.typeCompte ?? null,
        modeExercice: userDoc.modeExercice ?? null,
        peutExercerEnIndependant: userDoc.peutExercerEnIndependant ?? false,
        visibleAnnuaire: userDoc.visibleAnnuaire ?? false,

        // ✅ utile profil médecin libre
        specialite: userDoc.specialite ?? "",
        numeroOrdre: userDoc.numeroOrdre ?? "",
        etablissement: userDoc.etablissement ?? "",
        adresseCabinet: userDoc.adresseCabinet ?? "",
        teleconsultationActive: userDoc.teleconsultationActive ?? false,
        tarifConsultation: userDoc.tarifConsultation ?? 0,
        tarifTeleconsultation: userDoc.tarifTeleconsultation ?? 0,
      },
    });
  } catch (error) {
    console.error("Erreur /api/auth/me :", error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
