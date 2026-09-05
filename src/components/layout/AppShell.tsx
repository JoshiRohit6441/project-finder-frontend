import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Calendar,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  PanelLeftClose,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/cn";

const navGroups = [
  {
    label: "Workspace",
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard },
      { to: "/campaigns", label: "Campaigns", icon: Briefcase },
      { to: "/jobs", label: "Jobs", icon: ListChecks },
      { to: "/leads", label: "Leads", icon: Users },
      { to: "/calls", label: "Call queue", icon: Phone },
    ],
  },
  {
    label: "Outreach",
    items: [
      { to: "/inbox", label: "Inbox", icon: Inbox },
      { to: "/tasks", label: "Review", icon: ListChecks },
      { to: "/meetings", label: "Meetings", icon: Calendar },
      { to: "/mailbox", label: "Mailbox", icon: Mail },
      { to: "/whatsapp", label: "WhatsApp", icon: MessageCircle },
    ],
  },
];

const pageTitles: Array<{ prefix: string; title: string }> = [
  { prefix: "/campaigns/new", title: "New campaign" },
  { prefix: "/campaigns", title: "Campaigns" },
  { prefix: "/jobs", title: "Jobs" },
  { prefix: "/leads", title: "Leads" },
  { prefix: "/calls", title: "Call queue" },
  { prefix: "/inbox", title: "Inbox" },
  { prefix: "/tasks", title: "Review" },
  { prefix: "/meetings", title: "Meetings" },
  { prefix: "/mailbox", title: "Mailbox" },
  { prefix: "/whatsapp", title: "WhatsApp" },
  { prefix: "/settings", title: "Settings" },
  { prefix: "/", title: "Overview" },
];

function initials(name?: string, email?: string) {
  const source = String(name || email || "?").replace(/@.*/, "");
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || "?") + (parts[1]?.[0] || "")).toUpperCase();
}

function pageTitle(pathname: string) {
  return pageTitles.find((item) => (item.prefix === "/" ? pathname === "/" : pathname.startsWith(item.prefix)))?.title || "Outreach Desk";
}

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const flush = ["/mailbox", "/whatsapp", "/inbox", "/meetings"].some((path) => location.pathname.startsWith(path));
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("pf_sidebar") === "0";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  function toggleSidebar() {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileOpen((current) => !current);
      return;
    }
    setCollapsed((current) => {
      const next = !current;
      localStorage.setItem("pf_sidebar", next ? "0" : "1");
      return next;
    });
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[linear-gradient(180deg,#f7f4ee_0%,#f3eee4_100%)]">
      <header className="z-30 flex h-14 shrink-0 items-center gap-3 border-b border-sand-200 bg-white/90 px-3 backdrop-blur md:px-4">
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg border border-sand-200 text-ink-800 transition hover:bg-sand-50"
          aria-label={mobileOpen || !collapsed ? "Close menu" : "Open menu"}
          onClick={toggleSidebar}
        >
          {mobileOpen ? <X size={18} /> : collapsed ? <Menu size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-medium uppercase tracking-[0.2em] text-brass-500">Project Finder</p>
          <div className="flex items-baseline gap-2">
            <h1 className="truncate font-serif text-lg leading-none text-ink-900">Outreach Desk</h1>
            <span className="hidden truncate text-sm text-ink-700/50 sm:inline">/ {pageTitle(location.pathname)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-none text-ink-900">{user?.name}</p>
            <p className="mt-1 truncate text-[11px] text-ink-700/55">{user?.email}</p>
          </div>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-xs font-semibold text-sand-50">
            {initials(user?.name, user?.email)}
          </span>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-lg border border-sand-200 text-ink-700 transition hover:bg-sand-50"
            title="Sign out"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {mobileOpen ? (
          <button
            type="button"
            aria-label="Close menu overlay"
            className="absolute inset-0 z-20 bg-ink-950/40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        <aside
          className={cn(
            "flex w-[272px] shrink-0 flex-col bg-ink-950 text-sand-50 transition-transform duration-200",
            "absolute inset-y-0 left-0 z-30 md:static md:z-0",
            mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
            collapsed && "md:hidden"
          )}
        >
          <nav className="scrollbar-dark min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-4">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-sand-200/40">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === "/"}
                      className={({ isActive }) =>
                        cn(
                          "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                          isActive
                            ? "bg-ink-800 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]"
                            : "text-sand-200/75 hover:bg-ink-900 hover:text-white"
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive ? (
                            <span className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-brass-400" />
                          ) : null}
                          <link.icon size={17} />
                          {link.label}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="shrink-0 border-t border-white/10 px-3 py-3">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                  isActive ? "bg-ink-800 text-white" : "text-sand-200/75 hover:bg-ink-900 hover:text-white"
                )
              }
            >
              <Settings size={17} />
              Settings
            </NavLink>
          </div>
        </aside>

        <main
          className={cn(
            "min-h-0 min-w-0 flex-1",
            flush ? "overflow-hidden px-4 py-4 md:px-6 md:py-5" : "overflow-y-auto px-4 py-6 md:px-8 md:py-9"
          )}
        >
          <div className={cn("mx-auto w-full", flush ? "flex h-full min-h-0 max-w-none flex-col" : "max-w-[1280px]")}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
