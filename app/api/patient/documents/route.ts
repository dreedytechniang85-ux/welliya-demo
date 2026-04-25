import { NextRequest, NextResponse } from "next/server";
import { ID, Query } from "node-appwrite";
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

export async function GET() {
  try {
    const { account } = await createSessionClient();
    const me = await account.get();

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

    const result = await databases.listDocuments(
      databaseId,
      COLLECTIONS.DOCUMENTS_MEDICAUX,
      [Query.equal("patientId", me.$id), Query.orderDesc("dateCreation")],
    );

    const documents = result.documents.map((doc) => ({
      id: doc.$id,
      patientId: doc.patientId ?? "",
      titre: doc.titre ?? "",
      typeDocument: doc.typeDocument ?? "autre",
      description: doc.description ?? "",
      fileId: doc.fileId ?? "",
      fileName: doc.fileName ?? "",
      mimeType: doc.mimeType ?? "",
      fileSize: doc.fileSize ?? 0,
      dateDocument: doc.dateDocument ?? "",
      dateCreation: doc.dateCreation ?? "",
      uploadedBy: doc.uploadedBy ?? "",
      visibilite: doc.visibilite ?? "prive",
    }));

    return NextResponse.json({ documents });
  } catch (error: any) {
    console.error("Erreur GET /api/patient/documents :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible de charger les documents." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { account } = await createSessionClient();
    const me = await account.get();

    const { databases, storage } = createAdminClient();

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

    const formData = await req.formData();

    const titre = cleanString(formData.get("titre"));
    const typeDocument = cleanString(formData.get("typeDocument"));
    const description = cleanString(formData.get("description"));
    const dateDocument = cleanString(formData.get("dateDocument"));
    const visibilite = cleanString(formData.get("visibilite")) || "prive";
    const file = formData.get("file") as File | null;

    if (!titre || !typeDocument || !dateDocument || !file) {
      return NextResponse.json(
        {
          error:
            "Veuillez remplir tous les champs obligatoires et joindre un fichier.",
        },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await storage.createFile(
      process.env.APPWRITE_BUCKET_ID!,
      ID.unique(),
      new File([buffer], file.name, { type: file.type }),
      buildPermissions(me.$id),
    );

    const now = new Date().toISOString();

    const doc = await databases.createDocument(
      databaseId,
      COLLECTIONS.DOCUMENTS_MEDICAUX,
      ID.unique(),
      {
        patientId: me.$id,
        titre,
        typeDocument,
        description,
        fileId: uploaded.$id,
        fileName: file.name,
        mimeType: file.type || "",
        fileSize: file.size || 0,
        dateDocument,
        dateCreation: now,
        uploadedBy: me.$id,
        visibilite,
      },

      buildPermissions(me.$id),
    );
    await logJournalDMP({
      patientId: me.$id,
      utilisateurId: me.$id,
      utilisateurNom: `${userDoc.prenom ?? ""} ${userDoc.nom ?? ""}`.trim(),
      roleUtilisateur: userDoc.role,
      action: "modification",
      ressource: "document_medical",
      ressourceId: doc.$id,
      details: `Ajout du document médical : ${doc.titre ?? "Document"}`,
    });

    return NextResponse.json(
      {
        success: true,
        document: {
          id: doc.$id,
          patientId: doc.patientId,
          titre: doc.titre,
          typeDocument: doc.typeDocument,
          description: doc.description,
          fileId: doc.fileId,
          fileName: doc.fileName,
          mimeType: doc.mimeType,
          fileSize: doc.fileSize,
          dateDocument: doc.dateDocument,
          dateCreation: doc.dateCreation,
          uploadedBy: doc.uploadedBy,
          visibilite: doc.visibilite,
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Erreur POST /api/patient/documents :", error);
    return NextResponse.json(
      { error: error?.message || "Impossible d'ajouter le document médical." },
      { status: 500 },
    );
  }
}
