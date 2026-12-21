import { Link, useLocation } from "@tanstack/react-router";
import { LifeBuoy, Store, Waves } from "lucide-react";

import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Praias", icon: Waves },
  { to: "/seguranca", label: "Segurança", icon: LifeBuoy },
  { to: "/parceiros", label: "Parceiros", icon: Store },
] as const;

export function BottomNav() {
  const { pathname } = useLocation();
  const isActive = (to: string) =>
    to === "/" ? pathname === "/" || pathname.startsWith("/praias") : pathname.startsWith(to);

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <ul className="mx-auto grid max-w-md grid-cols-3">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = isActive(to);
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-[4.5rem] flex-col items-center justify-center gap-1 text-sm font-semibold transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-16 items-center justify-center rounded-full transition-colors",
                    active && "bg-accent",
                  )}
                >
                  <Icon className="size-6" strokeWidth={active ? 2.5 : 2} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
