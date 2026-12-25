import type { CertificationContent } from "@/lib/content";

// "Registrations & memberships" (25 Dec 2026, owner). These are trade
// registrations, not quality certifications, so they are plain text with no
// logos or badges. Hidden in Site Settings until the AEPC registration is in
// place (planned April, before first sales). Do not switch it on before then.
export function CertificationsSection({
  certifications,
  show,
  heading,
  note,
}: {
  certifications: CertificationContent[];
  show: boolean;
  heading?: string;
  note?: string;
}) {
  if (!show || certifications.length === 0) return null;

  return (
    <section className="w-full bg-background">
      <div className="mx-[127px] h-px bg-charcoal/10 sm:mx-[279px]" />
      <div className="mx-auto flex w-full max-w-[1728px] flex-col items-center gap-8 px-6 py-12 text-center sm:px-10 sm:py-16">
        <h2 className="text-h2 font-bold leading-[1.1] tracking-tight text-charcoal">
          {heading || "Registrations & memberships"}
        </h2>
        <span aria-hidden="true" className="h-px w-12 bg-charcoal/20" />
        {/* Fixed-width columns, centred as a group: one sits in the middle,
            two sit either side of the centre line, three fill the row. */}
        <ul className="flex w-full flex-col items-center gap-8 sm:flex-row sm:flex-wrap sm:items-start sm:justify-center sm:gap-x-8">
          {certifications.map((cert) => (
            <li key={cert.name} className={`flex w-full flex-col items-center gap-2 ${certifications.length > 3 ? "max-w-[15rem] sm:w-[11rem]" : "max-w-[22rem]"}`}>
              <span className="text-h3 font-bold text-green-gray-deep">{cert.name}</span>
              {cert.description && <span className={`text-support text-charcoal/70 ${certifications.length > 3 ? "max-w-[15rem]" : ""}`}>{cert.description}</span>}
            </li>
          ))}
        </ul>
        {note && <p className="text-support text-charcoal/60">{note}</p>}
      </div>
    </section>
  );
}
