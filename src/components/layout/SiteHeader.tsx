import Link from "next/link";
import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getViewer } from "@/lib/auth";
import { avatarUrl } from "@/lib/profile";
import { ButtonLink } from "@/components/ui/Button";
import { Wordmark } from "@/components/brand/Wordmark";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MainNav } from "./MainNav";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";

export async function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const viewer = await getViewer();
  const nav = (
    <MainNav
      locale={locale}
      label={dict.nav.primary}
      citiesLabel={dict.nav.cities}
      sideLabels={{ jobs: dict.nav.jobs, freelance: dict.nav.freelance }}
      cityLabels={dict.cities}
    />
  );

  return (
    <header className="bg-paper">
      {/* Top bar: settings and account. Slim, and it scrolls away with the page. */}
      <div className="border-b border-line">
        <div className="mx-auto flex min-h-14 max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <LanguageSwitcher locale={locale} label={dict.common.language} />
          <ThemeToggle lightLabel={dict.common.themeLight} darkLabel={dict.common.themeDark} />
          <div className="ms-auto flex min-w-0 shrink items-center gap-1 sm:gap-3">
            {viewer ? (
              <UserMenu
                locale={locale}
                name={viewer.profile.display_name || viewer.user.email || ""}
                avatar={avatarUrl(viewer.profile.avatar_path)}
                isStaff={viewer.isStaff}
                labels={{
                  account: dict.nav.account,
                  dashboard: dict.nav.dashboard,
                  settings: dict.nav.settings,
                  admin: dict.nav.admin,
                  signOut: dict.nav.signOut,
                }}
              />
            ) : (
              <>
                <Link href={`/${locale}/sign-in`} className="inline-flex min-h-11 items-center px-1 text-[0.95rem] font-bold whitespace-nowrap underline-offset-[6px] hover:underline">
                  {dict.nav.signIn}
                </Link>
                <ButtonLink href={`/${locale}/sign-up`} variant="dark" size="md" className="min-w-0 max-w-full truncate whitespace-nowrap px-3">
                  {dict.nav.join}
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </div>
      {/* Wordmark, then the navigation. Sticky so the sections stay one tap away. */}
      <div className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
        <div className="mx-auto flex max-w-6xl flex-col px-4 pt-2 sm:px-6">
          <Link href={`/${locale}`} className="inline-flex min-h-11 w-fit items-center rounded-sm" aria-label={`PixelJobs — ${dict.nav.home}`}>
            <Wordmark className="h-6 w-auto text-ink" />
          </Link>
          <Suspense fallback={<div className="min-h-12" aria-hidden="true" />}>{nav}</Suspense>
        </div>
      </div>
    </header>
  );
}
