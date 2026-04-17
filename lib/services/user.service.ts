import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

export interface UserDisplayMap {
  [userId: string]: string;
}

export async function getUsersDisplayMap(userIds: string[]) {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));

  if (uniqueIds.length === 0) {
    return {} as UserDisplayMap;
  }

  const userMap: UserDisplayMap = {};

  for (const userId of uniqueIds) {
    try {
      const user = await databases.getDocument(
        DB_ID,
        COLLECTIONS.USERS,
        userId,
      );

      const fullName = `${user.prenom || ""} ${user.nom || ""}`.trim();

      userMap[userId] = fullName || user.email || userId;
    } catch (error) {
      console.error(`Erreur chargement utilisateur ${userId} :`, error);
      userMap[userId] = userId;
    }
  }

  return userMap;
}
