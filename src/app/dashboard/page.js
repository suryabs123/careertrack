
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadDashboard() {
      try {
        // Check logged-in student
        const { data, error: authError } =
          await supabase.auth.getUser();

        if (authError || !data.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setUser(data.user);

        // Load student's real applications
        const { data: applicationData, error: appError } =
          await supabase
            .from("applications")
            .select(`
              id,
              status,
              applied_at,
              jobs (
                title,
                company,
                location
              )
            `)
            .eq("student_id", data.user.id)
            .order("applied_at", { ascending: false });

        if (!active) return;

        if (appError) {
          setError(
            "Unable to load applications: " + appError.message
          );
        } else {
          setApplications(applicationData || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router]);

  // Logout
  async function logout() {
    setLoggingOut(true);

    try {
      const supabase = createClient();

      const { error: logoutError } =
        await supabase.auth.signOut();

      if (logoutError) throw logoutError;

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err.message || "Logout failed.");
      setLoggingOut(false);
    }
  }

  // Loading screen
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="mt-5 font-semibold text-indigo-600">
            Loading CareerTrack Dashboard...
          </p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  // Student name
  const name =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Student";

  // Real application statistics
  const stats = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: "📄",
    },
    {
      title: "Shortlisted",
      value: applications.filter(
        (app) => app.status === "Shortlisted"
      ).length,
      icon: "⭐",
    },
    {
      title: "Interviews",
      value: applications.filter(
        (app) => app.status === "Interview"
      ).length,
      icon: "📅",
    },
    {
      title: "Selected",
      value: applications.filter(
        (app) => app.status === "Selected"
      ).length,
      icon: "🎉",
    },
  ];

  // Latest 5 applications
  const recentApplications = applications.slice(0, 5);

  // Application status styling
  function statusStyle(status) {
    switch (status) {
      case "Selected":
        return "bg-green-100 text-green-700";
      case "Shortlisted":
        return "bg-blue-100 text-blue-700";
      case "Interview":
        return "bg-purple-100 text-purple-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">

          <Link
            href="/"
            className="text-2xl font-extrabold"
          >
            Career
            <span className="text-indigo-600">
              Track.
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-3">

            <Link
              href="/jobs"
              className="rounded-xl px-4 py-2 font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
            >
              Explore Jobs
            </Link>

            <Link
              href="/applications"
              className="rounded-xl bg-indigo-50 px-4 py-2 font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              My Applications
            </Link>

            <button
              onClick={logout}
              disabled={loggingOut}
              className="rounded-xl bg-red-50 px-5 py-2 font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>

          </nav>
        </div>
      </header>

      {/* DASHBOARD CONTENT */}
      <div className="mx-auto max-w-7xl px-6 py-12">

        {/* WELCOME */}
        <section>
          <h1 className="text-3xl font-extrabold">
            Welcome, {name}! 👋
          </h1>

          <p className="mt-3 text-slate-500">
            Here is an overview of your career journey.
          </p>
        </section>

        {/* DATABASE ERROR */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition hover:shadow-md"
            >
              <div className="text-3xl">
                {stat.icon}
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-2 text-4xl font-extrabold">
                {error ? "—" : stat.value}
              </h2>
            </div>
          ))}
        </section>

        {/* EXPLORE JOBS CARD */}
        <section className="mt-10 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white shadow-sm">

          <h2 className="text-2xl font-bold">
            Start Exploring Opportunities!
          </h2>

          <p className="mt-3 text-indigo-100">
            Discover internships, apply for jobs,
            and track your career progress.
          </p>

          
<div className="flex flex-wrap items-center gap-5">
  <Link
    href="/jobs"
    className="rounded-xl bg-white px-8 py-4 font-bold text-indigo-700 hover:bg-indigo-50"
  >
    Explore Jobs →
  </Link>

  <Link
    href="/recommendations"
    className="rounded-xl bg-indigo-50 px-8 py-4 font-bold text-indigo-700 hover:bg-white"
  >
    ✨ AI Recommendations
  </Link>
  <Link
  href="/resume-analysis"
  className="rounded-xl bg-white px-8 py-4 font-bold text-indigo-700 hover:bg-indigo-50"
>
  📄 Resume Analysis
</Link>
</div>



        </section>

        {/* RECENT APPLICATIONS */}
        <section className="mt-10 rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <h2 className="text-xl font-bold">
              Recent Applications
            </h2>

            <Link
              href="/applications"
              className="font-semibold text-indigo-600 hover:underline"
            >
              View All →
            </Link>

          </div>

          {!error && recentApplications.length === 0 ? (
            <div className="py-10 text-center">

              <div className="text-5xl">
                📭
              </div>

              <h3 className="mt-4 text-lg font-semibold">
                No applications yet
              </h3>

              <p className="mt-2 text-slate-500">
                Start applying for internships and
                jobs to track your progress here.
              </p>

              <Link
                href="/jobs"
                className="mt-6 inline-block rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
              >
                Browse Opportunities
              </Link>

            </div>
          ) : (
            <div className="mt-6 space-y-4">

              {recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-5"
                >

                  <div>
                    <h3 className="font-bold">
                      {app.jobs?.title ||
                        "Job unavailable"}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {app.jobs?.company || "Unknown company"}
                      {" · "}
                      {app.jobs?.location || "N/A"}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Applied on{" "}
                      {new Date(
                        app.applied_at
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${statusStyle(app.status)}`}
                  >
                    {app.status}
                  </span>

                </div>
              ))}

            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-12 text-center text-sm text-slate-400">
          © 2026 CareerTrack. All rights reserved.
        </footer>

      </div>
    </main>
  );
}
