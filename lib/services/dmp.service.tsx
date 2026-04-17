import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

export async function getDMP(userId: string) {
  const dossier = await databases.listDocuments(DB_ID, "dossiers_medicaux", [
    Query.equal("assureId", userId),
  ]);

  const consultations = await databases.listDocuments(DB_ID, "consultations", [
    Query.equal("assureId", userId),
  ]);

  const ordonnances = await databases.listDocuments(
    DB_ID,
    "ordonnances",
    [Query.equal("assureId", userId)], // ✅ FIX IMPORTANT
  );

  const antecedents = await databases.listDocuments(DB_ID, "antecedents", [
    Query.equal("assureId", userId),
  ]);

  return {
    dossier: dossier.documents[0],
    consultations: consultations.documents,
    ordonnances: ordonnances.documents,
    antecedents: antecedents.documents,
  };
}
