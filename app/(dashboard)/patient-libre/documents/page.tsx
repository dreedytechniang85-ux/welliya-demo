"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Loader2,
  Upload,
  ShieldCheck,
  CalendarDays,
  ChevronRight,
  FileArchive,
  Eye,
} from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type MedicalDocument = {
  id: string;
  patientId: string;
  titre: string;
  typeDocument:
    | "ordonnance"
    | "analyse"
    | "imagerie"
    | "certificat"
    | "compte_rendu"
    | "autre";
  description: string;
  fileId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  dateDocument: string;
  dateCreation: string;
  uploadedBy: string;
  visibilite: "prive" | "partage_medecins" | "partage_autorises";
};

type DocumentsResponse = {
  documents: MedicalDocument[];
};

type UploadForm = {
  titre: string;
  typeDocument:
    | ""
    | "ordonnance"
    | "analyse"
    | "imagerie"
    | "certificat"
    | "compte_rendu"
    | "autre";
  description: string;
  dateDocument: string;
  visibilite: "" | "prive" | "partage_medecins" | "partage_autorises";
};

const initialForm: UploadForm = {
  titre: "",
  typeDocument: "",
  description: "",
  dateDocument: "",
  visibilite: "prive",
};

export default function PatientLibreDocumentsPage() {
  const [data, setData] = useState<DocumentsResponse>({ documents: [] });
  const [form, setForm] = useState<UploadForm>(initialForm);
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        setIsLoading(true);
        setError("");

        const res = await fetch("/api/patient/documents", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload.error || "Impossible de charger les documents.");
          return;
        }

        setData(payload);
      } catch (err) {
        console.error("Erreur chargement documents :", err);
        setError("Une erreur est survenue lors du chargement.");
      } finally {
        setIsLoading(false);
      }
    };

    loadDocuments();
  }, []);

  const stats = useMemo(() => {
    const total = data.documents.length;
    const prives = data.documents.filter(
      (d) => d.visibilite === "prive",
    ).length;
    const ordonnances = data.documents.filter(
      (d) => d.typeDocument === "ordonnance",
    ).length;
    const analyses = data.documents.filter(
      (d) => d.typeDocument === "analyse",
    ).length;

    return { total, prives, ordonnances, analyses };
  }, [data.documents]);

  const updateField = <K extends keyof UploadForm>(
    field: K,
    value: UploadForm[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.titre || !form.typeDocument || !form.dateDocument || !file) {
      setError(
        "Veuillez remplir les champs obligatoires et joindre un fichier.",
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.append("titre", form.titre);
      formData.append("typeDocument", form.typeDocument);
      formData.append("description", form.description);
      formData.append("dateDocument", form.dateDocument);
      formData.append("visibilite", form.visibilite || "prive");
      formData.append("file", file);

      const res = await fetch("/api/patient/documents", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(payload.error || "Impossible d'ajouter le document.");
        return;
      }

      setData((prev) => ({
        documents: [payload.document, ...prev.documents],
      }));

      setSuccess("Document médical ajouté avec succès.");
      resetForm();
    } catch (err) {
      console.error("Erreur upload document :", err);
      setError("Une erreur est survenue pendant l'ajout du document.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeLabel = (type: MedicalDocument["typeDocument"]) => {
    switch (type) {
      case "ordonnance":
        return "Ordonnance";
      case "analyse":
        return "Analyse";
      case "imagerie":
        return "Imagerie";
      case "certificat":
        return "Certificat";
      case "compte_rendu":
        return "Compte-rendu";
      default:
        return "Autre";
    }
  };

  const getVisibilityLabel = (visibilite: MedicalDocument["visibilite"]) => {
    switch (visibilite) {
      case "partage_medecins":
        return "Partagé médecins";
      case "partage_autorises":
        return "Partagé autorisés";
      default:
        return "Privé";
    }
  };

  return (
    <ProtectedRoute allowedRoles={["patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mes documents médicaux
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Centralisez vos ordonnances, analyses, certificats et autres
              documents de santé.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/patient-libre/dmp">
              <Button variant="outline" className="rounded-xl">
                <ChevronRight className="mr-2 h-4 w-4" />
                Mon DMP
              </Button>
            </Link>

            <Link href="/patient-libre/historique">
              <Button className="rounded-xl">
                <CalendarDays className="mr-2 h-4 w-4" />
                Historique global
              </Button>
            </Link>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        ) : null}

        {isLoading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <div className="flex items-center gap-3 text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Chargement des documents médicaux...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Documents</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.total}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Privés</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.prives}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Ordonnances</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.ordonnances}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-500">Analyses</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.analyses}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Upload className="h-5 w-5 text-emerald-700" />
                    Ajouter un document
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Titre
                        </label>
                        <Input
                          value={form.titre}
                          onChange={(e) => updateField("titre", e.target.value)}
                          placeholder="Ex: Résultat d'analyse sanguine"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Type de document
                        </label>
                        <select
                          value={form.typeDocument}
                          onChange={(e) =>
                            updateField(
                              "typeDocument",
                              e.target.value as UploadForm["typeDocument"],
                            )
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Sélectionner un type</option>
                          <option value="ordonnance">Ordonnance</option>
                          <option value="analyse">Analyse</option>
                          <option value="imagerie">Imagerie</option>
                          <option value="certificat">Certificat</option>
                          <option value="compte_rendu">Compte-rendu</option>
                          <option value="autre">Autre</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Date du document
                        </label>
                        <Input
                          type="date"
                          value={form.dateDocument}
                          onChange={(e) =>
                            updateField("dateDocument", e.target.value)
                          }
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Visibilité
                        </label>
                        <select
                          value={form.visibilite}
                          onChange={(e) =>
                            updateField(
                              "visibilite",
                              e.target.value as UploadForm["visibilite"],
                            )
                          }
                          className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="prive">Privé</option>
                          <option value="partage_medecins">
                            Partagé médecins
                          </option>
                          <option value="partage_autorises">
                            Partagé autorisés
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Description
                      </label>
                      <textarea
                        value={form.description}
                        onChange={(e) =>
                          updateField("description", e.target.value)
                        }
                        rows={4}
                        placeholder="Ajoutez un contexte ou une description du document..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none transition focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Fichier
                      </label>
                      <Input
                        type="file"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                      {file ? (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Fichier sélectionné : {file.name}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        className="rounded-xl"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Envoi...
                          </>
                        ) : (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Ajouter le document
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <ShieldCheck className="h-5 w-5 text-emerald-700" />
                      Confidentialité
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Privé</strong> : visible uniquement par vous.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Partagé médecins</strong> : destiné à vos
                      professionnels de santé.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <strong>Partagé autorisés</strong> : partage plus large
                      selon vos règles métier.
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <FileArchive className="h-5 w-5 text-slate-700" />
                      Conseils
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-700">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Donnez un titre clair à chaque document.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      Ajoutez vos ordonnances et résultats d’analyses pour
                      enrichir votre DMP.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Mes documents</CardTitle>
              </CardHeader>
              <CardContent>
                {data.documents.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-muted-foreground">
                    Aucun document médical ajouté pour le moment.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {data.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col gap-3 rounded-2xl border border-slate-200 px-4 py-4 md:flex-row md:items-center md:justify-between"
                      >
                        <div className="flex items-start gap-3">
                          <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                            <FileText className="h-5 w-5" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {doc.titre}
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {getTypeLabel(doc.typeDocument)}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                              <span>
                                {doc.dateDocument
                                  ? new Date(
                                      doc.dateDocument,
                                    ).toLocaleDateString()
                                  : "-"}
                              </span>
                              <span>•</span>
                              <span>{doc.fileName}</span>
                              <span>•</span>
                              <span>{getVisibilityLabel(doc.visibilite)}</span>
                            </div>

                            {doc.description ? (
                              <p className="mt-2 text-sm text-slate-600">
                                {doc.description}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="rounded-xl"
                            disabled
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            Voir
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
