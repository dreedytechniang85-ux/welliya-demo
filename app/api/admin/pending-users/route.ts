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

    const res = await databases.listDocuments(databaseId, COLLECTIONS.USERS, [
      Query.orderDesc("$createdAt"),
      Query.limit(200),
    ]);

    const users = res.documents.filter((u: any) => {
      return u.role === "patient_libre" || u.typeCompte === "libre";
    });

    return NextResponse.json({
      success: true,
      users,
    });
  } catch (error: any) {
    console.error("PENDING USERS ERROR:", error);

    return NextResponse.json(
      { error: error?.message || "Erreur chargement utilisateurs" },
      { status: error?.code || 500 },
    );
  }
}
