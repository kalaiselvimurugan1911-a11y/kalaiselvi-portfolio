import { Link } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("Page not found");
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="kicker">404</p>
      <h1 className="mt-3 text-4xl font-semibold">This page is not on the portfolio.</h1>
      <p className="muted mt-3">The address does not match a section, case study, or demo.</p>
      <Link className="btn btn-primary mt-6" to="/">
        Go to the homepage
      </Link>
    </main>
  );
}
