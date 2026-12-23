"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  ClipboardList,
  BriefcaseBusiness,
  Building2,
  MapPin,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  Trophy,
  Search,
  Download,
  RefreshCw,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Wallet,
  RotateCcw,
  BarChart3,
} from "lucide-react";

const statusOptions = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

const recruitmentStages = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
];

export default function ApplicationsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [applications, setApplications] =
    useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("All");

  const [sort, setSort] = useState("Latest");

  const [expanded, setExpanded] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // FETCH APPLICATIONS FROM SUPABASE

  useEffect(() => {
    let active = true;

    async function loadApplications() {
      try {
        const supabase = createClient();

        const { data, error: authError } =
          await supabase.auth.getUser();

        if (authError || !data.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setUser(data.user);

        const {
          data: applicationData,
          error: applicationError,
        } = await supabase
          .from("applications")
          .select(`
            id,
            job_id,
            status,
            applied_at,
            jobs (
              title,
              company,
              location,
              job_type,
              salary,
              description,
              skills
            )
          `)
          .eq("student_id", data.user.id)
          .order("applied_at", {
            ascending: false,
          });

        if (applicationError) {
          throw applicationError;
        }

        if (!active) return;

        setApplications(applicationData || []);

      } catch (err) {
        if (active) {
          setError(
            err.message ||
              "Unable to load applications."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadApplications();

    return () => {
      active = false;
    };
  }, [router, refreshKey]);

  // REFRESH APPLICATIONS

  function refreshApplications() {
    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  }

  // RESET FILTERS

  function resetFilters() {
    setSearch("");
    setFilter("All");
    setSort("Latest");
    setExpanded(null);
  }

  // STATUS COLOURS

  function getStatusStyle(status) {
    switch (status) {
      case "Applied":
        return "bg-blue-100 text-blue-700";

      case "Shortlisted":
        return "bg-amber-100 text-amber-700";

      case "Interview":
        return "bg-purple-100 text-purple-700";

      case "Selected":
        return "bg-emerald-100 text-emerald-700";

      case "Rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  // FORMAT DATE

  function formatDate(date) {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  // FILTER APPLICATIONS

  const filteredApplications = applications.filter(
    (app) => {

      const text = [
        app.jobs?.title,
        app.jobs?.company,
        app.jobs?.location,
        app.jobs?.job_type,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(
        search.trim().toLowerCase()
      );

      const matchesFilter =
        filter === "All" ||
        app.status === filter;

      return matchesSearch && matchesFilter;
    }
  );

  // SORT APPLICATIONS

  if (sort === "Oldest") {
    filteredApplications.reverse();
  }

  if (sort === "Company") {
    filteredApplications.sort((a, b) =>
      String(a.jobs?.company || "").localeCompare(
        String(b.jobs?.company || "")
      )
    );
  }

  if (sort === "Title") {
    filteredApplications.sort((a, b) =>
      String(a.jobs?.title || "").localeCompare(
        String(b.jobs?.title || "")
      )
    );
  }

  // CALCULATE STATISTICS

  const total = applications.length;

  function countStatus(status) {
    return applications.filter(
      (app) => app.status === status
    ).length;
  }

  const applied = countStatus("Applied");

  const shortlisted = countStatus("Shortlisted");

  const interviews = countStatus("Interview");

  const selected = countStatus("Selected");

  const rejected = countStatus("Rejected");

  const stats = [
    {
      title: "Total Applications",
      value: total,
      icon: ClipboardList,
      bg: "bg-indigo-100",
      color: "text-indigo-600",
      status: "All",
    },
    {
      title: "Applied",
      value: applied,
      icon: Clock,
      bg: "bg-blue-100",
      color: "text-blue-600",
      status: "Applied",
    },
    {
      title: "Shortlisted",
      value: shortlisted,
      icon: Star,
      bg: "bg-amber-100",
      color: "text-amber-600",
      status: "Shortlisted",
    },
    {
      title: "Interviews",
      value: interviews,
      icon: CalendarDays,
      bg: "bg-purple-100",
      color: "text-purple-600",
      status: "Interview",
    },
    {
      title: "Selected",
      value: selected,
      icon: Trophy,
      bg: "bg-emerald-100",
      color: "text-emerald-600",
      status: "Selected",
    },
    {
      title: "Rejected",
      value: rejected,
      icon: XCircle,
      bg: "bg-red-100",
      color: "text-red-600",
      status: "Rejected",
    },
  ];

  const analytics = [
    {
      label: "Applied",
      count: applied,
      color: "bg-blue-500",
    },
    {
      label: "Shortlisted",
      count: shortlisted,
      color: "bg-amber-500",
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
      color: "bg-red-500",
    },
  ];

  // DOWNLOAD APPLICATIONS AS CSV

  function downloadCSV() {
    if (filteredApplications.length === 0) {
      return;
    }

    const headers = [
      "Application ID",
      "Job Title",
      "Company",
      "Location",
      "Job Type",
      "Salary",
      "Status",
      "Applied Date",
    ];

    const rows = filteredApplications.map((app) => [
      app.id,
      app.jobs?.title || "",
      app.jobs?.company || "",
      app.jobs?.location || "",
      app.jobs?.job_type || "",
      app.jobs?.salary || "",
      app.status || "",
      formatDate(app.applied_at),
    ]);

    function escapeCSV(value) {
      let text = String(value ?? "");

      if (/^\s*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map(escapeCSV).join(",")
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      "CareerTrack_Application_History.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  // LOADING SCREEN

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 font-semibold text-indigo-600">
            Loading application history...
          </p>

        </div>

      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <p className="text-slate-600">
            {error || "Redirecting to login..."}
          </p>

          <Link
            href="/login"
            className="mt-5 inline-block font-bold text-indigo-600"
          >
            Go to Login
          </Link>

        </div>

      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="min-h-screen pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-6 md:px-8">

          <div>

            <h1 className="text-2xl font-extrabold">
              My Applications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor and manage your recruitment journey.
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={refreshApplications}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
            >

              <RefreshCw size={18} />

              Refresh

            </button>

            <button
              onClick={downloadCSV}
              disabled={
                filteredApplications.length === 0 ||
                Boolean(error)
              }
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40"
            >

              <Download size={18} />

              Export CSV

            </button>

          </div>

        </header>

        <div className="mx-auto max-w-[1600px] p-5 md:p-8">

          {/* BANNER */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white md:p-10">

            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between gap-6">

              <div>

                <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                  Application Management
                </p>

                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                  Track Your Applications
                </h2>

                <p className="mt-4 max-w-xl leading-7 text-indigo-100">

                  Monitor your job and internship applications,
                  check recruitment updates and review your
                  application history.

                </p>

                <Link
                  href="/jobs"
                  className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3 font-bold text-indigo-700 transition hover:bg-indigo-50"
                >

                  Explore More Jobs

                  <ArrowRight size={18} />

                </Link>

              </div>

              <ClipboardList
                size={110}
                strokeWidth={1.3}
                className="hidden shrink-0 md:block"
              />

            </div>

          </section>

          {/* ERROR MESSAGE */}

          {error && (

            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700"
            >

              {error}

              <button
                onClick={refreshApplications}
                className="ml-4 font-bold underline"
              >
                Try Again
              </button>

            </div>

          )}

          {/* STATISTICS CARDS */}

          <section className="mt-8">

            <h2 className="text-xl font-extrabold">
              Application Overview
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Select a card to filter your applications.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

              {stats.map((stat) => {

                const Icon = stat.icon;

                return (

                  <button
                    key={stat.title}
                    onClick={() =>
                      setFilter(stat.status)
                    }
                    aria-pressed={
                      filter === stat.status
                    }
                    className={`rounded-2xl border-2 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                      filter === stat.status
                        ? "border-indigo-500"
                        : "border-transparent"
                    }`}
                  >

                    <div className="flex items-center justify-between gap-4">

                      <div>

                        <p className="text-sm font-semibold text-slate-500">
                          {stat.title}
                        </p>

                        <h3 className="mt-3 text-4xl font-extrabold">

                          {error ? "—" : stat.value}

                        </h3>

                      </div>

                      <div
                        className={`rounded-2xl p-4 ${stat.bg}`}
                      >

                        <Icon
                          size={28}
                          className={stat.color}
                        />

                      </div>

                    </div>

                  </button>

                );
              })}

            </div>

          </section>

          {/* APPLICATION ANALYTICS */}

          {!error && (

            <section className="mt-8 grid gap-6 xl:grid-cols-2">

              {/* BAR CHART */}

              <div className="rounded-3xl bg-white p-7 shadow-sm">

                <h2 className="flex items-center gap-3 text-xl font-extrabold">

                  <BarChart3
                    size={24}
                    className="text-indigo-600"
                  />

                  Application Analytics

                </h2>

                <p className="mt-2 text-sm text-slate-500">

                  Current status distribution

                </p>

                <div className="mt-7 space-y-6">

                  {analytics.map((item) => {

                    const percentage =
                      total > 0
                        ? Math.round(
                            (item.count / total) * 100
                          )
                        : 0;

                    return (

                      <button
                        key={item.label}
                        onClick={() =>
                          setFilter(item.label)
                        }
                        className="block w-full text-left"
                      >

                        <div className="mb-2 flex justify-between text-sm font-semibold">

                          <span className="text-slate-600">
                            {item.label}
                          </span>

                          <span>

                            {item.count} ({percentage}%)

                          </span>

                        </div>

                        <div
                          role="progressbar"
                          aria-label={item.label}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={percentage}
                          className="h-3 overflow-hidden rounded-full bg-slate-100"
                        >

                          <div
                            className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                            style={{
                              width: `${percentage}%`,
                            }}
                          />

                        </div>

                      </button>

                    );
                  })}

                </div>

              </div>

              {/* APPLICATION SUMMARY */}

              <div className="rounded-3xl bg-white p-7 shadow-sm">

                <h2 className="flex items-center gap-3 text-xl font-extrabold">

                  <TrendingUp
                    size={24}
                    className="text-indigo-600"
                  />

                  Recruitment Summary

                </h2>

                <div className="mt-7 space-y-5">

                  <div className="flex items-center gap-4 rounded-2xl bg-indigo-50 p-5">

                    <div className="rounded-xl bg-indigo-600 p-3 text-white">

                      <BriefcaseBusiness size={25} />

                    </div>

                    <div>

                      <p className="text-sm text-slate-500">
                        Active Applications
                      </p>

                      <h3 className="mt-1 text-3xl font-extrabold text-indigo-700">

                        {applied + shortlisted + interviews}

                      </h3>

                    </div>

                  </div>

                  <div className="flex items-center gap-4 rounded-2xl bg-purple-50 p-5">

                    <div className="rounded-xl bg-purple-600 p-3 text-white">

                      <CalendarDays size={25} />

                    </div>

                    <div>

                      <p className="text-sm text-slate-500">
                        Currently at Interview Stage
                      </p>

                      <h3 className="mt-1 text-3xl font-extrabold text-purple-700">

                        {interviews}

                      </h3>

                    </div>

                  </div>

                  <div className="flex items-center gap-4 rounded-2xl bg-emerald-50 p-5">

                    <div className="rounded-xl bg-emerald-600 p-3 text-white">

                      <Trophy size={25} />

                    </div>

                    <div>

                      <p className="text-sm text-slate-500">
                        Selection Rate
                      </p>

                      <h3 className="mt-1 text-3xl font-extrabold text-emerald-700">

                        {total > 0
                          ? `${(
                              (selected / total) *
                              100
                            ).toFixed(1)}%`
                          : "—"}

                      </h3>

                    </div>

                  </div>

                </div>

                <p className="mt-5 text-xs leading-5 text-slate-400">

                  Selection rate is calculated from
                  selected applications divided by all
                  submitted applications, including
                  pending applications.

                </p>

              </div>

            </section>

          )}

          {/* SEARCH AND FILTER */}

          <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">

            <h2 className="text-xl font-extrabold">
              Application History
            </h2>

            <div className="mt-6 flex flex-col gap-4 xl:flex-row">

              <div className="relative min-w-0 flex-1">

                <Search
                  size={20}
                  className="absolute top-4 left-4 text-slate-400"
                />

                <input
                  type="text"
                  aria-label="Search applications"
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search role, company or location..."
                  className="w-full rounded-xl border border-slate-200 py-4 pr-4 pl-12 text-sm outline-none focus:border-indigo-500"
                />

              </div>

              <select
                value={filter}
                aria-label="Application status"
                onChange={(e) =>
                  setFilter(e.target.value)
                }
                className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm outline-none focus:border-indigo-500"
              >

                <option value="All">
                  All Statuses
                </option>

                {statusOptions.map((status) => (

                  <option key={status} value={status}>

                    {status}

                  </option>

                ))}

              </select>

              <select
                value={sort}
                aria-label="Sort applications"
                onChange={(e) =>
                  setSort(e.target.value)
                }
                className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm outline-none focus:border-indigo-500"
              >

                <option value="Latest">
                  Latest First
                </option>

                <option value="Oldest">
                  Oldest First
                </option>

                <option value="Company">
                  Company A–Z
                </option>

                <option value="Title">
                  Job Title A–Z
                </option>

              </select>

              <button
                onClick={resetFilters}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-50 px-5 py-4 text-sm font-bold text-indigo-600 hover:bg-indigo-100"
              >

                <RotateCcw size={17} />

                Reset

              </button>

            </div>

            {!error && (

              <p className="mt-5 text-sm text-slate-500">

                Showing {filteredApplications.length} of{" "}
                {total} applications

              </p>

            )}

          </section>

          {/* APPLICATION CARDS */}

          {!error && (

            <section className="mt-6 space-y-6">

              {filteredApplications.map((app) => {

                const isExpanded =
                  expanded === app.id;

                return (

                  <article
                    key={app.id}
                    className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-lg md:p-8"
                  >

                    {/* JOB HEADER */}

                    <div className="flex flex-wrap items-center justify-between gap-5">

                      <div className="flex items-center gap-4">

                        <div className="shrink-0 rounded-2xl bg-indigo-100 p-4 text-indigo-600">

                          <Building2 size={30} />

                        </div>

                        <div>

                          <h2 className="text-xl font-extrabold">

                            {app.jobs?.title ||
                              "Opportunity unavailable"}

                          </h2>

                          <p className="mt-2 font-semibold text-indigo-600">

                            {app.jobs?.company ||
                              "Unknown company"}

                          </p>

                        </div>

                      </div>

                      <span
                        className={`rounded-full px-5 py-2.5 text-sm font-bold ${getStatusStyle(
                          app.status
                        )}`}
                      >

                        {app.status || "Unknown"}

                      </span>

                    </div>

                    {/* JOB INFORMATION */}

                    <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-500">

                      <span className="flex items-center gap-2">

                        <MapPin size={18} />

                        {app.jobs?.location || "N/A"}

                      </span>

                      <span className="flex items-center gap-2">

                        <BriefcaseBusiness size={18} />

                        {app.jobs?.job_type || "N/A"}

                      </span>

                      <span className="flex items-center gap-2">

                        <Wallet size={18} />

                        {app.jobs?.salary ||
                          "Salary not disclosed"}

                      </span>

                      <span className="flex items-center gap-2">

                        <CalendarDays size={18} />

                        Applied on{" "}
                        {formatDate(app.applied_at)}

                      </span>

                    </div>

                    {/* APPLICATION TRACKER */}

                    <div className="mt-7 rounded-2xl bg-slate-50 p-5">

                      <h3 className="mb-6 text-sm font-bold text-slate-700">
                        Recruitment Stage
                      </h3>

                      {app.status === "Rejected" ? (

                        <div className="flex items-center gap-3 rounded-xl bg-red-100 p-4 text-red-700">

                          <XCircle
                            size={23}
                            className="shrink-0"
                          />

                          <div>

                            <p className="font-bold">
                              Application Not Selected
                            </p>

                            <p className="mt-1 text-sm">
                              Continue exploring other
                              suitable opportunities.
                            </p>

                          </div>

                        </div>

                      ) : (

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                          {recruitmentStages.map(
                            (stage, index) => {

                              const isCurrent =
                                app.status === stage;

                              return (

                                <div
                                  key={stage}
                                  className="flex flex-col items-center text-center"
                                >

                                  <div
                                    className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-bold ${
                                      isCurrent
                                        ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                                        : "border-slate-200 bg-white text-slate-400"
                                    }`}
                                  >

                                    {isCurrent ? (

                                      <CheckCircle2
                                        size={24}
                                      />

                                    ) : (

                                      index + 1

                                    )}

                                  </div>

                                  <p
                                    className={`mt-3 text-xs font-bold sm:text-sm ${
                                      isCurrent
                                        ? "text-indigo-600"
                                        : "text-slate-400"
                                    }`}
                                  >

                                    {stage}

                                  </p>

                                  {isCurrent && (

                                    <span className="mt-2 rounded-full bg-indigo-100 px-3 py-1 text-[10px] font-bold text-indigo-700">

                                      CURRENT STATUS

                                    </span>

                                  )}

                                </div>

                              );
                            }
                          )}

                        </div>

                      )}

                    </div>

                    {/* EXPAND DETAILS */}

                    {isExpanded && (

                      <div className="mt-6 rounded-2xl border border-slate-100 p-6">

                        <h3 className="font-bold">
                          Application ID
                        </h3>

                        <p className="mt-2 text-sm break-all text-slate-500">

                          {app.id}

                        </p>

                        <h3 className="mt-6 font-bold">
                          Job Description
                        </h3>

                        <p className="mt-3 text-sm leading-7 whitespace-pre-wrap text-slate-500">

                          {app.jobs?.description ||
                            "Description unavailable."}

                        </p>

                        <h3 className="mt-6 font-bold">
                          Required Skills
                        </h3>

                        <div className="mt-4 flex flex-wrap gap-3">

                          {Array.isArray(
                            app.jobs?.skills
                          ) &&
                          app.jobs.skills.length > 0 ? (

                            app.jobs.skills.map(
                              (skill, index) => (

                                <span
                                  key={`${skill}-${index}`}
                                  className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700"
                                >

                                  {skill}

                                </span>

                              )
                            )

                          ) : (

                            <p className="text-sm text-slate-500">
                              No skills specified.
                            </p>

                          )}

                        </div>

                      </div>

                    )}

                    {/* DETAILS BUTTON */}

                    <button
                      onClick={() =>
                        setExpanded(
                          isExpanded ? null : app.id
                        )
                      }
                      aria-expanded={isExpanded}
                      className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                    >

                      {isExpanded ? (

                        <>
                          Hide Application Details

                          <ChevronUp size={18} />
                        </>

                      ) : (

                        <>
                          View Application Details

                          <ChevronDown size={18} />
                        </>

                      )}

                    </button>

                  </article>

                );
              })}

            </section>

          )}

          {/* EMPTY STATE */}

          {!error &&
            filteredApplications.length === 0 && (

              <section className="mt-8 rounded-3xl bg-white p-12 text-center shadow-sm">

                <ClipboardList
                  size={65}
                  className="mx-auto text-indigo-300"
                />

                <h2 className="mt-6 text-2xl font-extrabold">

                  {applications.length === 0
                    ? "No Applications Yet"
                    : "No Matching Applications"}

                </h2>

                <p className="mt-4 text-slate-500">

                  {applications.length === 0
                    ? "Apply for jobs and internships to begin tracking your progress."
                    : "Try changing your search or filters."}

                </p>

                {applications.length === 0 ? (

                  <Link
                    href="/jobs"
                    className="mt-7 inline-flex items-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white"
                  >

                    Explore Jobs

                    <ArrowRight size={18} />

                  </Link>

                ) : (

                  <button
                    onClick={resetFilters}
                    className="mt-7 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white"
                  >
                    Reset Filters
                  </button>

                )}

              </section>

            )}

          {/* FOOTER */}

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">

            © 2026 CareerTrack. All rights reserved.

          </footer>

        </div>

      </main>

    </div>
  );
}