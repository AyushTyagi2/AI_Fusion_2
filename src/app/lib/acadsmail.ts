import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER || "ayush04coder@gmail.com",
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendacadMail({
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
  try {
    const info = await transporter.sendMail({
      from: `"AcadStack" <${process.env.GMAIL_USER || "ayush04coder@gmail.com"}>`,
      to,
      subject: `Enrollment Status Update: ${course}`,
      text: `Hello ${author},

Your enrollment status for "${course}" has been updated to: ${status}

If you have any questions, please contact us.

Best regards,
AcadStack Team
IIT Ropar`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Enrollment Status Update</h2>
          <p>Hello <strong>${author}</strong>,</p>
          <p>Your enrollment status for <strong>"${course}"</strong> has been updated to:</p>
          <p style="font-size: 18px; color: #2563eb; font-weight: bold;">${status}</p>
          <p>If you have any questions, please don't hesitate to contact us.</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          <p style="color: #666; font-size: 14px;">Best regards,<br>AcadStack Team<br>IIT Ropar</p>
        </div>
      `,
    });

    console.log("Email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Failed to send email:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Email delivery failed: ${errorMessage}`);
  }
}