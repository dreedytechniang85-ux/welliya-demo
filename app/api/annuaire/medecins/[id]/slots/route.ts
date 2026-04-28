import { NextRequest, NextResponse } from "next/server";
import { Query } from "node-appwrite";
import {
  COLLECTIONS,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";

function getDayOfWeek(date: Date) {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

function buildSlots(
  date: string,
  heureDebut: string,
  heureFin: string,
  duree: number,
) {
  const slots: string[] = [];

  const start = new Date(`${date}T${heureDebut}:00`);
  const end = new Date(`${date}T${heureFin}:00`);

  let current = new Date(start);

  while (current < end) {
    slots.push(current.toISOString());
    current = new Date(current.getTime() + duree * 60 * 1000);
  }

  return slots;
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const medecinId = params.id;
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");

    if (!date) {
      return NextResponse.json({ error: "Date obligatoire." }, { status: 400 });
    }

    const targetDate = new Date(`${date}T00:00:00`);
    const jourSemaine = getDayOfWeek(targetDate);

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
        { error: "Médecin non disponible." },
        { status: 404 },
      );
    }

    const disponibilitesRes = await databases.listDocuments(
      databaseId,
      COLLECTIONS.DISPONIBILITES_MEDECINS,
      [
        Query.equal("medecinId", medecinId),
        Query.equal("jourSemaine", jourSemaine),
        Query.equal("actif", true),
      ],
    );

    const rdvRes = await databases.listDocuments(
      databaseId,
      COLLECTIONS.CONSULTATIONS,
      [
        Query.equal("medecinId", medecinId),
        Query.greaterThanEqual("date", `${date}T00:00:00.000Z`),
        Query.lessThanEqual("date", `${date}T23:59:59.999Z`),
      ],
    );

    const occupiedSlots = new Set(
      rdvRes.documents.map((rdv: any) => new Date(rdv.date).toISOString()),
    );

    const slots = disponibilitesRes.documents.flatMap((dispo: any) => {
      const generated = buildSlots(
        date,
        dispo.heureDebut,
        dispo.heureFin,
        Number(dispo.dureeSlot || 30),
      );

      return generated
        .filter((slot) => !occupiedSlots.has(slot))
        .map((slot) => ({
          datetime: slot,
          heure: new Date(slot).toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          type: dispo.type,
          dureeSlot: dispo.dureeSlot,
        }));
    });

    return NextResponse.json({
      medecinId,
      date,
      slots,
    });
  } catch (error: any) {
    console.error("ERREUR SLOTS MEDECIN:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur chargement slots." },
      { status: 500 },
    );
  }
}
