import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Download, ExternalLink, GraduationCap, Mail, MapPin, User } from "lucide-react";
import { Github, Linkedin } from "../components/BrandIcons";
import { usePortfolio } from "../context/PortfolioContext";

export function Hero() {
  const { data } = usePortfolio();
  const { profile, resume } = data;
  const reduce = useReducedMotion();
  const resumeUrl = resume.fileDataUrl || resume.fallbackHref;

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <section
      id="home"
      className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.15fr_0.85fr] md:py-20"
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <p className="kicker">{profile.status}</p>
        <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight md:text-6xl">
          {profile.name}
        </h1>
        <p
          className="mt-3 text-xl font-medium md:text-2xl"
          style={{ color: "var(--accent)" }}
        >
          {profile.headline}
        </p>
        <p className="muted mt-5 max-w-xl text-base leading-7">{profile.heroIntro}</p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => scrollTo("projects")}
          >
            View Projects
          </button>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => scrollTo("contact")}
          >
            <Mail size={16} aria-hidden="true" />
            Contact Me
          </button>
          <a
            className="btn btn-secondary"
            href={resumeUrl}
            download={resume.fileName || "Kalaiselvi_Resume.pdf"}
          >
            <Download size={16} aria-hidden="true" />
            Download Resume
          </a>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            className="btn btn-ghost min-h-10 px-3"
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
          >
            <Github size={16} /> GitHub
          </a>
          <a
            className="btn btn-ghost min-h-10 px-3"
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
          >
            <Linkedin size={16} /> LinkedIn
          </a>
          {profile.socialLinks.map((social) =>
            social.url ? (
              <a
                key={social.id}
                className="btn btn-ghost min-h-10 px-3 text-xs"
                href={social.url}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={13} /> {social.label}
              </a>
            ) : null,
          )}
          <span className="muted inline-flex items-center gap-1.5 text-sm">
            <MapPin size={14} aria-hidden="true" />
            {profile.location}
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="flex flex-col items-center"
      >
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-full opacity-40 blur-xl"
            style={{
              background:
                "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
            }}
          />
          <div
            className="relative flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border-4 shadow-2xl sm:h-72 sm:w-72 md:h-80 md:w-80"
            style={{
              borderColor: "var(--accent)",
              background: "var(--card)",
            }}
          >
            {profile.photoDataUrl ? (
              <img
                src={profile.photoDataUrl}
                alt={`${profile.name} portrait`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-full"
                  style={{
                    background: "color-mix(in srgb, var(--accent) 16%, transparent)",
                    color: "var(--accent)",
                  }}
                >
                  <User size={40} aria-hidden="true" />
                </div>
                <p className="mt-4 text-lg font-semibold">{profile.name}</p>
                <p className="muted mt-1 text-xs">{profile.degree}</p>
              </div>
            )}
          </div>
        </div>

        <div className="panel mt-6 flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 text-center text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <GraduationCap size={14} style={{ color: "var(--accent)" }} />
            {profile.college}
          </span>
          <span className="muted">· Class of {profile.graduation}</span>
        </div>
      </motion.div>

      {data.heroStats && data.heroStats.length > 0 ? (
        <div
          className="grid grid-cols-2 gap-4 md:col-span-2 lg:grid-cols-4"
          aria-label="Portfolio highlights"
        >
          {data.heroStats.map((stat) => (
            <article
              key={stat.id}
              className="panel relative overflow-hidden px-5 py-5 transition duration-200 hover:-translate-y-0.5"
              style={{
                background:
                  "linear-gradient(180deg, color-mix(in srgb, var(--sky) 7%, var(--card)) 0%, var(--card) 100%)",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, var(--accent) 30%, var(--sky) 70%, transparent 100%)",
                }}
              />
              <p className="text-3xl font-semibold tracking-tight md:text-4xl">{stat.value}</p>
              <p className="muted mt-1.5 text-sm">{stat.label}</p>
            </article>
          ))}
        </div>
      ) : null}

      <button
        className="muted inline-flex w-fit items-center gap-2 bg-transparent text-left text-xs tracking-[0.16em] uppercase md:col-span-2"
        type="button"
        onClick={() => scrollTo("about")}
      >
        <ArrowDown size={14} aria-hidden="true" />
        Scroll to explore
      </button>
    </section>
  );
}
