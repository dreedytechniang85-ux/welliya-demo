import { NextRequest, NextResponse } from "next/server";
import { ID, Permission, Role } from "node-appwrite";
import {
  COLLECTIONS,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const medecinId = params.id;
    const body = await req.json();

    const {
      patientNom,
      patientEmail,
      patientTelephone,
      date,
      heure,
      type,
      motif,
    } = body;

    if (!medecinId || !patientNom || !patientTelephone || !date || !heure) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires." },
        { status: 400 },
      );
    }

    const { databases } = createAdminClient();

    const medecin = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      medecinId,
    );

    if (
      medecin.role !== "medecin" ||
      medecin.actif !== true ||
      medecin.statutValidation !== "valide" ||
      medecin.visibleAnnuaire !== true
    ) {
      return NextResponse.json(
        { error: "Médecin non disponible pour rendez-vous." },
        { status: 403 },
      );
    }

    const rdvDate = new Date(`${date}T${heure}:00`).toISOString();

    const montant =
      type === "teleconsultation"
        ? Number(medecin.tarifTeleconsultation || 0)
        : Number(medecin.tarifConsultation || 0);

    const rdv = await databases.createDocument(
      databaseId,
      COLLECTIONS.CONSULTATIONS,
      ID.unique(),
      {
        organisationId: null,
        medecinId,
        assureId: "",
        patientNom,
        patientEmail: patientEmail || "",
        patientTelephone,
        date: rdvDate,
        type: type === "teleconsultation" ? "teleconsultation" : "presentiel",
        motif: motif || "Demande de rendez-vous",
        diagnostic: "",
        notes: "",
        statut: "demande_rdv",
        montant,
        source: "annuaire",
      },
      [
        Permission.read(Role.user(medecinId)),
        Permission.update(Role.user(medecinId)),
        Permission.delete(Role.user(medecinId)),
      ],
    );

    return NextResponse.json({
      success: true,
      rdv,
    });
  } catch (error: any) {
    console.error("ERREUR CREATION RDV ANNUAIRE:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur création rendez-vous." },
      { status: 500 },
    );
  }
}
