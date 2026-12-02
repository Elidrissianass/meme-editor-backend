import { config } from "@/config/config";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const TIMEOUT_MS = 10_000;

async function sendWithBrevo(
  apiKey: string,
  senderEmail: string,
  to: string,
  code: string,
) {
  const res = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: config.email.senderName, email: senderEmail },
      to: [{ email: to }],
      subject: `Your login code: ${code}`,
      textContent: `Your Meme Generator login code is ${code}. It expires soon. If you didn't ask for it, ignore this email.`,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Brevo responded ${res.status}: ${await res.text()}`);
  }
}

export async function sendLoginCode(email: string, code: string) {
  const { apiKey, senderEmail } = config.email;
  if (!apiKey || !senderEmail) {
    console.log(`[email] Login code for ${email}: ${code}`);
    return;
  }
  await sendWithBrevo(apiKey, senderEmail, email, code);
}
