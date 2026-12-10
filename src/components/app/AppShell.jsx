import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogOut, Menu, X, ArrowUpRight } from "lucide-react";
import Brand from "@/components/Brand";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import { useProfile } from "@/lib/useProfile";
import { ADMIN_NAV, PARTICIPATION_NAV } from "@/components/app/navConfig";

function NavLink({ item, pathname, onNavigate }) {
  const active = item.to === "/painel" || item.to === "/admin"
    ? pathname === item.to
    : pathname.startsWith(item.to);
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors",
        active
          ? "bg-primary/8 font-medium text-primary"
          : "text-foreground/70 hover:bg-secondary/70 hover:text-foreground"
      )}
    >
      <item.icon className={cn("h-4 w-4", active ? "text-primary" : "text-foreground/45")} />
      {item.label}
    </Link>
  );
}

export default function AppShell({ children }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { logout } = useAuth();
  const { profile, user, roles, isAdmin } = useProfile();

  const participation = PARTICIPATION_NAV.filter(
    (i) => !i.roles || isAdmin || i.roles.some((r) => roles.includes(r))
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Link to="/" onClick={() => setOpen(false)}>
          <Brand compact />
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6">
        <div>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
            Participação
          </p>
          <div className="space-y-0.5">
            {participation.map((item) => (
              <NavLink key={item.to} item={item} pathname={pathname} onNavigate={() => setOpen(false)} />
            ))}
          </div>
        </div>

        {isAdmin && (
          <div>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
              Centro de operações
            </p>
            <div className="space-y-0.5">
              {ADMIN_NAV.map((item) => (
                <NavLink key={item.to} item={item} pathname={pathname} onNavigate={() => setOpen(false)} />
              ))}
            </div>
          </div>
        )}

        <Link
          to="/causas"
          onClick={() => setOpen(false)}
          className="flex items-center justify-between rounded-lg border border-border/80 px-3 py-2 text-[12.5px] text-foreground/70 hover:border-primary/30 hover:text-primary"
        >
          Ver site público <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </nav>

      <div className="border-t border-border/70 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-heading text-[11px] font-semibold text-primary">
            {(profile?.full_name || user?.full_name || "IC").slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-foreground">
              {profile?.full_name || user?.full_name || "Participante"}
            </p>
            <p className="truncate text-[10.5px] text-muted-foreground">{user?.email}</p>
          </div>
          <button
            onClick={() => logout()}
            aria-label="Sair"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary/30">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-border/70 bg-card lg:block">
        {sidebar}
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur lg:hidden">
          <Link to="/">
            <Brand compact />
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-full border border-border p-2 text-foreground"
            aria-label="Abrir menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </header>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-foreground/30" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-[280px] bg-card shadow-lift">{sidebar}</div>
          </div>
        )}

        <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}