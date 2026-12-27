import { Award, Download, ExternalLink, FileText } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { SectionHeading } from "../components/SectionHeading";

export function CertificatesSection() {
  const { data } = usePortfolio();
  const section = data.appearance.sections.find((s) => s.id === "certificates");

  return (
    <section id="certificates" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
      <SectionHeading
        kicker={section?.kicker ?? "Certificates"}
        title={section?.heading ?? "Certifications and credentials."}
        text={
          section?.intro ??
          "Certificates listed on my latest resume. Images, PDFs, and credential links can be uploaded through the Admin Dashboard."
        }
      />

      {data.certificates.length === 0 ? (
        <p className="panel muted mt-8 p-6 text-sm">
          No certificates added yet. Upload certificates from the Admin Dashboard.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.certificates.map((cert) => {
            const isImage = cert.fileType?.startsWith("image/") || cert.fileDataUrl?.startsWith("data:image/");
            const isPdf = cert.fileType === "application/pdf" || cert.fileDataUrl?.startsWith("data:application/pdf");

            return (
              <article
                key={cert.id}
                className="panel flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5"
              >
                {cert.fileDataUrl && isImage ? (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b" style={{ borderColor: "var(--line)" }}>
                    <img
                      src={cert.fileDataUrl}
                      alt={cert.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : cert.fileDataUrl && isPdf ? (
                  <div
                    className="flex aspect-[16/10] w-full flex-col items-center justify-center border-b"
                    style={{ borderColor: "var(--line)", background: "var(--bg)" }}
                  >
                    <FileText size={32} style={{ color: "var(--accent)" }} />
                    <span className="muted mt-2 text-xs">{cert.fileName || "PDF Certificate"}</span>
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        background: "color-mix(in srgb, var(--accent) 14%, transparent)",
                        color: "var(--accent)",
                      }}
                    >
                      <Award size={18} />
                    </span>
                    {cert.date ? <span className="muted text-xs">{cert.date}</span> : null}
                  </div>
                  <h3 className="mt-3 text-base font-semibold leading-snug">{cert.title}</h3>
                  <p className="muted mt-1 text-sm">{cert.issuer}</p>

                  {cert.skills.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {cert.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full px-2.5 py-0.5 text-xs"
                          style={{ background: "var(--bg)", color: "var(--muted)" }}
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    {cert.fileDataUrl ? (
                      <a
                        className="btn btn-secondary min-h-9 px-3 text-xs"
                        href={cert.fileDataUrl}
                        download={cert.fileName || `${cert.title}.pdf`}
                      >
                        <Download size={14} /> Download
                      </a>
                    ) : null}
                    {cert.credentialUrl ? (
                      <a
                        className="btn btn-ghost min-h-9 px-3 text-xs"
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink size={14} /> Verify
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
