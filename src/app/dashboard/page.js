"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  BriefcaseBusiness,
  ClipboardList,
  Star,
  CalendarDays,
  Trophy,
  GraduationCap,
  ArrowRight,
  FileText,
  Sparkles,
  MapPin,
  Building2,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const supabase = createClient();

        // Check student authentication

        const { data, error: authError } =
          await supabase.auth.getUser();

        if (authError || !data.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setUser(data.user);

        // Fetch applications and opportunities

        const [applicationResult, jobResult] =
          await Promise.all([

            supabase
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
              .order("applied_at", {
                ascending: false,
              }),

            supabase
              .from("jobs")
              .select("*")
              .order("created_at", {
                ascending: false,
              }),

          ]);

        if (!active) return;

        if (applicationResult.error) {
          throw applicationResult.error;
        }

        if (jobResult.error) {
          throw jobResult.error;
        }

        setApplications(applicationResult.data || []);
        setJobs(jobResult.data || []);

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

  // Loading screen

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <h2 className="mt-5 text-xl font-bold text-indigo-600">
            CareerTrack
          </h2>

          <p className="mt-2 text-slate-500">
            Preparing your dashboard...
          </p>

        </div>

      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">

        <p className="text-slate-600">
          {error || "Redirecting to login..."}
        </p>

        <Link
          href="/login"
          className="font-bold text-indigo-600"
        >
          Go to Login
        </Link>

      </main>
    );
  }

  // Student name

  const name =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Student";

  // Calculate statistics

  const totalApplications = applications.length;

  const shortlisted = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;

  const interviews = applications.filter(
    (app) => app.status === "Interview"
  ).length;

  const selected = applications.filter(
    (app) => app.status === "Selected"
  ).length;

  const rejected = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const applied = applications.filter(
    (app) => app.status === "Applied"
  ).length;

  const internships = jobs.filter(
    (job) => job.job_type === "Internship"
  ).length;

  const fullTimeJobs = jobs.filter(
    (job) => job.job_type === "Full Time"
  ).length;

  // Dashboard cards

  const stats = [
    {
      title: "Available Jobs",
      value: fullTimeJobs,
      icon: BriefcaseBusiness,
      bg: "bg-blue-100",
      color: "text-blue-600",
    },
    {
      title: "Internships",
      value: internships,
      icon: GraduationCap,
      bg: "bg-purple-100",
      color: "text-purple-600",
    },
    {
      title: "Total Applications",
      value: totalApplications,
      icon: ClipboardList,
      bg: "bg-indigo-100",
      color: "text-indigo-600",
    },
    {
      title: "Shortlisted",
      value: shortlisted,
      icon: Star,
      bg: "bg-amber-100",
      color: "text-amber-600",
    },
    {
      title: "Interviews",
      value: interviews,
      icon: CalendarDays,
      bg: "bg-pink-100",
      color: "text-pink-600",
    },
    {
      title: "Selected",
      value: selected,
      icon: Trophy,
      bg: "bg-emerald-100",
      color: "text-emerald-600",
    },
  ];

  // Application analytics

  const analytics = [
    {
      label: "Applied",
      count: applied,
      color: "bg-indigo-500",
    },
    {
      label: "Shortlisted",
      count: shortlisted,
      color: "bg-blue-500",
    },
    {
      label: "Interview",
      count: interviews,
      color: "bg-purple-500",
    },
    {
      label: "Selected",
      count: selected,
      color: "bg-emerald-500",
    },
    {
      label: "Rejected",
      count: rejected,
      color: "bg-red-400",
    },
  ];

  // Application status colours

  function statusStyle(status) {
    switch (status) {
      case "Selected":
        return "bg-emerald-100 text-emerald-700";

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
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      {/* SIDEBAR */}

      <Sidebar user={user} />

      {/* MAIN CONTENT */}

      <main className="min-h-screen pt-20 lg:ml-72 lg:pt-0">

        {/* TOP HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 lg:px-8">

          <div>

            <h1 className="text-2xl font-extrabold tracking-tight">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Overview of your career activities
            </p>

          </div>

          <div className="flex items-center gap-4">

            <button
              onClick={() => window.location.reload()}
              aria-label="Refresh dashboard"
              title="Refresh dashboard"
              className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600"
            >
              <RefreshCw size={19} />
            </button>

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-indigo-600 to-purple-600 font-bold text-white">

                {name.charAt(0).toUpperCase()}

              </div>

              <div className="hidden sm:block">

                <p className="max-w-40 truncate text-sm font-bold">
                  {name}
                </p>

                <p className="text-xs text-slate-500">
                  Student
                </p>

              </div>

            </div>

          </div>

        </header>

        {/* DASHBOARD BODY */}

        <div className="mx-auto max-w-[1600px] p-5 md:p-8">

          {/* WELCOME BANNER */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 via-indigo-600 to-purple-600 p-7 text-white shadow-lg shadow-indigo-100 md:p-10">

            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="absolute -right-5 -bottom-32 h-72 w-72 rounded-full bg-white/10" />

            <div className="relative z-10 flex items-center justify-between gap-6">

              <div>

                <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                  Student Workspace
                </p>

                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">

                  Welcome back, {name.split(" ")[0]}! 👋

                </h2>

                <p className="mt-4 max-w-xl leading-7 text-indigo-100">

                  Discover new opportunities, improve your
                  skills and take the next step towards
                  your career goals.

                </p>

                <div className="mt-7 flex flex-wrap gap-4">

                  <Link
                    href="/jobs"
                    className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 transition hover:-translate-y-1 hover:bg-indigo-50"
                  >
                    Explore Jobs

                    <ArrowRight size={17} />
                  </Link>

                  <Link
                    href="/resume-analysis"
                    className="flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                  >
                    <FileText size={17} />

                    Analyze Resume
                  </Link>

                </div>

              </div>

              <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-8 backdrop-blur-md xl:block">

                <TrendingUp
                  size={100}
                  strokeWidth={1.3}
                  className="text-white"
                />

              </div>

            </div>

          </section>

          {/* DATABASE ERROR */}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700"
            >
              {error}
            </div>
          )}

          {/* STATISTICS */}

          <section className="mt-8">

            <div className="mb-5">

              <h2 className="text-xl font-extrabold">
                Career Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your opportunities and recruitment statistics
              </p>

            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

              {stats.map((stat) => {

                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >

                    <div className="flex items-center justify-between">

                      <div>

                        <p className="text-sm font-semibold text-slate-500">
                          {stat.title}
                        </p>

                        <h3 className="mt-3 text-4xl font-extrabold tracking-tight">

                          {error ? "—" : stat.value}

                        </h3>

                      </div>

                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl ${stat.bg}`}
                      >

                        <Icon
                          size={27}
                          className={stat.color}
                        />

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>

          </section>

          {/* APPLICATION ANALYTICS */}

          <section className="mt-8 grid gap-6 xl:grid-cols-2">

            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-7">

              <div className="flex items-center justify-between gap-3">

                <h2 className="text-xl font-extrabold">
                  Application Analytics
                </h2>

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <TrendingUp size={22} />
                </div>

              </div>

              <p className="mt-2 text-sm text-slate-500">
                Distribution of current application statuses
              </p>

              {error ? (

                <p className="mt-8 text-slate-500">
                  Analytics unavailable.
                </p>

              ) : (

                <div className="mt-7 space-y-6">

                  {analytics.map((item) => {

                    const percentage =
                      totalApplications > 0
                        ? Math.round(
                            (item.count / totalApplications) * 100
                          )
                        : 0;

                    return (
                      <div key={item.label}>

                        <div className="mb-2 flex items-center justify-between">

                          <span className="text-sm font-semibold text-slate-600">
                            {item.label}
                          </span>

                          <span className="text-sm font-bold text-slate-800">

                            {item.count} ({percentage}%)

                          </span>

                        </div>

                        <div
                          role="progressbar"
                          aria-label={item.label}
                          aria-valuenow={percentage}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="h-3 overflow-hidden rounded-full bg-slate-100"
                        >

                          <div
                            className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                            style={{
                              width: `${percentage}%`,
                            }}
                          />

                        </div>

                      </div>
                    );
                  })}

                </div>

              )}

            </div>

            {/* QUICK ACTIONS */}

            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-7">

              <h2 className="text-xl font-extrabold">
                Quick Actions
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Access your frequently used features
              </p>

              <div className="mt-6 space-y-4">

                <Link
                  href="/jobs"
                  className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-4 transition hover:shadow-md"
                >

                  <div className="rounded-xl bg-blue-600 p-3 text-white">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div className="flex-1">

                    <h3 className="font-bold">
                      Explore Opportunities
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Find jobs and internships
                    </p>

                  </div>

                  <ArrowRight
                    size={20}
                    className="text-blue-600"
                  />

                </Link>

                <Link
                  href="/recommendations"
                  className="flex items-center gap-4 rounded-2xl border border-purple-100 bg-purple-50 p-4 transition hover:shadow-md"
                >

                  <div className="rounded-xl bg-purple-600 p-3 text-white">
                    <Sparkles size={23} />
                  </div>

                  <div className="flex-1">

                    <h3 className="font-bold">
                      Smart Recommendations
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Find roles matching your skills
                    </p>

                  </div>

                  <ArrowRight
                    size={20}
                    className="text-purple-600"
                  />

                </Link>

                <Link
                  href="/resume-analysis"
                  className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 transition hover:shadow-md"
                >

                  <div className="rounded-xl bg-emerald-600 p-3 text-white">
                    <FileText size={23} />
                  </div>

                  <div className="flex-1">

                    <h3 className="font-bold">
                      Resume Analysis
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Discover your technical skills
                    </p>

                  </div>

                  <ArrowRight
                    size={20}
                    className="text-emerald-600"
                  />

                </Link>

                <Link
                  href="/applications"
                  className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-orange-50 p-4 transition hover:shadow-md"
                >

                  <div className="rounded-xl bg-orange-500 p-3 text-white">
                    <ClipboardList size={23} />
                  </div>

                  <div className="flex-1">

                    <h3 className="font-bold">
                      Track Applications
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Check your recruitment status
                    </p>

                  </div>

                  <ArrowRight
                    size={20}
                    className="text-orange-600"
                  />

                </Link>

              </div>

            </div>

          </section>

          {/* RECENT APPLICATIONS */}

          <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>

                <h2 className="text-xl font-extrabold">
                  Recent Applications
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Your five most recent applications
                </p>

              </div>

              <Link
                href="/applications"
                className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:underline"
              >
                View All

                <ArrowRight size={16} />
              </Link>

            </div>

            {error ? (

              <p className="mt-6 text-slate-500">
                Applications unavailable.
              </p>

            ) : applications.length === 0 ? (

              <div className="py-12 text-center">

                <ClipboardList
                  size={48}
                  className="mx-auto text-indigo-300"
                />

                <h3 className="mt-5 font-bold">
                  No applications yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Start applying for opportunities.
                </p>

              </div>

            ) : (

              <div className="mt-6 divide-y divide-slate-100">

                {applications.slice(0, 5).map((app) => (

                  <div
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >

                    <div className="flex items-center gap-4">

                      <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600">

                        <Building2 size={23} />

                      </div>

                      <div>

                        <h3 className="font-bold">

                          {app.jobs?.title ||
                            "Job unavailable"}

                        </h3>

                        <p className="mt-1 text-sm text-slate-500">

                          {app.jobs?.company || "Unknown company"}

                        </p>

                        <p className="mt-1 text-xs text-slate-400">

                          Applied on{" "}

                          {app.applied_at
                            ? new Date(
                                app.applied_at
                              ).toLocaleDateString("en-IN")
                            : "N/A"}

                        </p>

                      </div>

                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-bold ${statusStyle(app.status)}`}
                    >

                      {app.status || "Applied"}

                    </span>

                  </div>

                ))}

              </div>

            )}

          </section>

          {/* LATEST OPPORTUNITIES */}

          <section className="mt-8">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

              <div>

                <h2 className="text-xl font-extrabold">
                  Latest Opportunities
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Recently published jobs and internships
                </p>

              </div>

              <Link
                href="/jobs"
                className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:underline"
              >
                Explore All

                <ArrowRight size={17} />
              </Link>

            </div>

            {error ? (

              <p className="text-slate-500">
                Opportunities unavailable.
              </p>

            ) : jobs.length === 0 ? (

              <div className="rounded-2xl bg-white p-8 text-center text-slate-500">
                No opportunities published yet.
              </div>

            ) : (

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                {jobs.slice(0, 3).map((job) => (

                  <article
                    key={job.id}
                    className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >

                    <div className="flex items-center justify-between">

                      <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600">

                        <Building2 size={26} />

                      </div>

                      <span className="rounded-full bg-purple-50 px-3 py-2 text-xs font-bold text-purple-700">

                        {job.job_type}

                      </span>

                    </div>

                    <h3 className="mt-5 text-lg font-extrabold">

                      {job.title}

                    </h3>

                    <p className="mt-2 text-sm font-semibold text-indigo-600">

                      {job.company}

                    </p>

                    <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">

                      <MapPin size={16} />

                      {job.location}

                    </div>

                    <p className="mt-3 text-sm font-bold text-slate-700">

                      {job.salary || "Salary not disclosed"}

                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">

                      {(Array.isArray(job.skills)
                        ? job.skills
                        : []
                      )
                        .slice(0, 4)
                        .map((skill, index) => (

                          <span
                            key={`${skill}-${index}`}
                            className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600"
                          >

                            {skill}

                          </span>

                        ))}

                    </div>

                    <Link
                      href="/jobs"
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
                    >
                      Browse Opportunities

                      <ArrowRight size={16} />
                    </Link>

                  </article>

                ))}

              </div>

            )}

          </section>

          {/* FOOTER */}

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">

            © 2026 CareerTrack. All rights reserved.

          </footer>

        </div>

      </main>

    </div>
  );
}