"use client";

import { useEffect, useMemo, useState } from "react";
import { databases, storage, client } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { Query } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/protected-route";

const BUCKET_ID = "69c68ddc003c11769e43";

type ValidationStatus = "en_attente" | "valide" | "rejete";

const ROLES = [
  { value: "medecin", label: "Médecin" },
  { value: "pharmacien", label: "Pharmacien" },
  { value: "assureur", label: "Assureur" },
  { value: "entreprise", label: "Entreprise" },
  { value: "assure", label: "Assuré" },
  { value: "patient_libre", label: "Patient libre" },
];

function resolveStatus(user: any): ValidationStatus {
  if (user?.statutValidation) return user.statutValidation;
  return user?.actif ? "valide" : "en_attente";
}

function statusBadge(status: ValidationStatus) {
  if (status === "valide") return "bg-green-100 text-green-700";
  if (status === "rejete") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
}

function statusLabel(status: ValidationStatus) {
  if (status === "valide") return "Validé";
  if (status === "rejete") return "Rejeté";
  return "En attente";
}

export default function AdminOrganisationUtilisateursPage() {
  const { user } = useAuth();

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [createLoading, setCreateLoading] = useState(false);
  const [newPrenom, setNewPrenom] = useState("");
  const [newNom, setNewNom] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newTelephone, setNewTelephone] = useState("");
  const [newRole, setNewRole] = useState("medecin");
  const [newPassword, setNewPassword] = useState("");

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

  const getFileUrl = (fileId: string) => {
    return storage.getFileView(BUCKET_ID, fileId);
  };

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
    } catch (err) {
      console.error("Erreur chargement utilisateurs", err);
      setFeedbackError("Erreur lors du chargement des utilisateurs.");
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

  const resetCreateForm = () => {
    setNewPrenom("");
    setNewNom("");
    setNewEmail("");
    setNewTelephone("");
    setNewRole("medecin");
    setNewPassword("");
  };

  const handleCreateUser = async () => {
    setFeedbackError("");
    setFeedbackSuccess("");

    if (!newPrenom || !newNom || !newEmail || !newRole || !newPassword) {
      setFeedbackError("Veuillez remplir les champs obligatoires.");
      return;
    }

    try {
      setCreateLoading(true);

      const res = await fetch("/api/admin/create-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          prenom: newPrenom,
          nom: newNom,
          email: newEmail,
          telephone: newTelephone,
          role: newRole,
          password: newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFeedbackError(
          data.error || "Erreur lors de la création de l'utilisateur.",
        );
        return;
      }

      setFeedbackSuccess(
        data.message ||
          "Utilisateur créé avec succès. Le compte est en attente de validation.",
      );

      resetCreateForm();
      fetchUsers();
    } catch (error) {
      console.error("Erreur création utilisateur :", error);
      setFeedbackError("Erreur lors de la création de l'utilisateur.");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleUpdateUser = async (
    userId: string,
    payload: Record<string, any>,
    successMessage: string,
  ) => {
    try {
      setActionLoadingId(userId);
      setFeedbackError("");
      setFeedbackSuccess("");

      const res = await fetch("/api/admin/update-user", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          userId,
          ...payload,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFeedbackError(data.error || "Erreur lors de la mise à jour.");
        return;
      }

      setFeedbackSuccess(successMessage);
      fetchUsers();
    } catch (error) {
      console.error("Erreur mise à jour utilisateur :", error);
      setFeedbackError("Erreur lors de la mise à jour.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    let data = [...users];

    if (roleFilter !== "all") {
      data = data.filter((u) => u.role === roleFilter);
    }

    if (statusFilter !== "all") {
      data = data.filter((u) => resolveStatus(u) === statusFilter);
    }

    if (search.trim()) {
      const value = search.toLowerCase();

      data = data.filter(
        (u) =>
          (u.email || "").toLowerCase().includes(value) ||
          (u.prenom || "").toLowerCase().includes(value) ||
          (u.nom || "").toLowerCase().includes(value) ||
          (u.telephone || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [users, roleFilter, statusFilter, search]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      pending: users.filter((u) => resolveStatus(u) === "en_attente").length,
      valid: users.filter((u) => resolveStatus(u) === "valide").length,
      rejected: users.filter((u) => resolveStatus(u) === "rejete").length,
      medecins: users.filter((u) => u.role === "medecin").length,
      pharmaciens: users.filter((u) => u.role === "pharmacien").length,
    };
  }, [users]);

  return (
    <ProtectedRoute allowedRoles={["admin_organisation"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Utilisateurs</h1>
          <p className="text-muted-foreground">
            Créez, validez et gérez les comptes rattachés à votre organisation.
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

        <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">En attente</p>
            <p className="text-2xl font-bold text-yellow-600">
              {stats.pending}
            </p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Validés</p>
            <p className="text-2xl font-bold text-green-600">{stats.valid}</p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Rejetés</p>
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Médecins</p>
            <p className="text-2xl font-bold">{stats.medecins}</p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Pharmaciens</p>
            <p className="text-2xl font-bold">{stats.pharmaciens}</p>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-4 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Ajouter un utilisateur</h2>
            <p className="text-sm text-muted-foreground">
              Le compte sera créé dans Appwrite Auth et dans la collection
              users.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <Input
              placeholder="Prénom"
              value={newPrenom}
              onChange={(e) => setNewPrenom(e.target.value)}
            />

            <Input
              placeholder="Nom"
              value={newNom}
              onChange={(e) => setNewNom(e.target.value)}
            />

            <Input
              type="email"
              placeholder="Email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />

            <Input
              placeholder="Téléphone"
              value={newTelephone}
              onChange={(e) => setNewTelephone(e.target.value)}
            />

            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="rounded-md border px-3 py-2 text-sm"
            >
              {ROLES.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>

            <Input
              type="password"
              placeholder="Mot de passe temporaire"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <Button onClick={handleCreateUser} disabled={createLoading}>
            {createLoading ? "Création..." : "Ajouter l'utilisateur"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-md border px-3 py-2 text-sm"
          >
            <option value="all">Tous les rôles</option>
            {ROLES.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border px-3 py-2 text-sm"
          >
            <option value="all">Tous les statuts</option>
            <option value="en_attente">En attente</option>
            <option value="valide">Validés</option>
            <option value="rejete">Rejetés</option>
          </select>

          <Input
            placeholder="Rechercher nom, email, téléphone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-lg border bg-white p-6 text-sm text-muted-foreground">
            Aucun utilisateur trouvé.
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
                        {item.email || "Email non renseigné"}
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
                      <span className="font-medium">Propriétaire :</span>{" "}
                      {item.isOwner ? "Oui" : "Non"}
                    </p>
                  </div>

                  {!item.isOwner && (
                    <div className="flex flex-wrap gap-2 border-t pt-4">
                      <select
                        value={item.role}
                        onChange={(e) =>
                          handleUpdateUser(
                            item.$id,
                            { role: e.target.value },
                            "Rôle mis à jour avec succès.",
                          )
                        }
                        className="rounded-md border px-3 py-2 text-sm"
                        disabled={actionLoadingId === item.$id}
                      >
                        {ROLES.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>

                      <Button
                        onClick={() =>
                          handleUpdateUser(
                            item.$id,
                            { statutValidation: "valide" },
                            "Utilisateur validé avec succès.",
                          )
                        }
                        disabled={actionLoadingId === item.$id}
                      >
                        Valider
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() =>
                          handleUpdateUser(
                            item.$id,
                            { statutValidation: "en_attente" },
                            "Utilisateur remis en attente.",
                          )
                        }
                        disabled={actionLoadingId === item.$id}
                      >
                        En attente
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() =>
                          handleUpdateUser(
                            item.$id,
                            { statutValidation: "rejete" },
                            "Utilisateur rejeté.",
                          )
                        }
                        disabled={actionLoadingId === item.$id}
                      >
                        Rejeter
                      </Button>
                    </div>
                  )}

                  {item.documents?.length > 0 && (
                    <div className="border-t pt-4">
                      <p className="text-sm font-medium">Documents</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.documents.map((fileId: string) => (
                          <a
                            key={fileId}
                            href={getFileUrl(fileId)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-blue-600 underline"
                          >
                            Voir document
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.commentaireValidation && (
                    <div className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                      <span className="font-medium">Commentaire :</span>{" "}
                      {item.commentaireValidation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
