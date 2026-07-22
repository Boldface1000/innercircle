import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Twitter, Send, MapPin, Phone, LifeBuoy } from "lucide-react";

const socials = [
  { href: "https://instagram.com/paigebueckers1", label: "Instagram", Icon: Instagram },
  { href: "https://facebook.com/paigebueckers", label: "Facebook", Icon: Facebook },
  { href: "https://twitter.com/paigebueckers1", label: "Twitter", Icon: Twitter },
  { href: "https://t.me/+cI9JRa_t_eJlZjA0", label: "Telegram", Icon: Send },
];

const sponsors = ["Nike", "Gatorade", "StateFarm", "Bose", "Crocs"];

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/60 mt-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="font-display tracking-[0.3em] text-foreground">
            PAIGE BUECKERS · INNER CIRCLE
          </div>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            An exclusive members-only fan experience. Verified content, private community.
          </p>
          <div className="mt-4 flex items-center gap-3">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="h-9 w-9 grid place-items-center rounded-md border border-border/60 text-muted-foreground hover:text-foreground hover:border-accent transition"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="text-sm">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">
            Contact
          </div>
          <div className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4 mt-0.5" />
            <span>
              2200 East Devon Ave
              <br />
              Des Plaines, IL 60018, USA
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-muted-foreground">
            <Phone className="h-4 w-4" />
            <a href="tel:+18475550199" className="hover:text-foreground">
              +1 (847) 555-0199
            </a>
          </div>
        </div>

        <div className="text-sm">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">
            Sponsors
          </div>
          <ul className="space-y-1.5 text-muted-foreground">
            {sponsors.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="text-sm">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">
            Help
          </div>
          <ul className="space-y-1.5">
            <li>
              <Link
                to="/support"
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
              >
                <LifeBuoy className="h-3.5 w-3.5" /> Support
              </Link>
            </li>
            <li>
              <a
                href="mailto:paigebeuckers.fansprotection@gmail.com"
                className="text-muted-foreground hover:text-foreground"
              >
                paigebeuckers.fansprotection@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/40 py-5 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        © {new Date().getFullYear()} The Inner Circle · Members only
      </div>
    </footer>
  );
}
