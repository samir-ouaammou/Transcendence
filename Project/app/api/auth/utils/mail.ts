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

export async function sendForgotPasswordToken(email: string, token: any) {
  try {
    const resetLink = `${process.env.DOMAIN}/reset-password?token=${token}`;
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Reset Your Password",
      html: `
          <div>
            <p>We received a request to reset your password.</p>
            <p>If you made this request, please click the link below to set a new password:</p>
            <a href="${resetLink}">
              <h1>Reset Your Password</h1>
            </a>
            <p>If you did not request a password reset, you can safely ignore this email.</p>
          </div>
        `,
    });
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    throw new Error(
      "An error occurred while sending the password reset email.",
    );
  }
}
