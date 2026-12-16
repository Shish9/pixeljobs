import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Viewer } from "@/lib/auth";
import { Alert } from "@/components/ui/Alert";
import { Container } from "@/components/ui/Card";
import { showsJobsNav } from "@/lib/jobs";
import { unreadCount } from "@/lib/trust";
import { DashboardNav, PageHead } from "./parts";

/** Common frame for dashboard sub-pages: section nav, heading, optional mode gate. */
export async function DashShell({
  locale,
  dict,
  viewer,
  current,
  title,
  intro,
  action,
  requires,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  viewer: Viewer;
  current: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  requires?: "freelancer" | "client" | "employer";
  children: ReactNode;
}) {
  const [unread, jobsNav] = await Promise.all([unreadCount(), showsJobsNav(viewer.user.id, viewer.profile.is_employer)]);
  const blocked =
    (requires === "freelancer" && !viewer.profile.is_freelancer) ||
    (requires === "client" && !viewer.profile.is_client) ||
    (requires === "employer" && !viewer.profile.is_employer);
  return (
    <Container className="py-8 sm:py-12">
      <DashboardNav locale={locale} dict={dict} current={current} isFreelancer={viewer.profile.is_freelancer} isClient={viewer.profile.is_client} isEmployer={jobsNav} unread={unread} />
      <div className="mt-8"><PageHead title={title} intro={intro} action={blocked ? undefined : action} /></div>
      <div className="mt-8">
        {blocked ? <Alert>{requires === "freelancer" ? dict.market.freelancerOnly : requires === "employer" ? dict.jobs.employerOnly : dict.market.clientOnly}</Alert> : children}
      </div>
    </Container>
  );
}

export async function dashParams(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  return lang;
}
