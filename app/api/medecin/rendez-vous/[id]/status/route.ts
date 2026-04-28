import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";

import {
  sendRdvConfirmationEmail,
  sendRdvRefusEmail,
} from "@/lib/server/email.service";

type StatutRdv = "demande_rdv" | "confirme" | "refuse";

function isValidStatus(value: any): value is StatutRdv {
  return ["demande_rdv", "confirme", "refuse"].includes(value);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const rdvId = params.id;
    const body = await req.json();
    const { statut } = body;

    if (!rdvId || !isValidStatus(statut)) {
      return NextResponse.json(
        { error: "Paramètres invalides." },
        { status: 400 },
      );
    }

    // 🔐 session médecin
    const { account } = await createSessionClient();
    const me = await account.get();

    const { databases } = createAdminClient();

    const currentUser = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      me.$id,
    );

    if (currentUser.role !== "medecin") {
      return NextResponse.json(
        { error: "Accès non autorisé." },
        { status: 403 },
      );
    }

    // 📄 récupérer le RDV
    const rdv = await databases.getDocument(
      databaseId,
      COLLECTIONS.CONSULTATIONS,
      rdvId,
    );

    if (rdv.medecinId !== me.$id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas modifier ce rendez-vous." },
        { status: 403 },
      );
    }

    // 🔄 update statut
    const updated = await databases.updateDocument(
      databaseId,
      COLLECTIONS.CONSULTATIONS,
      rdvId,
      {
        statut,
      },
    );

    // 📧 ENVOI EMAIL
    if (rdv.patientEmail && (statut === "confirme" || statut === "refuse")) {
      const medecinNom = `${currentUser.prenom} ${currentUser.nom}`;

      if (statut === "confirme") {
        await sendRdvConfirmationEmail({
          to: rdv.patientEmail,
          patientNom: rdv.patientNom || "Patient",
          medecinNom,
          date: rdv.date,
          type:
            rdv.type === "teleconsultation" ? "Téléconsultation" : "Présentiel",
        });
      }

      if (statut === "refuse") {
        await sendRdvRefusEmail({
          to: rdv.patientEmail,
          patientNom: rdv.patientNom || "Patient",
          medecinNom,
          date: rdv.date,
        });
      }
    }

    return NextResponse.json({
      success: true,
      rdv: updated,
    });
  } catch (error: any) {
    console.error("UPDATE_RDV_STATUS_ERROR:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur serveur." },
      { status: 500 },
    );
  }
}
