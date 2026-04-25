import { NextRequest, NextResponse } from "next/server";
import { Query } from "node-appwrite";
import {
  COLLECTIONS,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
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

    if (!userDoc || userDoc.role !== "patient_libre") {
      return NextResponse.json(
        { error: "Accès non autorisé." },
        { status: 403 },
      );
    }

    const profils = await databases.listDocuments(
      databaseId,
      COLLECTIONS.PROFILS,
      [Query.equal("userId", me.$id)],
    );

    const profilDoc = profils.documents[0] ?? null;

    return NextResponse.json({
      user: {
        id: userDoc.$id,
        prenom: userDoc.prenom ?? "",
        nom: userDoc.nom ?? "",
        email: userDoc.email ?? "",
        telephone: userDoc.telephone ?? "",
        role: userDoc.role ?? "patient_libre",
        dateCreation: userDoc.dateCreation ?? "",
      },
      profil: {
        userId: profilDoc?.userId ?? me.$id,
        dateNaissance: profilDoc?.dateNaissance ?? "",
        sexe: profilDoc?.sexe ?? "",
        adresse: profilDoc?.adresse ?? "",
        numeroCNI: profilDoc?.numeroCNI ?? "",
        contactUrgenceNom: profilDoc?.contactUrgenceNom ?? "",
        contactUrgenceTelephone: profilDoc?.contactUrgenceTelephone ?? "",
        photoUrl: profilDoc?.photoUrl ?? "",
      },
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/profil :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de charger le profil." },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { account } = await createSessionClient();
    const me = await account.get();

    const { databases } = createAdminClient();

    const userDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      me.$id,
    );

    if (!userDoc || userDoc.role !== "patient_libre") {
      return NextResponse.json(
        { error: "Accès non autorisé." },
        { status: 403 },
      );
    }

    const body = await req.json();

    const userPayload = {
      prenom: cleanString(body.prenom),
      nom: cleanString(body.nom),
      telephone: cleanString(body.telephone),
    };

    const profilPayload = {
      dateNaissance: cleanString(body.dateNaissance),
      sexe: cleanString(body.sexe),
      adresse: cleanString(body.adresse),
      numeroCNI: cleanString(body.numeroCNI),
      contactUrgenceNom: cleanString(body.contactUrgenceNom),
      contactUrgenceTelephone: cleanString(body.contactUrgenceTelephone),
      photoUrl: cleanString(body.photoUrl),
    };

    if (!userPayload.prenom || !userPayload.nom || !userPayload.telephone) {
      return NextResponse.json(
        { error: "Prénom, nom et téléphone sont obligatoires." },
        { status: 400 },
      );
    }

    const updatedUser = await databases.updateDocument(
      databaseId,
      COLLECTIONS.USERS,
      me.$id,
      userPayload,
    );

    const profils = await databases.listDocuments(
      databaseId,
      COLLECTIONS.PROFILS,
      [Query.equal("userId", me.$id)],
    );

    let updatedProfil: any = null;

    if (profils.documents.length > 0) {
      updatedProfil = await databases.updateDocument(
        databaseId,
        COLLECTIONS.PROFILS,
        profils.documents[0].$id,
        profilPayload,
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.$id,
        prenom: updatedUser.prenom ?? "",
        nom: updatedUser.nom ?? "",
        email: updatedUser.email ?? "",
        telephone: updatedUser.telephone ?? "",
      },
      profil: {
        dateNaissance:
          updatedProfil?.dateNaissance ?? profilPayload.dateNaissance,
        sexe: updatedProfil?.sexe ?? profilPayload.sexe,
        adresse: updatedProfil?.adresse ?? profilPayload.adresse,
        numeroCNI: updatedProfil?.numeroCNI ?? profilPayload.numeroCNI,
        contactUrgenceNom:
          updatedProfil?.contactUrgenceNom ?? profilPayload.contactUrgenceNom,
        contactUrgenceTelephone:
          updatedProfil?.contactUrgenceTelephone ??
          profilPayload.contactUrgenceTelephone,
        photoUrl: updatedProfil?.photoUrl ?? profilPayload.photoUrl,
      },
    });
  } catch (error: any) {
    console.error("Erreur PATCH /api/patient/profil :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de mettre à jour le profil." },
      { status: 500 },
    );
  }
}
