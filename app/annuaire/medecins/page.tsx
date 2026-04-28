"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Search,
  Stethoscope,
  Video,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function AnnuaireMedecinsPage() {
  const [medecins, setMedecins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [specialite, setSpecialite] = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/annuaire/medecins", {
          method: "GET",
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Erreur chargement médecins.");
        }

        setMedecins(data.medecins || []);
      } catch (error) {
        console.error("Erreur annuaire médecins :", error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const specialites = useMemo(() => {
    const values = medecins
      .map((m) => m.specialite)
      .filter(Boolean)
      .sort();

    return Array.from(new Set(values));
  }, [medecins]);

  const filteredMedecins = useMemo(() => {
    let data = [...medecins];

    if (specialite !== "all") {
      data = data.filter((m) => m.specialite === specialite);
    }

    const value = search.toLowerCase().trim();

    if (value) {
      data = data.filter(
        (m) =>
          `${m.prenom} ${m.nom}`.toLowerCase().includes(value) ||
          (m.specialite || "").toLowerCase().includes(value) ||
          (m.etablissement || "").toLowerCase().includes(value) ||
          (m.adresseCabinet || "").toLowerCase().includes(value),
      );
    }

    return data;
  }, [medecins, search, specialite]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="outline" className="rounded-xl">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
          </Link>

          <Link href="/auth/login">
            <Button className="rounded-xl">Se connecter</Button>
          </Link>
        </div>

        <section className="rounded-[32px] bg-gradient-to-br from-emerald-700 to-slate-900 p-8 text-white">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm">
              Annuaire WELIYA
            </div>

            <h1 className="text-3xl font-black md:text-5xl">
              Trouver un médecin disponible
            </h1>

            <p className="text-lg leading-8 text-slate-200">
              Consultez les médecins validés par WELIYA, leurs spécialités,
              tarifs, disponibilités en téléconsultation et informations de
              cabinet.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_280px]">
            <div className="relative">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              <Input
                placeholder="Rechercher par nom, spécialité, cabinet, adresse..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-12 rounded-xl pl-11"
              />
            </div>

            <select
              value={specialite}
              onChange={(e) => setSpecialite(e.target.value)}
              className="h-12 rounded-xl border border-slate-200 bg-white px-4"
            >
              <option value="all">Toutes spécialités</option>
              {specialites.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </section>

        {loading ? (
          <p className="text-slate-500">Chargement des médecins...</p>
        ) : filteredMedecins.length === 0 ? (
          <div className="rounded-3xl border bg-white p-8 text-center text-slate-500">
            Aucun médecin trouvé.
          </div>
        ) : (
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredMedecins.map((medecin) => (
              <Card
                key={medecin.id}
                className="overflow-hidden rounded-3xl border-slate-200 shadow-sm"
              >
                <CardContent className="space-y-5 p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <Stethoscope className="h-7 w-7" />
                    </div>

                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-slate-900">
                        Dr {medecin.prenom} {medecin.nom}
                      </h2>

                      <p className="text-sm font-medium text-emerald-700">
                        {medecin.specialite}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        N° Ordre : {medecin.numeroOrdre || "Non renseigné"}
                      </p>
                    </div>
                  </div>

                  {medecin.bio && (
                    <p className="line-clamp-3 text-sm leading-6 text-slate-600">
                      {medecin.bio}
                    </p>
                  )}

                  <div className="space-y-2 text-sm text-slate-600">
                    <p className="flex gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                      <span>
                        {medecin.adresseCabinet ||
                          medecin.etablissement ||
                          "Adresse non renseignée"}
                      </span>
                    </p>

                    <p className="flex gap-2">
                      <Wallet className="mt-0.5 h-4 w-4 text-slate-400" />
                      <span>
                        Consultation :{" "}
                        {medecin.tarifConsultation.toLocaleString("fr-FR")} FCFA
                      </span>
                    </p>

                    {medecin.teleconsultationActive && (
                      <p className="flex gap-2">
                        <Video className="mt-0.5 h-4 w-4 text-slate-400" />
                        <span>
                          Téléconsultation :{" "}
                          {medecin.tarifTeleconsultation.toLocaleString(
                            "fr-FR",
                          )}{" "}
                          FCFA
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                      Validé WELIYA
                    </span>

                    {medecin.typeCompte === "libre" && (
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        Médecin libre
                      </span>
                    )}

                    {medecin.teleconsultationActive && (
                      <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                        Téléconsultation
                      </span>
                    )}
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Link href={`/annuaire/medecins/${medecin.id}`}>
                      <Button variant="outline" className="w-full rounded-xl">
                        Voir profil
                      </Button>
                    </Link>

                    <Link href={`/annuaire/medecins/${medecin.id}/rdv`}>
                      <Button className="rounded-xl">
                        Prendre rendez-vous
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
