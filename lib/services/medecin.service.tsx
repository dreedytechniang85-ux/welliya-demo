import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";

const DB = "69c6914b00024124327c";

export async function getMedecinProfil(userId: string) {
  const res = await databases.listDocuments(DB, "profils", [
    Query.equal("userId", userId),
  ]);

  return res.documents[0];
}
