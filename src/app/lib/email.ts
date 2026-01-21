import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendStatusMail({
  to,
  author,
  course,
  status,
}: {
  to: string;
  author: string;
  course: string;
  status: string;
}) {
  await resend.emails.send({
    from:  "AcadStack <onboarding@resend.dev>",
    to,
    subject: `Course Status Update – ${course}`,
    text: `
Hello ${author},

The status of course "${course}" has changed to "${status}".

Please contact the academic section if you did not intend this change.

Thanks,
AcadStack
    `,
  });
}
