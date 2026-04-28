"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, Plus } from "lucide-react";

import { useAuth } from "@/lib/auth-context";
import { databases } from "@/lib/appwrite";
import { Query, ID } from "appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProtectedRoute } from "@/components/auth/protected-route";

const jours = [
  { value: 1, label: "Lundi" },
  { value: 2, label: "Mardi" },
  { value: 3, label: "Mercredi" },
  { value: 4, label: "Jeudi" },
  { value: 5, label: "Vendredi" },
  { value: 6, label: "Samedi" },
  { value: 7, label: "Dimanche" },
];

export default function DisponibilitesMedecinLibrePage() {
  const { user } = useAuth();

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    jourSemaine: 1,
    heureDebut: "08:00",
    heureFin: "17:00",
    dureeSlot: 30,
    type: "mixte",
  });

  const load = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const res = await databases.listDocuments(
        DB_ID,
        COLLECTIONS.DISPONIBILITES_MEDECINS,
        [
          Query.equal("medecinId", user.id),
          Query.orderAsc("jourSemaine"),
          Query.orderAsc("heureDebut"),
        ],
      );

      setItems(res.documents);
    } catch (error) {
      console.error("Erreur chargement disponibilités :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const createDisponibilite = async () => {
    if (!user) return;

    await databases.createDocument(
      DB_ID,
      COLLECTIONS.DISPONIBILITES_MEDECINS,
      ID.unique(),
      {
        medecinId: user.id,
        jourSemaine: Number(form.jourSemaine),
        heureDebut: form.heureDebut,
        heureFin: form.heureFin,
        dureeSlot: Number(form.dureeSlot),
        type: form.type,
        actif: true,
        dateCreation: new Date().toISOString(),
      },
    );

    await load();
  };

  const toggleDisponibilite = async (item: any) => {
    await databases.updateDocument(
      DB_ID,
      COLLECTIONS.DISPONIBILITES_MEDECINS,
      item.$id,
      {
        actif: !item.actif,
      },
    );

    await load();
  };

  return (
    <ProtectedRoute allowedRoles={["medecin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Mes disponibilités</h1>
          <p className="text-muted-foreground">
            Définissez vos horaires publics pour les rendez-vous depuis
            l’annuaire.
          </p>
        </div>

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Ajouter une plage horaire</CardTitle>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-6">
            <select
              value={form.jourSemaine}
              onChange={(e) =>
                setForm((p) => ({ ...p, jourSemaine: Number(e.target.value) }))
              }
              className="h-11 rounded-md border px-3 text-sm"
            >
              {jours.map((j) => (
                <option key={j.value} value={j.value}>
                  {j.label}
                </option>
              ))}
            </select>

            <Input
              type="time"
              value={form.heureDebut}
              onChange={(e) =>
                setForm((p) => ({ ...p, heureDebut: e.target.value }))
              }
            />

            <Input
              type="time"
              value={form.heureFin}
              onChange={(e) =>
                setForm((p) => ({ ...p, heureFin: e.target.value }))
              }
            />

            <select
              value={form.dureeSlot}
              onChange={(e) =>
                setForm((p) => ({ ...p, dureeSlot: Number(e.target.value) }))
              }
              className="h-11 rounded-md border px-3 text-sm"
            >
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
            </select>

            <select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              className="h-11 rounded-md border px-3 text-sm"
            >
              <option value="mixte">Présentiel + téléconsultation</option>
              <option value="presentiel">Présentiel</option>
              <option value="teleconsultation">Téléconsultation</option>
            </select>

            <Button onClick={createDisponibilite}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Plages enregistrées</CardTitle>
          </CardHeader>

          <CardContent>
            {loading ? (
              <p>Chargement...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucune disponibilité définie.
              </p>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.$id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
                  >
                    <div>
                      <p className="font-medium">
                        {jours.find((j) => j.value === item.jourSemaine)
                          ?.label || "Jour"}{" "}
                        · {item.heureDebut} - {item.heureFin}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Créneaux de {item.dureeSlot} min · {item.type}
                      </p>
                    </div>

                    <Button
                      variant={item.actif ? "outline" : "default"}
                      onClick={() => toggleDisponibilite(item)}
                    >
                      {item.actif ? "Désactiver" : "Activer"}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
