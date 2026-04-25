"use client";

import { useEffect, useMemo, useState } from "react";
import { databases, client } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Input } from "@/components/ui/input";

type JournalItem = {
  id: string;
  date: string;
  type: string;
  titre: string;
  details: string;
  utilisateur?: string;
};

export default function AdminOrganisationJournalPage() {
  const { user } = useAuth();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [feedbackError, setFeedbackError] = useState("");

  const fetchUsers = async () => {
    if (!user?.organisationId) {
      setUsers([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setFeedbackError("");

      const res = await databases.listDocuments(DB_ID, COLLECTIONS.USERS, [
        Query.equal("organisationId", user.organisationId),
        Query.orderDesc("dateCreation"),
      ]);

      setUsers(res.documents);
    } catch (error) {
      console.error("Erreur chargement journal :", error);
      setFeedbackError("Erreur lors du chargement du journal.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [user?.organisationId]);

  useEffect(() => {
    if (!user?.organisationId) return;

    const unsubscribe = client.subscribe(
      `databases.${DB_ID}.collections.${COLLECTIONS.USERS}.documents`,
      () => {
        fetchUsers();
      },
    );

    return () => unsubscribe();
  }, [user?.organisationId]);

  const journal = useMemo<JournalItem[]>(() => {
    return users
      .map((u) => {
        const nomComplet = `${u.prenom || ""} ${u.nom || ""}`.trim();

        return {
          id: u.$id,
          date: u.dateValidation || u.dateCreation || u.$createdAt,
          type: u.statutValidation || "creation",
          titre:
            u.statutValidation === "valide"
              ? "Compte validé"
              : u.statutValidation === "rejete"
                ? "Compte rejeté"
                : "Compte créé / en attente",
          details: `${nomComplet || u.email} — rôle : ${u.role}`,
          utilisateur: u.email,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.date || "").getTime() - new Date(a.date || "").getTime(),
      );
  }, [users]);

  const filteredJournal = useMemo(() => {
    if (!search.trim()) return journal;

    const value = search.toLowerCase();

    return journal.filter(
      (item) =>
        item.titre.toLowerCase().includes(value) ||
        item.details.toLowerCase().includes(value) ||
        item.type.toLowerCase().includes(value) ||
        item.utilisateur?.toLowerCase().includes(value),
    );
  }, [journal, search]);

  return (
    <ProtectedRoute allowedRoles={["admin_organisation"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Journal organisation</h1>
          <p className="text-muted-foreground">
            Historique simplifié des créations et validations de comptes.
          </p>
        </div>

        {feedbackError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {feedbackError}
          </div>
        )}

        <Input
          placeholder="Rechercher dans le journal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />

        {loading ? (
          <p>Chargement...</p>
        ) : filteredJournal.length === 0 ? (
          <div className="rounded-lg border bg-white p-6 text-sm text-muted-foreground">
            Aucun élément trouvé dans le journal.
          </div>
        ) : (
          <div className="rounded-lg border bg-white shadow-sm">
            <div className="divide-y">
              {filteredJournal.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{item.titre}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.details}
                      </p>
                    </div>

                    <div className="text-right text-xs text-muted-foreground">
                      <p>
                        {item.date
                          ? new Date(item.date).toLocaleString()
                          : "Date inconnue"}
                      </p>
                      <p>{item.type}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
