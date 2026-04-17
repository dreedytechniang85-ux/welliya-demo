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

type ValidationStatus = "en_attente" | "valide" | "rejete";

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

export default function AdminOrganisationPage() {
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
    return storage.getFileView("DB_ID", fileId);
  };

  const fetchUsers = async () => {
    if (!user?.organisationId) {
      setUsers([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const res = await databases.listDocuments(DB_ID, COLLECTIONS.USERS, [
        Query.equal("organisationId", user.organisationId),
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
    if (!user?.organisationId) return;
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
          data.error || "Erreur lors de la création de l'utilisateur",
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
          (u.nom || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [users, roleFilter, statusFilter, search]);

  const stats = useMemo(() => {
    return {
      total: users.length,
      pending: users.filter((u) => resolveStatus(u) === "en_attente").length,
      rejected: users.filter((u) => resolveStatus(u) === "rejete").length,
      medecins: users.filter((u) => u.role === "medecin").length,
      pharmaciens: users.filter((u) => u.role === "pharmacien").length,
      patients: users.filter(
        (u) => u.role === "assure" || u.role === "patient_libre",
      ).length,
    };
  }, [users]);

  return (
    <ProtectedRoute allowedRoles={["admin_organisation"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Administration organisation</h1>
          <p className="text-muted-foreground">
            Gérez les collaborateurs de votre organisation, leurs rôles et leur
            validation.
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

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="p-4 bg-white rounded shadow">
            Total: {stats.total}
          </div>
          <div className="p-4 bg-yellow-100 rounded">
            En attente: {stats.pending}
          </div>
          <div className="p-4 bg-red-100 rounded">
            Rejetés: {stats.rejected}
          </div>
          <div className="p-4 bg-blue-100 rounded">
            Médecins: {stats.medecins}
          </div>
          <div className="p-4 bg-green-100 rounded">
            Pharmaciens: {stats.pharmaciens}
          </div>
          <div className="p-4 bg-purple-100 rounded">
            Patients: {stats.patients}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Ajouter un utilisateur</h2>
            <p className="text-sm text-muted-foreground">
              Créez un collaborateur rattaché à votre organisation. Il sera créé
              en attente de validation.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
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
              className="border p-2 rounded"
            >
              <option value="medecin">Médecin</option>
              <option value="pharmacien">Pharmacien</option>
              <option value="assureur">Assureur</option>
              <option value="entreprise">Entreprise</option>
              <option value="assure">Assuré</option>
              <option value="patient_libre">Patient libre</option>
              <option value="admin_organisation">Admin organisation</option>
            </select>

            <Input
              type="password"
              placeholder="Mot de passe temporaire"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div>
            <Button onClick={handleCreateUser} disabled={createLoading}>
              {createLoading ? "Création..." : "Ajouter l'utilisateur"}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="all">Tous les rôles</option>
            <option value="medecin">Médecin</option>
            <option value="pharmacien">Pharmacien</option>
            <option value="assureur">Assureur</option>
            <option value="entreprise">Entreprise</option>
            <option value="assure">Assuré</option>
            <option value="patient_libre">Patient libre</option>
            <option value="admin_organisation">Admin organisation</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="all">Tous statuts</option>
            <option value="en_attente">En attente</option>
            <option value="valide">Validés</option>
            <option value="rejete">Rejetés</option>
          </select>

          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="text-gray-500">Aucun utilisateur trouvé</p>
        ) : (
          <div className="grid gap-4">
            {filteredUsers.map((item) => {
              const status = resolveStatus(item);

              return (
                <div
                  key={item.$id}
                  className="bg-white p-4 rounded-lg shadow space-y-3"
                >
                  <div className="flex justify-between items-center gap-4">
                    <div>
                      <p className="font-semibold">
                        {item.prenom} {item.nom}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.email || "Email non renseigné"}
                      </p>
                    </div>

                    <span
                      className={`text-xs px-2 py-1 rounded ${statusBadge(status)}`}
                    >
                      {statusLabel(status)}
                    </span>
                  </div>

                  <div className="text-sm space-y-1">
                    <p>
                      <span className="font-medium">Rôle :</span> {item.role}
                    </p>
                    <p>
                      <span className="font-medium">Téléphone :</span>{" "}
                      {item.telephone || "-"}
                    </p>
                    <p>
                      <span className="font-medium">Propriétaire :</span>{" "}
                      {item.isOwner ? "Oui" : "Non"}
                    </p>
                    <p>
                      <span className="font-medium">Actif :</span>{" "}
                      {item.actif ? "Oui" : "Non"}
                    </p>
                  </div>

                  {!item.isOwner && (
                    <div className="space-y-3 pt-2">
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={item.role}
                          onChange={(e) =>
                            handleUpdateUser(
                              item.$id,
                              { role: e.target.value },
                              "Rôle mis à jour avec succès.",
                            )
                          }
                          className="border p-2 rounded text-sm"
                          disabled={actionLoadingId === item.$id}
                        >
                          <option value="medecin">Médecin</option>
                          <option value="pharmacien">Pharmacien</option>
                          <option value="assureur">Assureur</option>
                          <option value="entreprise">Entreprise</option>
                          <option value="assure">Assuré</option>
                          <option value="patient_libre">Patient libre</option>
                          <option value="admin_organisation">
                            Admin organisation
                          </option>
                        </select>
                      </div>

                      <div className="flex flex-wrap gap-2">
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
                          Remettre en attente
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
                    </div>
                  )}

                  {item.documents?.length > 0 && (
                    <div>
                      <p className="text-sm font-medium">Documents :</p>
                      <div className="flex gap-2 flex-wrap">
                        {item.documents.map((fileId: string) => (
                          <a
                            key={fileId}
                            href={getFileUrl(fileId)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 underline text-xs"
                          >
                            Voir
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.commentaireValidation && (
                    <div className="rounded bg-slate-50 p-3 text-sm text-slate-600">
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
