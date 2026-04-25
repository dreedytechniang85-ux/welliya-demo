import { NextRequest, NextResponse } from "next/server";
import { Query } from "node-appwrite";
import {
  COLLECTIONS,
  buildPermissions,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";
import { logJournalDMP } from "@/lib/server/journal-dmp";

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

async function getCurrentPatientUser() {
  try {
    const { account } = await createSessionClient();
    const me = await account.get();
    return { me, error: null };
  } catch (error: any) {
    console.error("Erreur session patient DMP :", error);
    return { me: null, error };
  }
}

export async function GET() {
  try {
    // 1. Vérifier la session utilisateur
    const { me, error: sessionError } = await getCurrentPatientUser();

    if (!me) {
      return NextResponse.json(
        {
          error: "Session invalide ou expirée.",
          details: sessionError?.message ?? null,
        },
        { status: 401 },
      );
    }

    // 2. Utiliser le client admin pour le reste
    const { databases } = createAdminClient();

    // 3. Vérifier l'utilisateur
    let userDoc: any = null;
    try {
      userDoc = await databases.getDocument(
        databaseId,
        COLLECTIONS.USERS,
        me.$id,
      );
    } catch (error: any) {
      console.error("Erreur lecture userDoc DMP :", error);
      return NextResponse.json(
        { error: "Utilisateur introuvable." },
        { status: 404 },
      );
    }

    if (!userDoc || userDoc.role !== "patient_libre") {
      return NextResponse.json(
        { error: "Accès non autorisé." },
        { status: 403 },
      );
    }

    // 4. Lire le profil
    let profilDoc: any = null;
    try {
      const profils = await databases.listDocuments(
        databaseId,
        COLLECTIONS.PROFILS,
        [Query.equal("userId", me.$id)],
      );
      profilDoc = profils.documents[0] ?? null;
    } catch (error) {
      console.error("Erreur lecture profil DMP :", error);
      profilDoc = null;
    }

    // 5. Lire ou recréer le DMP
    let dmpDoc: any = null;

    try {
      dmpDoc = await databases.getDocument(
        databaseId,
        COLLECTIONS.DOSSIERS_MEDICAUX,
        me.$id,
      );
    } catch (error: any) {
      console.error("Erreur lecture DMP, tentative de recréation :", error);

      try {
        const now = new Date().toISOString();

        dmpDoc = await databases.createDocument(
          databaseId,
          COLLECTIONS.DOSSIERS_MEDICAUX,
          me.$id,
          {
            patientId: me.$id,
            groupeSanguin: "",
            allergies: "",
            maladiesChroniques: "",
            traitementsEnCours: "",
            taille: "",
            poids: "",
            contactUrgenceNom: profilDoc?.contactUrgenceNom ?? "",
            contactUrgenceTelephone: profilDoc?.contactUrgenceTelephone ?? "",
            medecinTraitantId: "",
            dateCreation: now,
            dateMiseAJour: now,
          },
          buildPermissions(me.$id),
        );
      } catch (createError: any) {
        console.error("Erreur recréation DMP :", createError);
        return NextResponse.json(
          {
            error: "Impossible de charger ou recréer le dossier médical.",
            details: createError?.message ?? null,
          },
          { status: 500 },
        );
      }
    }
    await logJournalDMP({
      patientId: me.$id,
      utilisateurId: me.$id,
      utilisateurNom: `${userDoc.prenom ?? ""} ${userDoc.nom ?? ""}`.trim(),
      roleUtilisateur: userDoc.role,
      action: "lecture",
      ressource: "dossier_medical",
      ressourceId: me.$id,
      details: "Consultation du DMP par le patient",
    });

    return NextResponse.json({
      user: {
        id: userDoc.$id,
        prenom: userDoc.prenom ?? "",
        nom: userDoc.nom ?? "",
        email: userDoc.email ?? "",
        telephone: userDoc.telephone ?? "",
      },
      profil: {
        dateNaissance: profilDoc?.dateNaissance ?? "",
        sexe: profilDoc?.sexe ?? "",
        adresse: profilDoc?.adresse ?? "",
        numeroCNI: profilDoc?.numeroCNI ?? "",
        contactUrgenceNom: profilDoc?.contactUrgenceNom ?? "",
        contactUrgenceTelephone: profilDoc?.contactUrgenceTelephone ?? "",
      },
      dmp: {
        patientId: dmpDoc?.patientId ?? me.$id,
        groupeSanguin: dmpDoc?.groupeSanguin ?? "",
        allergies: dmpDoc?.allergies ?? "",
        maladiesChroniques: dmpDoc?.maladiesChroniques ?? "",
        traitementsEnCours: dmpDoc?.traitementsEnCours ?? "",
        taille: dmpDoc?.taille ?? "",
        poids: dmpDoc?.poids ?? "",
        contactUrgenceNom:
          dmpDoc?.contactUrgenceNom ?? profilDoc?.contactUrgenceNom ?? "",
        contactUrgenceTelephone:
          dmpDoc?.contactUrgenceTelephone ??
          profilDoc?.contactUrgenceTelephone ??
          "",
        medecinTraitantId: dmpDoc?.medecinTraitantId ?? "",
        dateCreation: dmpDoc?.dateCreation ?? "",
        dateMiseAJour: dmpDoc?.dateMiseAJour ?? "",
      },
    });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/dmp :", error);
    return NextResponse.json(
      {
        error: "Impossible de charger le dossier médical.",
        details: error?.message ?? null,
      },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { me, error: sessionError } = await getCurrentPatientUser();

    if (!me) {
      return NextResponse.json(
        {
          error: "Session invalide ou expirée.",
          details: sessionError?.message ?? null,
        },
        { status: 401 },
      );
    }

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

    const payload = {
      groupeSanguin: cleanString(body.groupeSanguin),
      allergies: cleanString(body.allergies),
      maladiesChroniques: cleanString(body.maladiesChroniques),
      traitementsEnCours: cleanString(body.traitementsEnCours),
      taille: cleanString(body.taille),
      poids: cleanString(body.poids),
      contactUrgenceNom: cleanString(body.contactUrgenceNom),
      contactUrgenceTelephone: cleanString(body.contactUrgenceTelephone),
      dateMiseAJour: new Date().toISOString(),
    };

    const updated = await databases.updateDocument(
      databaseId,
      COLLECTIONS.DOSSIERS_MEDICAUX,
      me.$id,
      payload,
    );
    await logJournalDMP({
      patientId: me.$id,
      utilisateurId: me.$id,
      utilisateurNom: `${userDoc.prenom ?? ""} ${userDoc.nom ?? ""}`.trim(),
      roleUtilisateur: userDoc.role,
      action: "modification",
      ressource: "dossier_medical",
      ressourceId: me.$id,
      details: "Mise à jour du DMP par le patient",
    });

    return NextResponse.json({
      success: true,
      dmp: updated,
    });
  } catch (error: any) {
    console.error("Erreur PATCH /api/patient/dmp :", error);
    return NextResponse.json(
      {
        error: "Impossible de mettre à jour le DMP.",
        details: error?.message ?? null,
      },
      { status: 500 },
    );
  }
}
