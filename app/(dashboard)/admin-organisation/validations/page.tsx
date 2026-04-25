"use client";

import { useEffect, useMemo, useState } from "react";
import { databases, client } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ValidationStatus = "en_attente" | "valide" | "rejete";

function statusLabel(status: ValidationStatus) {
  if (status === "valide") return "Validé";
  if (status === "rejete") return "Rejeté";
  return "En attente";
}

function statusBadge(status: ValidationStatus) {
  if (status === "valide") return "bg-green-100 text-green-700";
  if (status === "rejete") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
}

function resolveStatus(user: any): ValidationStatus {
  if (user?.statutValidation) return user.statutValidation;
  return user?.actif ? "valide" : "en_attente";
}

export default function AdminOrganisationValidationsPage() {
  const { user } = useAuth();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState<"all" | ValidationStatus>(
    "en_attente",
  );
  const [search, setSearch] = useState("");

  const [commentaires, setCommentaires] = useState<Record<string, string>>({});
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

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
      console.error("Erreur chargement validations :", error);
      setFeedbackError("Erreur lors du chargement des comptes à valider.");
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

  const handleValidation = async (
    userId: string,
    statutValidation: ValidationStatus,
  ) => {
    try {
      setActionLoadingId(userId);
      setFeedbackError("");
      setFeedbackSuccess("");

      const commentaireValidation = commentaires[userId] || "";

      const res = await fetch("/api/admin/update-user", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          userId,
          statutValidation,
          commentaireValidation,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFeedbackError(data.error || "Erreur lors de la validation.");
        return;
      }

      if (statutValidation === "valide") {
        setFeedbackSuccess("Utilisateur validé avec succès.");
      }

      if (statutValidation === "rejete") {
        setFeedbackSuccess("Utilisateur rejeté avec succès.");
      }

      if (statutValidation === "en_attente") {
        setFeedbackSuccess("Utilisateur remis en attente.");
      }

      setCommentaires((prev) => ({
        ...prev,
        [userId]: "",
      }));

      fetchUsers();
    } catch (error) {
      console.error("Erreur validation utilisateur :", error);
      setFeedbackError("Erreur lors de la validation.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    let data = users.filter((u) => !u.isOwner);

    if (statusFilter !== "all") {
      data = data.filter((u) => resolveStatus(u) === statusFilter);
    } else {
      data = data.filter((u) =>
        ["en_attente", "rejete"].includes(resolveStatus(u)),
      );
    }

    if (search.trim()) {
      const value = search.toLowerCase();

      data = data.filter(
        (u) =>
          (u.prenom || "").toLowerCase().includes(value) ||
          (u.nom || "").toLowerCase().includes(value) ||
          (u.email || "").toLowerCase().includes(value) ||
          (u.telephone || "").toLowerCase().includes(value) ||
          (u.role || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [users, statusFilter, search]);

  const stats = useMemo(() => {
    return {
      pending: users.filter(
        (u) => !u.isOwner && resolveStatus(u) === "en_attente",
      ).length,
      rejected: users.filter((u) => !u.isOwner && resolveStatus(u) === "rejete")
        .length,
      valid: users.filter((u) => !u.isOwner && resolveStatus(u) === "valide")
        .length,
    };
  }, [users]);

  return (
    <ProtectedRoute allowedRoles={["admin_organisation"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Validations</h1>
          <p className="text-muted-foreground">
            Validez, rejetez ou remettez en attente les comptes de votre
            organisation.
          </p>
        </div>

        {feedbackError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {feedbackError}
          </div>
        )}

        {feedbackSuccess && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {feedbackSuccess}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">En attente</p>
            <p className="text-2xl font-bold text-yellow-600">
              {stats.pending}
            </p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Rejetés</p>
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Validés</p>
            <p className="text-2xl font-bold text-green-600">{stats.valid}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | ValidationStatus)
            }
            className="rounded-md border px-3 py-2 text-sm"
          >
            <option value="en_attente">En attente</option>
            <option value="rejete">Rejetés</option>
            <option value="valide">Validés</option>
            <option value="all">Tous sauf propriétaire</option>
          </select>

          <Input
            placeholder="Rechercher nom, email, rôle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-lg border bg-white p-6 text-sm text-muted-foreground">
            Aucun compte trouvé pour ce filtre.
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredUsers.map((item) => {
              const status = resolveStatus(item);

              return (
                <div
                  key={item.$id}
                  className="rounded-lg border bg-white p-4 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">
                        {item.prenom} {item.nom}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.email}
                      </p>
                    </div>

                    <span
                      className={`rounded px-2 py-1 text-xs ${statusBadge(
                        status,
                      )}`}
                    >
                      {statusLabel(status)}
                    </span>
                  </div>

                  <div className="grid gap-2 text-sm md:grid-cols-4">
                    <p>
                      <span className="font-medium">Rôle :</span> {item.role}
                    </p>

                    <p>
                      <span className="font-medium">Téléphone :</span>{" "}
                      {item.telephone || "-"}
                    </p>

                    <p>
                      <span className="font-medium">Actif :</span>{" "}
                      {item.actif ? "Oui" : "Non"}
                    </p>

                    <p>
                      <span className="font-medium">Créé le :</span>{" "}
                      {item.dateCreation
                        ? new Date(item.dateCreation).toLocaleDateString()
                        : "-"}
                    </p>
                  </div>

                  {item.commentaireValidation && (
                    <div className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                      <span className="font-medium">Commentaire actuel :</span>{" "}
                      {item.commentaireValidation}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Commentaire de validation
                    </label>
                    <Input
                      placeholder="Exemple : documents vérifiés, informations incomplètes..."
                      value={commentaires[item.$id] || ""}
                      onChange={(e) =>
                        setCommentaires((prev) => ({
                          ...prev,
                          [item.$id]: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 border-t pt-4">
                    <Button
                      onClick={() => handleValidation(item.$id, "valide")}
                      disabled={actionLoadingId === item.$id}
                    >
                      Valider
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => handleValidation(item.$id, "en_attente")}
                      disabled={actionLoadingId === item.$id}
                    >
                      Remettre en attente
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => handleValidation(item.$id, "rejete")}
                      disabled={actionLoadingId === item.$id}
                    >
                      Rejeter
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
