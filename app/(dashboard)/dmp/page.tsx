"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { databases } from "@/lib/appwrite";
import { Query } from "appwrite";
import { useAuth } from "@/lib/auth-context";
import { getDMP } from "@/lib/services/dmp.service";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";
import { generateOrdonnancePDF } from "@/lib/utils/pdf";
import { logLectureDMP } from "@/lib/services/journal-dmp.service";

interface PatientItem {
  $id: string;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  role?: string;
  organisationId?: string | null;
  actif?: boolean;
}

interface DMPData {
  dossier?: {
    groupeSanguin?: string;
    allergies?: string;
    maladiesChroniques?: string;
    traitementsEnCours?: string;
    contactUrgenceNom?: string;
    contactUrgenceTelephone?: string;
    medecinTraitantId?: string | null;
  } | null;
  antecedents?: any[];
  consultations?: any[];
  ordonnances?: any[];
  documents?: any[];
}

export default function DMPPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const patientId = searchParams.get("patientId");

  const [data, setData] = useState<DMPData | null>(null);
  const [patient, setPatient] = useState<PatientItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwnDmp = !patientId || patientId === user?.id;
  const isMedecin = user?.role === "medecin";
  const isPatientLibre = user?.role === "patient_libre";

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const targetId = patientId || user.id;

        // Cas 1 : patient libre ouvre son propre DMP
        if (isPatientLibre && targetId !== user.id) {
          setError("Vous n’êtes pas autorisé à consulter ce DMP.");
          return;
        }

        // Cas 2 : médecin ouvre le DMP d’un assuré de son organisation
        if (isMedecin && patientId) {
          if (!user.organisationId) {
            setError(
              "Votre compte médecin n’est rattaché à aucune organisation.",
            );
            return;
          }

          const patientRes = await databases.getDocument(
            DB_ID,
            COLLECTIONS.USERS,
            patientId,
          );

          const patientData = patientRes as unknown as PatientItem;

          if (patientData.organisationId !== user.organisationId) {
            setError("Ce patient n’appartient pas à votre organisation.");
            return;
          }

          setPatient(patientData);
        }

        // Cas 3 : médecin sans patientId => accès refusé
        if (isMedecin && !patientId) {
          setError("Aucun patient sélectionné pour le DMP.");
          return;
        }

        const res = await getDMP(targetId);
        setData(res);

        if (user.role === "medecin" && patientId) {
          await logLectureDMP({
            patientId: targetId,
            utilisateurId: user.id,
            utilisateurNom: `${user.prenom || ""} ${user.nom || ""}`.trim(),
            roleUtilisateur: user.role,
            organisationId: user.organisationId || null,
            details: "Ouverture du DMP depuis l’espace médecin",
          });
        }

        // Ici, plus tard, tu pourras appeler une journalisation :
        // await logAccesDMP({ patientId: targetId, action: "lecture", ... })
      } catch (err) {
        console.error("Erreur chargement DMP :", err);
        setError("Impossible de charger le dossier médical.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user, patientId, isMedecin, isPatientLibre]);

  const parsedOrdonnances = useMemo(() => {
    return (data?.ordonnances || []).map((o: any) => {
      let medicaments = [];

      try {
        medicaments = o.medicaments ? JSON.parse(o.medicaments) : [];
      } catch {
        medicaments = [];
      }

      return {
        ...o,
        parsedMedicaments: Array.isArray(medicaments) ? medicaments : [],
      };
    });
  }, [data?.ordonnances]);

  const handleGeneratePDF = (ordonnance: any) => {
    try {
      const meds = ordonnance.parsedMedicaments || [];

      generateOrdonnancePDF({
        medecin: ordonnance.medecinNom || "Médecin",
        patient: patient
          ? `${patient.prenom || ""} ${patient.nom || ""}`.trim()
          : "Patient",
        date: ordonnance.date,
        medicaments: meds,
      });
    } catch (err) {
      console.error("Erreur génération PDF :", err);
      alert("Impossible de générer le PDF de l’ordonnance.");
    }
  };

  const handleBack = () => {
    if (isMedecin && patientId) {
      router.push(`/medecin/patients/${patientId}`);
      return;
    }

    if (isPatientLibre) {
      router.push("/patient-libre");
      return;
    }

    router.back();
  };

  return (
    <ProtectedRoute allowedRoles={["medecin", "patient_libre"]}>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              {isOwnDmp ? "Mon DMP" : "DMP du patient"}
            </h1>
            <p className="text-muted-foreground">
              Dossier médical partagé, consultations et ordonnances
            </p>
          </div>

          <Button variant="outline" onClick={handleBack}>
            Retour
          </Button>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Chargement DMP...
            </CardContent>
          </Card>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center text-red-600">
              {error}
            </CardContent>
          </Card>
        ) : !data ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune donnée DMP trouvée.
            </CardContent>
          </Card>
        ) : (
          <>
            {!isOwnDmp && patient && (
              <Card>
                <CardHeader>
                  <CardTitle>Patient concerné</CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Nom complet</p>
                    <p className="font-medium">
                      {patient.prenom || "-"} {patient.nom || ""}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-medium">
                      {patient.role === "assure"
                        ? "Assuré"
                        : patient.role || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">
                      {patient.email || "Non renseigné"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">Téléphone</p>
                    <p className="font-medium">
                      {patient.telephone || "Non renseigné"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Informations médicales</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Groupe sanguin
                  </p>
                  <p className="font-medium">
                    {data.dossier?.groupeSanguin || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Allergies</p>
                  <p className="font-medium">
                    {data.dossier?.allergies || "Aucune"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Maladies chroniques
                  </p>
                  <p className="font-medium">
                    {data.dossier?.maladiesChroniques || "Aucune"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Traitements en cours
                  </p>
                  <p className="font-medium">
                    {data.dossier?.traitementsEnCours || "Aucun"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Contact d’urgence
                  </p>
                  <p className="font-medium">
                    {data.dossier?.contactUrgenceNom || "Non renseigné"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Téléphone urgence
                  </p>
                  <p className="font-medium">
                    {data.dossier?.contactUrgenceTelephone || "Non renseigné"}
                  </p>
                </div>
              </CardContent>
            </Card>
            {/* DOCUMENTS MÉDICAUX */}
            <Card>
              <CardHeader>
                <CardTitle>Documents médicaux</CardTitle>
              </CardHeader>

              <CardContent>
                {!data.documents || data.documents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucun document médical trouvé.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.documents.map((doc: any) => (
                      <div
                        key={doc.$id}
                        className="flex flex-wrap items-center justify-between gap-3 border rounded-lg p-4"
                      >
                        <div>
                          <p className="font-medium">
                            {doc.titre || doc.nom || "Document médical"}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Type :{" "}
                            {doc.typeDocument || doc.type || "Non renseigné"}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Date :{" "}
                            {(
                              doc.dateCreation ||
                              doc.dateUpload ||
                              doc.$createdAt ||
                              ""
                            ).slice(0, 10) || "-"}
                          </p>

                          {doc.description && (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {doc.description}
                            </p>
                          )}
                        </div>

                        {doc.fileUrl ? (
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="outline">Ouvrir</Button>
                          </a>
                        ) : doc.url ? (
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="outline">Ouvrir</Button>
                          </a>
                        ) : (
                          <Button variant="outline" disabled>
                            Fichier indisponible
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Antécédents</CardTitle>
              </CardHeader>
              <CardContent>
                {data.antecedents?.length === 0 ? (
                  <p>Aucun antécédent</p>
                ) : (
                  <div className="space-y-3">
                    {data.antecedents?.map((a: any) => (
                      <div key={a.$id} className="border-b py-2 last:border-0">
                        <p className="font-medium">{a.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {a.type} — {a.date?.slice(0, 10) || "-"}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Consultations</CardTitle>
              </CardHeader>
              <CardContent>
                {data.consultations?.length === 0 ? (
                  <p>Aucune consultation</p>
                ) : (
                  <div className="space-y-3">
                    {data.consultations?.map((c: any) => (
                      <div key={c.$id} className="border-b py-2 last:border-0">
                        <p className="font-medium">
                          {c.motif || "Consultation"}
                        </p>
                        <p className="text-sm">{c.diagnostic || "-"}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.date?.slice(0, 10)} — {c.type || "-"}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ordonnances</CardTitle>
              </CardHeader>
              <CardContent>
                {parsedOrdonnances.length === 0 ? (
                  <p>Aucune ordonnance</p>
                ) : (
                  <div className="space-y-4">
                    {parsedOrdonnances.map((o: any) => (
                      <div
                        key={o.$id}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-medium">
                              Ordonnance du {o.date?.slice(0, 10) || "-"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Statut : {o.statut || "-"} | Paiement :{" "}
                              {o.statutPaiement || "-"}
                            </p>
                          </div>

                          <Button
                            variant="outline"
                            onClick={() => handleGeneratePDF(o)}
                          >
                            PDF
                          </Button>
                        </div>

                        {o.parsedMedicaments?.length > 0 ? (
                          <div className="space-y-2">
                            {o.parsedMedicaments.map(
                              (m: any, index: number) => (
                                <div
                                  key={index}
                                  className="rounded-md bg-gray-50 border p-3 text-sm"
                                >
                                  <p className="font-medium">{m.nom || "-"}</p>
                                  <p className="text-muted-foreground">
                                    Dosage : {m.dosage || "-"} | Posologie :{" "}
                                    {m.posologie || "-"} | Durée :{" "}
                                    {m.duree || "-"} | Quantité :{" "}
                                    {m.quantite || 0}
                                  </p>
                                </div>
                              ),
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            Aucun médicament exploitable.
                          </p>
                        )}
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
