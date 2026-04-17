"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getDMP } from "@/lib/services/dmp.service";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { generateOrdonnancePDF } from "@/lib/utils/pdf";

export default function DMPPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const patientId = searchParams.get("patientId");

  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const targetId = patientId || user.id;
      const res = await getDMP(targetId);
      setData(res);
    };

    load();
  }, [user, patientId]);

  if (!data) return <p>Chargement DMP...</p>;

  // 🔥 PDF
  const handleGeneratePDF = (ordonnance: any) => {
    const meds = JSON.parse(ordonnance.medicaments);

    generateOrdonnancePDF({
      medecin: "Médecin",
      patient: "Patient",
      date: ordonnance.date,
      medicaments: meds,
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">
        {patientId ? "DMP du patient" : "Mon DMP"}
      </h1>

      {/* INFOS */}
      <Card>
        <CardHeader>
          <CardTitle>Informations médicales</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Groupe sanguin : {data.dossier?.groupeSanguin || "-"}</p>
          <p>Allergies : {data.dossier?.allergies || "Aucune"}</p>
        </CardContent>
      </Card>

      {/* ANTECEDENTS */}
      <Card>
        <CardHeader>
          <CardTitle>Antécédents</CardTitle>
        </CardHeader>
        <CardContent>
          {data.antecedents?.length === 0 && <p>Aucun antécédent</p>}

          {data.antecedents?.map((a: any) => (
            <div key={a.$id} className="border-b py-2">
              <p>{a.description}</p>
              <p className="text-xs text-muted-foreground">{a.type}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* CONSULTATIONS */}
      <Card>
        <CardHeader>
          <CardTitle>Consultations</CardTitle>
        </CardHeader>
        <CardContent>
          {data.consultations?.length === 0 && <p>Aucune consultation</p>}

          {data.consultations?.map((c: any) => (
            <div key={c.$id} className="border-b py-2">
              <p className="font-medium">{c.motif}</p>
              <p className="text-sm">{c.diagnostic}</p>
              <p className="text-xs text-muted-foreground">
                {c.date?.slice(0, 10)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 🔥 ORDONNANCES */}
      <Card>
        <CardHeader>
          <CardTitle>Ordonnances</CardTitle>
        </CardHeader>
        <CardContent>
          {data.ordonnances?.length === 0 && <p>Aucune ordonnance</p>}

          {data.ordonnances?.map((o: any) => (
            <div
              key={o.$id}
              className="border-b py-2 flex justify-between items-center"
            >
              <div>
                <p className="font-medium">Ordonnance</p>
                <p className="text-xs text-muted-foreground">
                  {o.date?.slice(0, 10)}
                </p>
              </div>

              <Button variant="outline" onClick={() => handleGeneratePDF(o)}>
                PDF
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
