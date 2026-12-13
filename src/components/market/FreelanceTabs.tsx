import Link from "next/link";

/** Services and Projects are the two halves of Freelance; on a phone Projects has no tab of its own, so this links the two. */
export function FreelanceTabs({ locale, label, services, projects, current }: { locale: string; label: string; services: string; projects: string; current: "services" | "projects" }) {
  const tab = (key: "services" | "projects", text: string) => (
    <li key={key}>
      <Link
        href={`/${locale}/${key}`}
        aria-current={current === key ? "page" : undefined}
        className={`inline-flex min-h-11 items-center border-b-[3px] px-1 text-sm font-semibold ${current === key ? "border-brand-600 text-ink" : "border-transparent text-ink-subtle hover:text-ink"}`}
      >
        {text}
      </Link>
    </li>
  );
  return (
    <nav aria-label={label} className="mb-6">
      <ul className="flex gap-6 border-b border-line">{tab("services", services)}{tab("projects", projects)}</ul>
    </nav>
  );
}
