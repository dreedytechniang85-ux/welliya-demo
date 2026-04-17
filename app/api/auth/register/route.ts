import { NextRequest, NextResponse } from "next/server";
import {
  COLLECTIONS,
  ID,
  buildPermissions,
  createAdminClient,
  databaseId,
} from "@/lib/server/appwrite";
import type { UserRole } from "@/types";

type RegisterMetadata = {
  dateNaissance?: string;
  adresse?: string;
  numeroCNI?: string;

  specialite?: string;
  numeroOrdre?: string;
  etablissement?: string;

  societe?: string;
  numeroAgrement?: string;
  typeAssurance?: string;

  pharmacie?: string;
  numeroPharmacie?: string;
  adressePharmacie?: string;

  raisonSociale?: string;
  ninea?: string;
  secteurActivite?: string;
  nombreEmployes?: string;
  responsableRH?: string;
  telephoneRH?: string;
  adresseSiege?: string;
};

const ALLOWED_ROLES: UserRole[] = [
  "assure",
  "medecin",
  "assureur",
  "pharmacien",
  "entreprise",
  "patient_libre",
];

const STORAGE_BUCKET_ID =
  process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || "69c68ddc003c11769e43";

function isAllowedRole(role: string): role is UserRole {
  return ALLOWED_ROLES.includes(role as UserRole);
}

function parseMetadata(raw: FormDataEntryValue | null): RegisterMetadata {
  if (!raw || typeof raw !== "string") return {};

  try {
    return JSON.parse(raw) as RegisterMetadata;
  } catch {
    return {};
  }
}

function validateByRole(
  role: UserRole,
  metadata: RegisterMetadata,
): string | null {
  if (role === "assure" || role === "patient_libre") {
    if (!metadata.dateNaissance || !metadata.adresse || !metadata.numeroCNI) {
      return "Veuillez compléter les informations personnelles obligatoires.";
    }
  }

  if (role === "medecin") {
    if (
      !metadata.specialite ||
      !metadata.numeroOrdre ||
      !metadata.etablissement
    ) {
      return "Veuillez compléter les informations professionnelles du médecin.";
    }
  }

  if (role === "assureur") {
    if (
      !metadata.societe ||
      !metadata.numeroAgrement ||
      !metadata.typeAssurance
    ) {
      return "Veuillez compléter les informations de l’assureur.";
    }
  }

  if (role === "pharmacien") {
    if (
      !metadata.pharmacie ||
      !metadata.numeroPharmacie ||
      !metadata.adressePharmacie
    ) {
      return "Veuillez compléter les informations de la pharmacie.";
    }
  }

  if (role === "entreprise") {
    if (
      !metadata.raisonSociale ||
      !metadata.ninea ||
      !metadata.secteurActivite
    ) {
      return "Veuillez compléter les informations de l’entreprise.";
    }
  }

  return null;
}

