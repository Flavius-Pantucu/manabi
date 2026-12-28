import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 text-sm leading-relaxed text-foreground">
      <h1 className="text-2xl font-semibold tracking-tight">Privacy Policy</h1>
      <p>
        You can study without an account. Your progress then stays in this browser and is not sent
        to us.
      </p>
      <h2 className="pt-2 text-lg font-semibold">Your account</h2>
      <p>
        If you sign up, we store your name, email address, hashed password, profile picture if you
        add one, and your study data: cards, reviews, quiz results, decks and settings. For each
        sign-in we also store the IP address and browser, to keep your account secure. A cookie
        keeps you signed in.
      </p>
      <h2 className="pt-2 text-lg font-semibold">Services we use</h2>
      <p>
        Resend delivers our emails, such as password resets. When you are signed in and play audio,
        the word or sentence is sent to ElevenLabs to create the speech. Errors in the app are
        reported to our own server. Traffic to this site passes through Cloudflare, which also checks the sign-up and password-reset forms for bots (Turnstile). We do not sell
        your data.
      </p>
      <h2 className="pt-2 text-lg font-semibold">Analytics</h2>
      <p>
        If you accept analytics cookies, Google Analytics counts page views and shows us how the
        site is used. It sets cookies (<code>_ga</code>, <code>_ga_*</code>) and receives your IP
        address, browser details and the pages you visit. Google processes this data under its own
        privacy policy. Nothing is loaded if you decline or have not chosen yet. The
        &ldquo;Analytics cookies&rdquo; switch in the menu changes your choice at any time and
        removes the cookies when you turn it off.
      </p>
    </article>
  );
}
