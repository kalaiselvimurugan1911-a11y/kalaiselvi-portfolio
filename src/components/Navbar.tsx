import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Moon, Settings, Sun, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { usePortfolio } from "../context/PortfolioContext";
import { useActiveSection } from "../hooks/useActiveSection";

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { data } = usePortfolio();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const onHome = location.pathname === "/";

  const visibleSections = data.appearance.sections.filter((s) => s.visible);
  const navLinks = [
    { id: "home", label: "Home" },
    ...visibleSections.map((s) => ({ id: s.id, label: s.label })),
  ];
  const active = useActiveSection(navLinks.map((item) => item.id));
  const resumeUrl = data.resume.fileDataUrl || data.resume.fallbackHref;

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  function go(id: string) {
    setOpen(false);
    if (!onHome) {
      navigate("/", { state: { scrollTo: id } });
      return;
    }
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        background: "color-mix(in srgb, var(--bg) 88%, transparent)",
        borderColor: "var(--line)",
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          className="text-sm font-semibold tracking-[0.16em]"
          aria-label={`${data.profile.name} home`}
        >
          {data.profile.wordmark}
        </Link>

        <nav className="hidden items-center gap-4 lg:flex" aria-label="Primary">
          {navLinks.map((item) => (
            <button
              key={item.id}
              className="nav-link cursor-pointer bg-transparent"
              data-active={onHome && active === item.id}
              onClick={() => go(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            className="btn btn-ghost min-h-10 px-3"
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link
            to="/admin"
            className="btn btn-ghost hidden min-h-10 px-3 sm:inline-flex"
            aria-label="Open Admin Dashboard"
            title="Admin Dashboard"
          >
            <Settings size={15} />
            <span className="hidden xl:inline">Admin</span>
          </Link>
          <a
            className="btn btn-primary hidden min-h-10 sm:inline-flex"
            href={resumeUrl}
            download={data.resume.fileName || "Kalaiselvi_Resume.pdf"}
          >
            Resume
          </a>
          <button
            className="btn btn-ghost min-h-10 px-3 lg:hidden"
            type="button"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          className="border-t px-4 py-3 lg:hidden"
          style={{ borderColor: "var(--line)" }}
          aria-label="Mobile"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <button
                key={item.id}
                className="btn btn-ghost justify-start"
                type="button"
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            ))}
            <Link className="btn btn-ghost justify-start" to="/admin" onClick={() => setOpen(false)}>
              <Settings size={15} /> Admin Dashboard
            </Link>
            <a
              className="btn btn-primary"
              href={resumeUrl}
              download={data.resume.fileName || "Kalaiselvi_Resume.pdf"}
            >
              Download Resume
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
