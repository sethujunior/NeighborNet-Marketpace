import { Link, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { DemoBadge } from "@/components/common";
import type { Role } from "@/types";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export interface SidebarItem {
  label: string;
  icon: LucideIcon;
  id: string;
}

export function Sidebar({
  items,
  active,
  onSelect,
}: {
  items: SidebarItem[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <aside className="flex shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:min-h-[calc(100vh-4rem)] lg:w-64">
      <div className="hidden border-b border-sidebar-border p-5 lg:block">
        <div className="text-xs uppercase tracking-wider text-sidebar-foreground/60">
          Signed in as
        </div>
        <div className="mt-1 font-semibold text-sidebar-accent-foreground">
          {user?.firstName} {user?.lastName}
        </div>
        <div className="mt-1 inline-block rounded-full bg-sidebar-primary px-2 py-0.5 text-[10px] font-bold text-sidebar-primary-foreground">
          {user?.role}
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
        {items.map((it) => (
          <button
            key={it.id}
            onClick={() => onSelect(it.id)}
            className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active === it.id ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent"}`}
          >
            <it.icon className="h-4 w-4" />
            {it.label}
          </button>
        ))}
      </nav>
      <div className="mt-auto hidden p-3 lg:block">
        <Link
          to="/marketplace"
          className="block rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent"
        >
          ← Back to marketplace
        </Link>
        <button
          onClick={() => {
            logout();
            navigate({ to: "/login", replace: true });
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}

export function DashboardLayout({
  roles,
  title,
  items,
  active,
  onSelect,
  action,
  children,
}: {
  roles: Role[];
  title: string;
  items: SidebarItem[];
  active: string;
  onSelect: (id: string) => void;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ProtectedRoute roles={roles}>
      <div className="flex flex-col lg:flex-row">
        <Sidebar items={items} active={active} onSelect={onSelect} />
        <main className="min-w-0 flex-1 p-4 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
              <DemoBadge />
            </div>
            {action}
          </div>
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
