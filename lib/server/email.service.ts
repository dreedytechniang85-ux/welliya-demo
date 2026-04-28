import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendRdvConfirmationEmail({
  to,
  patientNom,
  medecinNom,
  date,
  type,
}: {
  to: string;
  patientNom: string;
  medecinNom: string;
  date: string;
  type: string;
}) {
  if (!to) return { success: false };

  const formattedDate = new Date(date).toLocaleString("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  });

  await resend.emails.send({
    from: process.env.EMAIL_FROM || "WELIYA <onboarding@resend.dev>",
    to,
    subject: "Confirmation de votre rendez-vous WELIYA",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>Rendez-vous confirmé</h2>
        <p>Bonjour ${patientNom},</p>
        <p>Votre rendez-vous avec <strong>Dr ${medecinNom}</strong> est confirmé.</p>
        <p><strong>Date :</strong> ${formattedDate}</p>
        <p><strong>Type :</strong> ${type}</p>
        <p>Merci d’utiliser WELIYA.</p>
      </div>
    `,
  });

  return { success: true };
}

export async function sendRdvRefusEmail({
  to,
  patientNom,
  medecinNom,
  date,
}: {
  to: string;
  patientNom: string;
  medecinNom: string;
  date: string;
}) {
  if (!to) return { success: false };

  const formattedDate = new Date(date).toLocaleString("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  });

  await resend.emails.send({
    from: process.env.EMAIL_FROM || "WELIYA <onboarding@resend.dev>",
    to,
    subject: "Réponse à votre demande de rendez-vous WELIYA",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>Rendez-vous non confirmé</h2>
        <p>Bonjour ${patientNom},</p>
        <p>Votre demande de rendez-vous avec <strong>Dr ${medecinNom}</strong> du ${formattedDate} n’a pas pu être confirmée.</p>
        <p>Vous pouvez choisir un autre créneau depuis l’annuaire WELIYA.</p>
      </div>
    `,
  });

  return { success: true };
}
