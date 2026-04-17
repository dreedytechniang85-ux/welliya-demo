import { NextResponse } from "next/server";
import {
  COLLECTIONS,
  createAdminClient,
  createSessionClient,
  databaseId,
} from "@/lib/server/appwrite";
import { Query } from "node-appwrite";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const { account: sessionAccount } = await createSessionClient();
    const currentUser = await sessionAccount.get();

    const { databases } = createAdminClient();

    const adminDoc = await databases.getDocument(
      databaseId,
      COLLECTIONS.USERS,
      currentUser.$id,
    );

    if (!adminDoc || adminDoc.role !== "super_admin") {
      return NextResponse.json(
        { error: "Accès non autorisé" },
        { status: 403 },
      );
    }

    const res = await databases.listDocuments(
      databaseId,
      COLLECTIONS.ORGANISATIONS,
      [Query.orderDesc("$createdAt"), Query.limit(200)],
    );

    return NextResponse.json({
      success: true,
      organisations: res.documents,
    });
  } catch (error: any) {
    console.error("PENDING ORGANISATIONS ERROR:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur chargement organisations" },
      { status: error?.code || 500 },
    );
  }
}
