import { databases } from "@/lib/appwrite";
import { ID, Permission, Role } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

export async function createConsultation(data: any, user: any) {
  if (!user) {
    throw new Error("User non défini");
  }

  return await databases.createDocument(
    DB_ID,
    COLLECTIONS.CONSULTATIONS,
    ID.unique(),
    data,
    [
      Permission.read(Role.user(user.id)),
      Permission.update(Role.user(user.id)),
      Permission.delete(Role.user(user.id)),
    ],
  );
}

export async function createOrdonnance(data: any, user: any) {
  if (!user) {
    throw new Error("User non défini");
  }

  return await databases.createDocument(
    DB_ID,
    COLLECTIONS.ORDONNANCES,
    ID.unique(),
    data,
    [
      Permission.read(Role.user(user.id)),
      Permission.update(Role.user(user.id)),
      Permission.delete(Role.user(user.id)),
    ],
  );
}
