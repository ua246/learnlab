import Link from "next/link";

export const metadata = {
  title: "Build Week demo privacy notice | LearnLab",
  description: "Privacy notice for the LearnLab Science Coach Build Week demonstration.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f6f7f4] px-6 py-10 text-[#17212b] sm:py-16">
      <article className="mx-auto max-w-3xl rounded-3xl border border-[#e1e6e2] bg-white p-7 shadow-sm sm:p-12">
        <Link href="/" className="text-sm font-semibold text-[#246a69] underline underline-offset-4">
          LearnLab
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-[#60707b]">OpenAI Build Week demo</p>
        <h1 className="mt-3 text-4xl font-bold tracking-[-0.045em] text-[#17324d]">Privacy notice</h1>
        <p className="mt-4 text-sm text-[#60707b]">Effective 18 July 2026</p>

        <div className="mt-10 space-y-8 text-[1.02rem] leading-7 text-[#384650]">
          <section>
            <h2 className="text-xl font-bold text-[#17324d]">What this is</h2>
            <p className="mt-2">LearnLab Science Coach is a private, time-limited demonstration created for OpenAI Build Week. It is not a school service, does not provide production safeguarding, and must not be used with real student records.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#17324d]">Demo data only</h2>
            <p className="mt-2">All learner, teacher, class, progress, grade, homework and assessment information returned by the LearnLab Action is fabricated demonstration data. It does not identify real children, teachers, schools or classes.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#17324d]">How the Action works</h2>
            <p className="mt-2">The Custom GPT sends the demo key and the requested fictional student or class identifier to <span className="font-medium">learnlabgpt.usairam.co.uk</span> only when a user asks it to retrieve demo progress. The service uses that key to limit the fictional record it returns. It is read-only: it does not save revision plans, change records, contact anyone or make decisions about a person.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#17324d]">What users should not enter</h2>
            <p className="mt-2">Do not enter real names, school names, student identifiers, assessment results, health or safeguarding information, login credentials, or any other personal data into the GPT or the demo Action. Use only the fictional demo details supplied for the Build Week demonstration.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#17324d]">Third-party processing</h2>
            <p className="mt-2">Conversations take place in ChatGPT and are subject to the user&apos;s agreement with OpenAI. Build Week submissions and project pages are handled by Devpost under its own terms and privacy policy. This notice describes the LearnLab demo service only.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#17324d]">Retention and deletion</h2>
            <p className="mt-2">The demo does not intentionally store user-provided information. The fictional seed data is kept only as part of the source repository for the demonstration. This is not a production retention or deletion policy.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#17324d]">Contact</h2>
            <p className="mt-2">For questions about this Build Week demonstration, contact the project creator through the accompanying Devpost project page. Do not include personal or student information in an enquiry.</p>
          </section>
        </div>

        <p className="mt-12 border-t border-[#e3e8e5] pt-6 text-sm leading-6 text-[#60707b]">A real LearnLab release would require authenticated access, consent, audit logging, data-retention controls, encryption, safeguarding review and a production privacy policy before any real pupil data could be processed.</p>
      </article>
    </main>
  );
}