async function uploadDocuments(storage: any, files: File[]): Promise<string[]> {
  const uploadedIds: string[] = [];

  for (const file of files) {
    if (!file || typeof file === "string") continue;
    if (file.size <= 0) continue;

    const uploaded = await storage.createFile(
      STORAGE_BUCKET_ID,
      ID.unique(),
      file,
    );

    uploadedIds.push(uploaded.$id);
  }

  return uploadedIds;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const roleRaw = formData.get("role");
    const prenomRaw = formData.get("prenom");
    const nomRaw = formData.get("nom");
    const telephoneRaw = formData.get("telephone");
    const emailRaw = formData.get("email");
    const passwordRaw = formData.get("password");
    const metadataRaw = formData.get("metadata");

    const role = typeof roleRaw === "string" ? roleRaw.trim() : "";
    const prenom = typeof prenomRaw === "string" ? prenomRaw.trim() : "";
    const nom = typeof nomRaw === "string" ? nomRaw.trim() : "";
    const telephone =
      typeof telephoneRaw === "string" ? telephoneRaw.trim() : "";
    const email = typeof emailRaw === "string" ? emailRaw.trim() : "";
    const password = typeof passwordRaw === "string" ? passwordRaw.trim() : "";

    if (!role || !isAllowedRole(role)) {
      return NextResponse.json({ error: "Rôle invalide." }, { status: 400 });
    }

    if (!prenom || !nom || !email || !password) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires." },
        { status: 400 },
      );
    }

    const metadata = parseMetadata(metadataRaw);
    const roleValidationError = validateByRole(role, metadata);

    if (roleValidationError) {
      return NextResponse.json({ error: roleValidationError }, { status: 400 });
    }

    const documentEntries = formData.getAll("documents");
    const files = documentEntries.filter(
      (entry): entry is File => entry instanceof File,
    );

    const { account, databases, storage } = createAdminClient();

    // 1. Créer le compte auth Appwrite
    const newAccount = await account.create(
      ID.unique(),
      email,
      password,
      `${prenom} ${nom}`,
    );

    // 2. Upload des documents
    const documentIds = await uploadDocuments(storage, files);

    // 3. Construire le document user
    //    On garde ici les champs communs + quelques champs métier
    //    déjà cohérents avec tes types. Si certains attributs
    //    n’existent pas encore dans Appwrite, crée-les d’abord.
    const userPayload: Record<string, any> = {
      prenom,
      nom,
      email,
      telephone,
      role,
      documents: documentIds,
      actif: false,
      dateCreation: new Date().toISOString(),
      organisationId: null,
      isOwner: false,

      // workflow validation
      statutValidation: "en_attente",
      commentaireValidation: "",
      validatedBy: null,
      dateValidation: null,
    };

    // Champs spécifiques selon le rôle
    if (role === "assure" || role === "patient_libre") {
      userPayload.dateNaissance = metadata.dateNaissance || "";
      userPayload.adresse = metadata.adresse || "";
      userPayload.numeroCNI = metadata.numeroCNI || "";

      if (role === "patient_libre") {
        userPayload.soldePortefeuille = 0;
      }
    }

    if (role === "medecin") {
      userPayload.specialite = metadata.specialite || "";
      userPayload.numeroOrdre = metadata.numeroOrdre || "";
      userPayload.etablissement = metadata.etablissement || "";
      userPayload.teleconsultationActive = false;
      userPayload.tarifConsultation = 0;
      userPayload.tarifTeleconsultation = 0;
    }

    if (role === "assureur") {
      userPayload.societe = metadata.societe || "";
      userPayload.numeroAgrement = metadata.numeroAgrement || "";
      userPayload.typeAssurance = metadata.typeAssurance
        ? [metadata.typeAssurance]
        : [];
    }

    if (role === "pharmacien") {
      userPayload.pharmacie = metadata.pharmacie || "";
      userPayload.numeroPharmacie = metadata.numeroPharmacie || "";
      userPayload.adressePharmacie = metadata.adressePharmacie || "";
    }

    if (role === "entreprise") {
      userPayload.raisonSociale = metadata.raisonSociale || "";
      userPayload.ninea = metadata.ninea || "";
      userPayload.secteurActivite = metadata.secteurActivite || "";
      userPayload.nombreEmployes = Number(metadata.nombreEmployes || 0);
      userPayload.adresseSiege = metadata.adresseSiege || "";
      userPayload.responsableRH = metadata.responsableRH || "";
      userPayload.telephoneRH = metadata.telephoneRH || "";
    }

    // 4. Créer le document utilisateur
    await databases.createDocument(
      databaseId,
      COLLECTIONS.USERS,
      newAccount.$id,
      userPayload,
      buildPermissions(newAccount.$id),
    );

    return NextResponse.json({
      success: true,
      message:
        "Votre demande a été enregistrée. Elle sera examinée avant activation.",
      redirectTo: "/auth/pending",
    });
  } catch (error: any) {
    console.error("REGISTER ERROR:", error);

    if (error?.code === 409) {
      return NextResponse.json(
        { error: "Un compte avec cet email existe déjà." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: error?.message || "Erreur lors de l’inscription." },
      { status: error?.code || 500 },
    );
  }
}
