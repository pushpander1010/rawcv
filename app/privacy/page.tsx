import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn how rawcv handles browser drafts, AI and PDF processing, analytics, ads, support emails, retention, deletion, cookies, and your privacy choices.",
  alternates: { canonical: "https://www.rawcv.com/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 px-6 py-16">
      <div className="max-w-2xl mx-auto prose prose-gray prose-sm sm:prose-base">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Privacy Policy", href: "/privacy" }]} />
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Privacy Policy</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-10">Last updated: December 10, 2026</p>

        <Section title="1. Who we are">
          <p>rawcv (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) operates the website at <strong>rawcv.com</strong>. rawcv is a free resume builder with no accounts, no sign-in, and no payments. This policy explains what data is handled when you use it, and how you control it.</p>
        </Section>

        <Section title="2. Information we handle">
          <ul>
            <li><strong>Resume drafts and photos you save in your browser</strong> — drafts, uploaded photos, and editor content persist in your browser&apos;s localStorage, on your device and under your control. We never see this stored data unless you actively use a feature that sends it to our servers (see below).</li>
            <li><strong>Content you send for AI or PDF features</strong> — when you use AI features (resume text, job descriptions, chat messages, uploaded resume files), that content is transmitted through our server APIs to <strong>OpenCode Zen</strong> for AI inference. When you export a PDF, your resume content is rendered server-side with Puppeteer/Chromium.</li>
            <li><strong>Contact and support email</strong> — if you email us, we receive your address and message content so we can reply. Email may be processed via <strong>Resend</strong>.</li>
            <li><strong>Aggregated usage analytics</strong> — collected via <strong>Vercel Analytics</strong> (pages visited, features used). We do not collect names, passwords, or payment details because the product has no accounts or payments.</li>
          </ul>
        </Section>

        <Section title="3. How we use your information">
          <ul>
            <li>To provide AI-powered resume analysis, suggestions, and PDF downloads you request.</li>
            <li>To respond to contact and support emails.</li>
            <li>To operate, secure, and improve the service through aggregated, anonymised analytics.</li>
          </ul>
        </Section>

        <Section title="4. Third-party processors">
          <p>Content is shared with the following processors only to the extent necessary to operate the service. Their own policies apply to data they process, and we do not claim they never retain data:</p>
          <ul>
            <li><strong>OpenCode Zen</strong> — AI inference for resume analysis and chat. Content you submit to AI features is sent to OpenCode Zen and subject to its data policies.</li>
            <li><strong>Vercel</strong> — hosting and analytics.</li>
            <li><strong>Resend</strong> — processes contact and support email delivery.</li>
            <li><strong>Google AdSense and Google consent/CMP</strong> — may use cookies for ads and consent management, subject to your consent choices.</li>
          </ul>
        </Section>

        <Section title="5. Data retention and deletion">
          <p>Resume content sent to our servers for AI inference or PDF generation is processed to fulfil your request and is not permanently stored by rawcv. Drafts and photos in your browser localStorage remain until you delete them — use the in-app <strong>Reset</strong> option or clear your browser site storage to remove them. Contact emails are retained only as long as needed to handle your request.</p>
        </Section>

        <Section title="6. Cookies">
          <p>We do not use account or login cookies because there are no accounts. <strong>Google AdSense</strong> and Google&apos;s consent management platform may set cookies for advertising and consent preferences, subject to your consent. Your browser localStorage holds your drafts and photos as described above. You can clear cookies and site data in your browser settings at any time.</p>
        </Section>

        <Section title="7. Your rights">
          <p>Depending on your jurisdiction you may have the right to access, correct, or delete personal data we hold (for example, a support email thread). Because drafts live in your own browser, you can delete them directly at any time. To exercise other rights, contact us at the email below.</p>
        </Section>

        <Section title="8. Children">
          <p>rawcv is not directed at children under 13. We do not knowingly collect data from children.</p>
        </Section>

        <Section title="9. Changes to this policy">
          <p>We may update this policy from time to time. The &quot;Last updated&quot; date at the top will reflect any changes. Continued use of the service after changes constitutes acceptance.</p>
        </Section>

        <Section title="10. Contact">
          <p>Questions about this policy? Email us at <a href="mailto:privacy@rawcv.com" className="text-brand-600 hover:underline">privacy@rawcv.com</a>.</p>
        </Section>

        <div className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
          <Link href="/" className="text-brand-600 hover:underline">← Back to rawcv</Link>
          {" · "}
          <Link href="/terms" className="text-brand-600 hover:underline">Terms of Service</Link>
        </div>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">{title}</h2>
      <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">{children}</div>
    </section>
  );
}
