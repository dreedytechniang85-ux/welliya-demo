"use client";

import { useEffect, useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ValidationStatus = "en_attente" | "valide" | "rejete";
type AdminTab = "users" | "medecins_libres" | "organisations";

function resolveStatus(item: any): ValidationStatus {
  if (item?.statutValidation) return item.statutValidation;
  return item?.actif ? "valide" : "en_attente";
}

function badgeClass(status: ValidationStatus) {
  if (status === "valide") return "bg-green-100 text-green-700";
  if (status === "rejete") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
}

function badgeLabel(status: ValidationStatus) {
  if (status === "valide") return "Validé";
  if (status === "rejete") return "Rejeté";
  return "En attente";
}

function isMedecinLibre(item: any) {
  return (
    item.role === "medecin" &&
    item.typeCompte === "libre" &&
    item.modeExercice === "independant"
  );
}

export default function SuperAdminPage() {
  const [tab, setTab] = useState<AdminTab>("users");

  const [users, setUsers] = useState<any[]>([]);
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchUsers, setSearchUsers] = useState("");
  const [searchMedecins, setSearchMedecins] = useState("");
  const [searchOrganisations, setSearchOrganisations] = useState("");

  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [medecinStatusFilter, setMedecinStatusFilter] = useState("all");
  const [organisationStatusFilter, setOrganisationStatusFilter] =
    useState("all");

  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setFeedbackError("");

      const [usersRes, organisationsRes] = await Promise.all([
        fetch("/api/admin/pending-users", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/api/admin/pending-organisations", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const usersData = await usersRes.json();
      const organisationsData = await organisationsRes.json();

      if (!usersRes.ok) {
        throw new Error(usersData.error || "Erreur chargement utilisateurs");
      }

      if (!organisationsRes.ok) {
        throw new Error(
          organisationsData.error || "Erreur chargement organisations",
        );
      }

      setUsers(usersData.users || []);
      setOrganisations(organisationsData.organisations || []);
    } catch (error: any) {
      setFeedbackError(error.message || "Erreur lors du chargement.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateUser = async (
    userId: string,
    statutValidation: ValidationStatus,
    successMessage: string,
  ) => {
    try {
      setActionLoading(userId);
      setFeedbackError("");
      setFeedbackSuccess("");

      const res = await fetch("/api/admin/update-user", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ userId, statutValidation }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFeedbackError(data.error || "Erreur mise à jour utilisateur.");
        return;
      }

      setFeedbackSuccess(successMessage);
      fetchData();
    } catch {
      setFeedbackError("Erreur mise à jour utilisateur.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateOrganisation = async (
    organisationId: string,
    statutValidation: ValidationStatus,
    successMessage: string,
  ) => {
    try {
      setActionLoading(organisationId);
      setFeedbackError("");
      setFeedbackSuccess("");

      const res = await fetch("/api/admin/update-organisation", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ organisationId, statutValidation }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFeedbackError(data.error || "Erreur mise à jour organisation.");
        return;
      }

      setFeedbackSuccess(successMessage);
      fetchData();
    } catch {
      setFeedbackError("Erreur mise à jour organisation.");
    } finally {
      setActionLoading(null);
    }
  };

  const medecinsLibres = useMemo(() => {
    return users.filter(isMedecinLibre);
  }, [users]);

  const autresUsers = useMemo(() => {
    return users.filter((u) => !isMedecinLibre(u));
  }, [users]);

  const filteredUsers = useMemo(() => {
    let data = [...autresUsers];

    if (userStatusFilter !== "all") {
      data = data.filter((u) => resolveStatus(u) === userStatusFilter);
    }

    const value = searchUsers.toLowerCase().trim();

    if (value) {
      data = data.filter(
        (u) =>
          (u.prenom || "").toLowerCase().includes(value) ||
          (u.nom || "").toLowerCase().includes(value) ||
          (u.email || "").toLowerCase().includes(value) ||
          (u.role || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [autresUsers, searchUsers, userStatusFilter]);

  const filteredMedecinsLibres = useMemo(() => {
    let data = [...medecinsLibres];

    if (medecinStatusFilter !== "all") {
      data = data.filter((u) => resolveStatus(u) === medecinStatusFilter);
    }

    const value = searchMedecins.toLowerCase().trim();

    if (value) {
      data = data.filter(
        (u) =>
          (u.prenom || "").toLowerCase().includes(value) ||
          (u.nom || "").toLowerCase().includes(value) ||
          (u.email || "").toLowerCase().includes(value) ||
          (u.telephone || "").toLowerCase().includes(value) ||
          (u.specialite || "").toLowerCase().includes(value) ||
          (u.numeroOrdre || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [medecinsLibres, searchMedecins, medecinStatusFilter]);

  const filteredOrganisations = useMemo(() => {
    let data = [...organisations];

    if (organisationStatusFilter !== "all") {
      data = data.filter((o) => resolveStatus(o) === organisationStatusFilter);
    }

    const value = searchOrganisations.toLowerCase().trim();

    if (value) {
      data = data.filter(
        (o) =>
          (o.nom || "").toLowerCase().includes(value) ||
          (o.email || "").toLowerCase().includes(value) ||
          (o.typeOrganisation || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [organisations, searchOrganisations, organisationStatusFilter]);

  const stats = useMemo(() => {
    return {
      usersPending: autresUsers.filter((u) => resolveStatus(u) === "en_attente")
        .length,
      usersRejected: autresUsers.filter((u) => resolveStatus(u) === "rejete")
        .length,
      usersValidated: autresUsers.filter((u) => resolveStatus(u) === "valide")
        .length,

      medecinsPending: medecinsLibres.filter(
        (u) => resolveStatus(u) === "en_attente",
      ).length,
      medecinsRejected: medecinsLibres.filter(
        (u) => resolveStatus(u) === "rejete",
      ).length,
      medecinsValidated: medecinsLibres.filter(
        (u) => resolveStatus(u) === "valide",
      ).length,

      orgPending: organisations.filter((o) => resolveStatus(o) === "en_attente")
        .length,
      orgRejected: organisations.filter((o) => resolveStatus(o) === "rejete")
        .length,
      orgValidated: organisations.filter((o) => resolveStatus(o) === "valide")
        .length,
    };
  }, [autresUsers, medecinsLibres, organisations]);

  return (
    <ProtectedRoute allowedRoles={["super_admin"]}>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Super administration WELIYA</h1>
          <p className="text-muted-foreground">
            Validez les comptes individuels, les médecins libres et les
            organisations avant activation.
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

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-9">
          <div className="rounded bg-yellow-100 p-4 text-sm">
            Users attente: {stats.usersPending}
          </div>
          <div className="rounded bg-green-100 p-4 text-sm">
            Users validés: {stats.usersValidated}
          </div>
          <div className="rounded bg-red-100 p-4 text-sm">
            Users rejetés: {stats.usersRejected}
          </div>

          <div className="rounded bg-yellow-100 p-4 text-sm">
            Médecins attente: {stats.medecinsPending}
          </div>
          <div className="rounded bg-green-100 p-4 text-sm">
            Médecins validés: {stats.medecinsValidated}
          </div>
          <div className="rounded bg-red-100 p-4 text-sm">
            Médecins rejetés: {stats.medecinsRejected}
          </div>

          <div className="rounded bg-yellow-100 p-4 text-sm">
            Orgs attente: {stats.orgPending}
          </div>
          <div className="rounded bg-green-100 p-4 text-sm">
            Orgs validées: {stats.orgValidated}
          </div>
          <div className="rounded bg-red-100 p-4 text-sm">
            Orgs rejetées: {stats.orgRejected}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={tab === "users" ? "default" : "outline"}
            onClick={() => setTab("users")}
          >
            Comptes individuels
          </Button>

          <Button
            variant={tab === "medecins_libres" ? "default" : "outline"}
            onClick={() => setTab("medecins_libres")}
          >
            Médecins libres
            {stats.medecinsPending > 0 && (
              <span className="ml-2 rounded-full bg-white/20 px-2 text-xs">
                {stats.medecinsPending}
              </span>
            )}
          </Button>

          <Button
            variant={tab === "organisations" ? "default" : "outline"}
            onClick={() => setTab("organisations")}
          >
            Organisations
          </Button>
        </div>

        {tab === "users" && (
          <div className="space-y-4 rounded-lg bg-white p-4 shadow">
            <div>
              <h2 className="text-lg font-semibold">Comptes individuels</h2>
              <p className="text-sm text-muted-foreground">
                Comptes créés hors gestion interne d’organisation, sauf médecins
                libres.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Input
                placeholder="Rechercher un utilisateur..."
                value={searchUsers}
                onChange={(e) => setSearchUsers(e.target.value)}
                className="max-w-md"
              />

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="rounded border p-2"
              >
                <option value="all">Tous statuts</option>
                <option value="en_attente">En attente</option>
                <option value="valide">Validés</option>
                <option value="rejete">Rejetés</option>
              </select>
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
                      className="space-y-3 rounded-lg border p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">
                            {item.prenom} {item.nom}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {item.email || "-"}
                          </p>
                        </div>

                        <span
                          className={`rounded px-2 py-1 text-xs ${badgeClass(status)}`}
                        >
                          {badgeLabel(status)}
                        </span>
                      </div>

                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="font-medium">Rôle :</span>{" "}
                          {item.role}
                        </p>
                        <p>
                          <span className="font-medium">Téléphone :</span>{" "}
                          {item.telephone || "-"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() =>
                            handleUpdateUser(
                              item.$id,
                              "valide",
                              "Utilisateur validé avec succès.",
                            )
                          }
                          disabled={actionLoading === item.$id}
                        >
                          Valider
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            handleUpdateUser(
                              item.$id,
                              "en_attente",
                              "Utilisateur remis en attente.",
                            )
                          }
                          disabled={actionLoading === item.$id}
                        >
                          Remettre en attente
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            handleUpdateUser(
                              item.$id,
                              "rejete",
                              "Utilisateur rejeté.",
                            )
                          }
                          disabled={actionLoading === item.$id}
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
        )}

        {tab === "medecins_libres" && (
          <div className="space-y-4 rounded-lg bg-white p-4 shadow">
            <div>
              <h2 className="text-lg font-semibold">Médecins libres</h2>
              <p className="text-sm text-muted-foreground">
                Médecins indépendants inscrits directement sur WELIYA. Une fois
                validés, ils deviennent visibles dans l’annuaire.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Input
                placeholder="Rechercher médecin, spécialité, numéro ordre..."
                value={searchMedecins}
                onChange={(e) => setSearchMedecins(e.target.value)}
                className="max-w-md"
              />

              <select
                value={medecinStatusFilter}
                onChange={(e) => setMedecinStatusFilter(e.target.value)}
                className="rounded border p-2"
              >
                <option value="all">Tous statuts</option>
                <option value="en_attente">En attente</option>
                <option value="valide">Validés</option>
                <option value="rejete">Rejetés</option>
              </select>
            </div>

            {loading ? (
              <p>Chargement...</p>
            ) : filteredMedecinsLibres.length === 0 ? (
              <p className="text-gray-500">Aucun médecin libre trouvé</p>
            ) : (
              <div className="grid gap-4">
                {filteredMedecinsLibres.map((item) => {
                  const status = resolveStatus(item);

                  return (
                    <div
                      key={item.$id}
                      className="space-y-4 rounded-lg border p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-semibold">
                            Dr {item.prenom} {item.nom}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {item.email || "-"} · {item.telephone || "-"}
                          </p>
                        </div>

                        <span
                          className={`rounded px-2 py-1 text-xs ${badgeClass(status)}`}
                        >
                          {badgeLabel(status)}
                        </span>
                      </div>

                      <div className="grid gap-3 text-sm md:grid-cols-2 lg:grid-cols-3">
                        <p>
                          <span className="font-medium">Spécialité :</span>{" "}
                          {item.specialite || "-"}
                        </p>

                        <p>
                          <span className="font-medium">N° ordre :</span>{" "}
                          {item.numeroOrdre || "-"}
                        </p>

                        <p>
                          <span className="font-medium">Établissement :</span>{" "}
                          {item.etablissement || "-"}
                        </p>

                        <p>
                          <span className="font-medium">Adresse cabinet :</span>{" "}
                          {item.adresseCabinet || "-"}
                        </p>

                        <p>
                          <span className="font-medium">
                            Tarif consultation :
                          </span>{" "}
                          {Number(item.tarifConsultation || 0).toLocaleString(
                            "fr-FR",
                          )}{" "}
                          FCFA
                        </p>

                        <p>
                          <span className="font-medium">
                            Tarif téléconsultation :
                          </span>{" "}
                          {Number(
                            item.tarifTeleconsultation || 0,
                          ).toLocaleString("fr-FR")}{" "}
                          FCFA
                        </p>

                        <p>
                          <span className="font-medium">
                            Téléconsultation :
                          </span>{" "}
                          {item.teleconsultationActive ? "Oui" : "Non"}
                        </p>

                        <p>
                          <span className="font-medium">
                            Visible annuaire :
                          </span>{" "}
                          {item.visibleAnnuaire ? "Oui" : "Non"}
                        </p>

                        <p>
                          <span className="font-medium">Type compte :</span>{" "}
                          {item.typeCompte || "-"}
                        </p>
                      </div>

                      {item.bio && (
                        <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                          <span className="font-medium">Présentation :</span>{" "}
                          {item.bio}
                        </div>
                      )}

                      {item.commentaireValidation && (
                        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                          <span className="font-medium">Commentaire :</span>{" "}
                          {item.commentaireValidation}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() =>
                            handleUpdateUser(
                              item.$id,
                              "valide",
                              "Médecin libre validé. Il est maintenant actif et visible dans l’annuaire.",
                            )
                          }
                          disabled={actionLoading === item.$id}
                        >
                          Valider médecin
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            handleUpdateUser(
                              item.$id,
                              "en_attente",
                              "Médecin libre remis en attente.",
                            )
                          }
                          disabled={actionLoading === item.$id}
                        >
                          Remettre en attente
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            handleUpdateUser(
                              item.$id,
                              "rejete",
                              "Médecin libre rejeté.",
                            )
                          }
                          disabled={actionLoading === item.$id}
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
        )}

        {tab === "organisations" && (
          <div className="space-y-4 rounded-lg bg-white p-4 shadow">
            <div>
              <h2 className="text-lg font-semibold">Organisations</h2>
              <p className="text-sm text-muted-foreground">
                Structures ayant soumis une demande d’inscription.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Input
                placeholder="Rechercher une organisation..."
                value={searchOrganisations}
                onChange={(e) => setSearchOrganisations(e.target.value)}
                className="max-w-md"
              />

              <select
                value={organisationStatusFilter}
                onChange={(e) => setOrganisationStatusFilter(e.target.value)}
                className="rounded border p-2"
              >
                <option value="all">Tous statuts</option>
                <option value="en_attente">En attente</option>
                <option value="valide">Validées</option>
                <option value="rejete">Rejetées</option>
              </select>
            </div>

            {loading ? (
              <p>Chargement...</p>
            ) : filteredOrganisations.length === 0 ? (
              <p className="text-gray-500">Aucune organisation trouvée</p>
            ) : (
              <div className="grid gap-4">
                {filteredOrganisations.map((item) => {
                  const status = resolveStatus(item);

                  return (
                    <div
                      key={item.$id}
                      className="space-y-3 rounded-lg border p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{item.nom}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.email || "-"}
                          </p>
                        </div>

                        <span
                          className={`rounded px-2 py-1 text-xs ${badgeClass(status)}`}
                        >
                          {badgeLabel(status)}
                        </span>
                      </div>

                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="font-medium">Type :</span>{" "}
                          {item.typeOrganisation || "-"}
                        </p>
                        <p>
                          <span className="font-medium">Téléphone :</span>{" "}
                          {item.telephone || "-"}
                        </p>
                        <p>
                          <span className="font-medium">Adresse :</span>{" "}
                          {item.adresse || "-"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() =>
                            handleUpdateOrganisation(
                              item.$id,
                              "valide",
                              "Organisation validée avec succès.",
                            )
                          }
                          disabled={actionLoading === item.$id}
                        >
                          Valider
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            handleUpdateOrganisation(
                              item.$id,
                              "en_attente",
                              "Organisation remise en attente.",
                            )
                          }
                          disabled={actionLoading === item.$id}
                        >
                          Remettre en attente
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() =>
                            handleUpdateOrganisation(
                              item.$id,
                              "rejete",
                              "Organisation rejetée.",
                            )
                          }
                          disabled={actionLoading === item.$id}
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
        )}
      </div>
    </ProtectedRoute>
  );
}
