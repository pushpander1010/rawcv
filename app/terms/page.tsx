import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Read the terms for rawcv’s free resume tools, including acceptable use, local drafts, AI-generated content, intellectual property, and liability.",
  alternates: { canonical: "https://www.rawcv.com/terms" },
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 px-6 py-16">
      <div className="max-w-2xl mx-auto">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Terms of Service", href: "/terms" }]} />
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Terms of Service</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-10">Last updated: December 10, 2026</p>

        <Section title="1. Acceptance">
          <p>By accessing or using rawcv (&quot;the Service&quot;) you agree to be bound by these Terms. If you do not agree, do not use the Service.</p>
        </Section>

        <Section title="2. Description of service">
          <p>rawcv is a free resume builder offering AI-powered resume analysis, optimisation, and PDF generation. There are no accounts, no sign-in, no payments, and no credits. Your drafts and photos are stored in your own browser&apos;s localStorage; content you submit to AI or PDF features is processed through our servers as described in our Privacy Policy.</p>
        </Section>

        <Section title="3. No accounts; your responsibilities">
          <ul>
            <li>Because there are no accounts, there are no passwords or credentials to secure — but your drafts live on your device, so you are responsible for the device and browser you use.</li>
            <li>You must be at least 13 years old to use the Service.</li>
            <li>You are responsible for the accuracy of information in your resume and for keeping your own backup copies. Clearing browser storage or using Reset permanently deletes local drafts.</li>
            <li>We reserve the right to restrict or block access for misuse or abuse of the Service.</li>
          </ul>
        </Section>

        <Section title="4. Free service">
          <ul>
            <li>rawcv is completely free to use. All features are available without payment or account creation.</li>
            <li>We reserve the right to modify or discontinue any feature with reasonable notice.</li>
          </ul>
        </Section>

        <Section title="5. Acceptable use">
          <p>You agree not to:</p>
          <ul>
            <li>Use the Service to generate false, misleading, or fraudulent resumes.</li>
            <li>Attempt to reverse-engineer, scrape, overload, or abuse the site or its APIs.</li>
            <li>Upload or submit content that is illegal, harmful, or infringes third-party rights.</li>
            <li>Attempt to circumvent rate limits, access controls, or consent choices.</li>
          </ul>
        </Section>

        <Section title="6. Intellectual property">
          <p>You retain ownership of the resume content you create or upload. By using the Service you grant rawcv a limited licence to process that content solely to provide the features you request (including server-side AI inference via OpenCode Zen and PDF rendering). rawcv retains all rights to the platform, UI, and underlying code.</p>
        </Section>

        <Section title="7. AI-generated content">
          <p>AI suggestions and enhancements are generated automatically and may contain errors. You are solely responsible for reviewing and verifying any content before submitting it to employers. AI output is not professional or legal advice and does not guarantee employment outcomes.</p>
        </Section>

        <Section title="8. Disclaimer of warranties">
          <p>The Service is provided &quot;as is&quot; without warranties of any kind. We do not guarantee that the Service will be uninterrupted, error-free, or that AI outputs will be accurate or suitable for any particular purpose.</p>
        </Section>

        <Section title="9. Limitation of liability">
          <p>To the maximum extent permitted by law, rawcv shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service, including loss of locally stored drafts. Because the Service is free, our total liability shall not exceed INR 1,000.</p>
        </Section>

        <Section title="10. Changes to terms">
          <p>We may update these Terms at any time. The &quot;Last updated&quot; date will reflect changes. Continued use after changes constitutes acceptance.</p>
        </Section>

        <Section title="11. Governing law">
          <p>These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of India.</p>
        </Section>

        <Section title="12. Contact">
          <p>Questions? Email us at <a href="mailto:support@rawcv.com" className="text-brand-600 hover:underline">support@rawcv.com</a>.</p>
        </Section>

        <div className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
          <Link href="/" className="text-brand-600 hover:underline">← Back to rawcv</Link>
          {" · "}
          <Link href="/privacy" className="text-brand-600 hover:underline">Privacy Policy</Link>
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
