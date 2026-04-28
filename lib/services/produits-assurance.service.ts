import { Query } from "appwrite";
import { databases } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

type Produit = {
  id: string;
  nom: string;
  typeAssurance: string;
  statut: string;
  primeMensuelle?: number;
};

function toDoc(doc: any): Produit {
  return {
    ...doc,
    id: doc.$id,
  };
}

export async function getProduits(organisationId: string) {
  const res = await databases.listDocuments(
    DB_ID,
    COLLECTIONS.PRODUITS_ASSURANCE,
    [Query.equal("organisationId", organisationId), Query.limit(100)],
  );

  return res.documents.map(toDoc);
}

export async function createProduit(data: any) {
  const doc = await databases.createDocument(
    DB_ID,
    COLLECTIONS.PRODUITS_ASSURANCE,
    "unique()",
    data,
  );

  return toDoc(doc);
}

export async function getProduitById(id: string) {
  const doc = await databases.getDocument(
    DB_ID,
    COLLECTIONS.PRODUITS_ASSURANCE,
    id,
  );

  return toDoc(doc);
}
