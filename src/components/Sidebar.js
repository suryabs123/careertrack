"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Bookmark,
  Sparkles,
  ChartNoAxesCombined,
  GraduationCap,
  UserRound,
  LogOut,
  Menu,
  X,
  ClipboardList,
  BrainCircuit,
  Bell,
  Settings,
  ChevronRight,
} from "lucide-react";

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const name =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Student";

  const email = user?.email || "";

  const mainMenu = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      available: true,
    },
    {
      name: "Explore Jobs",
      href: "/jobs",
      icon: BriefcaseBusiness,
      available: true,
    },
    {
      name: "Saved Jobs",
      href: "/saved-jobs",
      icon: Bookmark,
      available: true,
    },
    {
      name: "My Applications",
      href: "/applications",
      icon: ClipboardList,
      available: true,
    },
  ];

  const careerMenu = [
    {
      name: "Recommendations",
      href: "/recommendations",
      icon: Sparkles,
      available: true,
    },
    {
      name: "Resume Analysis",
      href: "/resume-analysis",
      icon: FileText,
      available: true,
    },
    {
      name: "Skill Gap Analysis",
      href: "/skill-gap",
      icon: ChartNoAxesCombined,
      available: true,
    },
    {
      name: "Career Roadmap",
      href: "/career-plan",
      icon: GraduationCap,
      available: true,
    },
    {
      name: "Interview Practice",
      href: "/interview-prep",
      icon: BrainCircuit,
      available: true,
    },
  ];

  const accountMenu = [
    {
      name: "My Profile",
      href: "/profile",
      icon: UserRound,
      available: true,
    },
    {
      name: "Notifications",
      href: "/notifications",
      icon: Bell,
      available: true,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
      available: true,
    },
  ];

  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err.message || "Unable to logout.");
      setLoggingOut(false);
    }
  }

  function renderMenu(items) {
    return items.map((item) => {
      const Icon = item.icon;
      const active = pathname === item.href;

      if (!item.available) {
        return (
          <div
            key={item.name}
            className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-3 text-slate-400"
          >
            <div className="flex items-center gap-3">
              <Icon size={19} />

              <span className="text-sm font-medium">
                {item.name}
              </span>
            </div>

            <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
              Soon
            </span>
          </div>
        );
      }

      return (
        <Link
          key={item.name}
          href={item.href}
          onClick={() => setSidebarOpen(false)}
          aria-current={active ? "page" : undefined}
          className={`flex items-center justify-between rounded-xl px-4 py-3.5 transition-all duration-200 ${
            active
              ? "bg-linear-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-200"
              : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon size={20} />

            <span className="text-sm font-semibold">
              {item.name}
            </span>
          </div>

          {active && <ChevronRight size={16} />}
        </Link>
      );
    });
  }

  return (
    <>
      {/* MOBILE HEADER */}

      <header className="fixed top-0 right-0 left-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 lg:hidden">
        <Link
          href="/dashboard"
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            C
          </div>

          <h1 className="text-xl font-extrabold text-slate-900">
            Career
            <span className="text-indigo-600">
              Track.
            </span>
          </h1>
        </Link>

        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          aria-expanded={sidebarOpen}
          className="rounded-xl bg-slate-100 p-2 text-slate-700"
        >
          <Menu size={24} />
        </button>
      </header>

      {/* MOBILE BACKGROUND */}

      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed top-0 left-0 z-50 flex h-screen w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* LOGO */}

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-600 to-purple-600 text-2xl font-black text-white shadow-lg shadow-indigo-200">
              C
            </div>

            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Career
                <span className="text-indigo-600">
                  Track.
                </span>
              </h2>

              <p className="mt-1 text-xs font-medium text-slate-400">
                Student Workspace
              </p>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Student navigation"
          className="flex-1 overflow-y-auto px-4 py-6"
        >
          <div>
            <p className="mb-3 px-4 text-[11px] font-bold tracking-widest text-slate-400 uppercase">
              Main Menu
            </p>

            <div className="space-y-1">
              {renderMenu(mainMenu)}
            </div>
          </div>

          <div className="my-6 border-t border-slate-100" />

          <div>
            <p className="mb-3 px-4 text-[11px] font-bold tracking-widest text-slate-400 uppercase">
              Career Development
            </p>

            <div className="space-y-1">
              {renderMenu(careerMenu)}
            </div>
          </div>

          <div className="my-6 border-t border-slate-100" />

          <div>
            <p className="mb-3 px-4 text-[11px] font-bold tracking-widest text-slate-400 uppercase">
              Account
            </p>

            <div className="space-y-1">
              {renderMenu(accountMenu)}
            </div>
          </div>
        </nav>

        {/* STUDENT PROFILE */}

        <div className="border-t border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white">
              {name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-900">
                {name}
              </p>

              <p className="mt-1 truncate text-xs text-slate-500">
                {email}
              </p>
            </div>
          </div>

          {/* LOGOUT BUTTON */}

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 flex w-full items-center justify-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            <LogOut size={18} />

            {loggingOut ? "Logging out..." : "Logout"}
          </button>

          {error && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-600"
            >
              {error}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}