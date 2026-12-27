import { SITE_LINKS } from "@/components/site-links";
import { SocialIcon } from "@/components/social-icons";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { withBasePath } from "@/lib/config";
import { toBanglaDigits } from "@/lib/money";
import type { Lang } from "@/i18n/config";

const LABELS = { whatsapp: "WhatsApp", facebook: "Facebook", linkedin: "LinkedIn", github: "GitHub" } as const;

/** The rupantorsoft.com footer (same layout and links as src/partials/footer.html on the static site). */
export function SiteFooter({ t, lang }: { t: Dictionary; lang: Lang }) {
  const year = String(new Date().getFullYear());
  const columns = [
    {
      id: "footer-software",
      title: t.footer.software,
      links: [
        { href: SITE_LINKS.postpilot, label: "Post Pilot" },
        { href: SITE_LINKS.reachflow, label: "ReachFlow" },
        { href: withBasePath("/"), label: "BazarOS" },
      ],
    },
    {
      id: "footer-games",
      title: t.footer.gamesAndServices,
      links: [
        { href: SITE_LINKS.tongErAdda, label: t.footer.tongErAdda },
        { href: `${SITE_LINKS.home}#services`, label: t.footer.services },
        { href: `${SITE_LINKS.home}#contact`, label: t.footer.contact },
      ],
    },
    {
      id: "footer-legal",
      title: t.footer.legal,
      links: [
        { href: SITE_LINKS.privacy, label: t.footer.privacy },
        { href: SITE_LINKS.dataDeletion, label: t.footer.dataDeletion },
      ],
    },
  ];
  return (
    <footer className="border-t border-white/10 bg-ink-950 pb-8 pt-14">
      <div className="container-page">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <a href={SITE_LINKS.home} className="font-display text-xl font-bold text-white">
              Rupantor<span className="text-brand-400">soft</span>
            </a>
            <p className="mt-3 max-w-xs text-slate-400">{t.footer.tagline}</p>
            <ul className="mt-5 flex items-center gap-2" aria-label={t.footer.social}>
              {(["whatsapp", "facebook", "linkedin", "github"] as const).map((name) => (
                <li key={name}>
                  <a href={SITE_LINKS[name]} target="_blank" rel="noopener noreferrer" aria-label={LABELS[name]} className="social-link">
                    <SocialIcon name={name} className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {columns.map(({ id, title, links }) => (
            <nav key={id} aria-labelledby={id}>
              <h2 id={id} className="footer-heading">{title}</h2>
              <ul className="mt-3">
                {links.map(({ href, label }) => (
                  <li key={href}><a href={href} className="footer-link">{label}</a></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-12 border-t border-white/10 pt-6 text-sm text-slate-400">
          &copy; {lang === "bn" ? toBanglaDigits(year) : year} {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
