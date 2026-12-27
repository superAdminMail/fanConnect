import Link from "next/link";
import { Gift, Mail, ArrowUpRight } from "lucide-react";
import { FOOTER_LINK_GROUPS, SOCIAL_LINKS } from "../constants/navigation";
import FooterYear from "./FooterYear";

type FooterProps = {
  siteName?: string;
  logoUrl?: string | null;
  email?: string | null;
  description?: string | null;
};

export default function Footer({
  siteName = "FanConnect",
  logoUrl,
  email,
  description = "Discover exciting giveaways, participate in campaigns, and track your registration every step of the way.",
}: FooterProps) {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-5 lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={siteName}
                  className="h-10 w-auto max-w-44 object-contain"
                />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Gift className="h-5 w-5" />
                </span>
              )}

              <span className="text-xl font-bold tracking-tight">
                {siteName}
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-7 text-muted-foreground">
              {description}
            </p>

            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <Mail className="h-4 w-4" />
                {email}
              </a>
            )}

            <div className="flex items-center gap-3 pt-1">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {FOOTER_LINK_GROUPS.map((group) => (
            <div key={group.title} className="space-y-5">
              <h3 className="text-sm font-semibold">{group.title}</h3>

              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.name}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <FooterYear /> {siteName}. All rights reserved.
          </p>

          <Link href="/terms" className="transition-colors hover:text-primary">
            Terms and Conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}
