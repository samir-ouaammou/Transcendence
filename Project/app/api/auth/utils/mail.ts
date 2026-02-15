import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendVerificationToken(email: string, token: string) {
  try {
    const link = `${process.env.DOMAIN}/api/auth/verify?token=${token}`;
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Verify your email",
      html: `
          <div>
            <a href="${link}">
              <h1>Click here to verify your email</h1>
            </a>
          </div>
        `,
    });
  } catch (error) {
    console.error("Email sending failed:", error);
    throw new Error("Email failed to send");
  }
}
