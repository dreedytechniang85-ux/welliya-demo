import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  ID,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";
import { Permission, Role } from "node-appwrite";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      prenom,
      nom,
      email,
      telephone,
      password,
      specialite,
      numeroOrdre,
      etablissement,
      adresseCabinet,
      bio,
      tarifConsultation,
      tarifTeleconsultation,
      teleconsultationActive,
    } = body;

    if (
      !prenom ||
      !nom ||
      !email ||
      !telephone ||
      !password ||
      !specialite ||
      !numeroOrdre
    ) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires." },
        { status: 400 },
      );
    }

    const { users, databases } = createAdminClient();

    const account = await users.create(
      ID.unique(),
      email,
      telephone,
      password,
      `${prenom} ${nom}`,
    );

    const userDoc = await databases.createDocument(
      databaseId,
      COLLECTIONS.USERS,
      account.$id,
      {
        prenom,
        nom,
        email,
        telephone,
        role: "medecin",

        actif: false,
        dateCreation: new Date().toISOString(),

        organisationId: null,
        isOwner: false,

        typeCompte: "libre",
        modeExercice: "independant",
        peutExercerEnIndependant: true,

        statutValidation: "en_attente",
        commentaireValidation: "",
        validatedBy: null,
        dateValidation: null,

        specialite,
        numeroOrdre,
        etablissement: etablissement || "Médecin indépendant",
        adresseCabinet: adresseCabinet || "",
        bio: bio || "",

        teleconsultationActive: Boolean(teleconsultationActive),
        tarifConsultation: Number(tarifConsultation || 0),
        tarifTeleconsultation: Number(tarifTeleconsultation || 0),

        visibleAnnuaire: false,
      },
      [
        Permission.read(Role.user(account.$id)),
        Permission.update(Role.user(account.$id)),
        Permission.delete(Role.user(account.$id)),

        // Le super admin doit pouvoir lire/valider.
        // Si tu as une team Appwrite super_admin plus tard, on pourra remplacer par Role.team(...)
        Permission.read(Role.any()),
      ],
    );

    return NextResponse.json({
      success: true,
      message:
        "Votre demande médecin libre a été envoyée. Elle doit être validée par Weliya.",
      user: userDoc,
    });
  } catch (error: any) {
    console.error("REGISTER_MEDECIN_LIBRE_ERROR:", error);

    return NextResponse.json(
      {
        error:
          error?.message ||
          "Erreur lors de la création du compte médecin libre.",
      },
      { status: 500 },
    );
  }
}
