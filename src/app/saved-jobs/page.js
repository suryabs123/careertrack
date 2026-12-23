"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  GraduationCap,
  Search,
  MapPin,
  Building2,
  CalendarDays,
  Trash2,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
} from "lucide-react";

export default function SavedJobsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedIds, setAppliedIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [tab, setTab] = useState("saved");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  // Load database records

  useEffect(() => {
    let active = true;

    async function loadData() {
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

        const [
          jobsResult,
          savedResult,
          applicationResult,
        ] = await Promise.all([

          supabase
            .from("jobs")
            .select("*")
            .order("created_at", {
              ascending: false,
            }),

          supabase
            .from("saved_jobs")
            .select("id, job_id, saved_at")
            .eq("student_id", data.user.id)
            .order("saved_at", {
              ascending: false,
            }),

          supabase
            .from("applications")
            .select("job_id")
            .eq("student_id", data.user.id),

        ]);

        if (jobsResult.error) {
          throw jobsResult.error;
        }

        if (savedResult.error) {
          throw savedResult.error;
        }

        if (applicationResult.error) {
          throw applicationResult.error;
        }

        if (!active) return;

        setJobs(jobsResult.data || []);

        setSavedJobs(savedResult.data || []);

        setAppliedIds(
          (applicationResult.data || []).map(
            (item) => item.job_id
          )
        );

      } catch (err) {
        if (active) {
          setLoadFailed(true);
          setError(
            err.message ||
              "Unable to load saved opportunities."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };

  }, [router]);

  // Save opportunity

  async function saveJob(jobId) {
    if (!user || busy !== null) return;

    setBusy(jobId);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("saved_jobs")
        .insert({
          student_id: user.id,
          job_id: jobId,
        })
        .select("id, job_id, saved_at")
        .single();

      if (error) {
        if (error.code === "23505") {
          setMessage(
            "Already saved. Refresh to update your list."
          );
          return;
        }

        throw error;
      }

      setSavedJobs((previous) => [
        data,
        ...previous,
      ]);

      setMessage("Opportunity saved successfully!");

    } catch (err) {
      setError(
        err.message || "Unable to save opportunity."
      );
    } finally {
      setBusy(null);
    }
  }

  // Remove saved opportunity

  async function removeJob(jobId) {
    if (!user || busy !== null) return;

    const confirmRemove = window.confirm(
      "Remove this opportunity from your saved jobs?"
    );

    if (!confirmRemove) return;

    setBusy(jobId);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("saved_jobs")
        .delete()
        .eq("student_id", user.id)
        .eq("job_id", jobId);

      if (error) throw error;

      setSavedJobs((previous) =>
        previous.filter(
          (item) => item.job_id !== jobId
        )
      );

      setMessage("Saved opportunity removed.");

    } catch (err) {
      setError(
        err.message || "Unable to remove opportunity."
      );
    } finally {
      setBusy(null);
    }
  }

  // Apply directly from saved jobs

  async function applyNow(jobId) {
    if (
      !user ||
      busy !== null ||
      appliedIds.includes(jobId)
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Submit your application for this opportunity?"
    );

    if (!confirmed) return;

    setBusy(jobId);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("applications")
        .insert({
          student_id: user.id,
          job_id: jobId,
        });

      if (error && error.code !== "23505") {
        throw error;
      }

      setAppliedIds((previous) => [
        ...new Set([...previous, jobId]),
      ]);

      setMessage(
        error
          ? "You have already applied."
          : "Application submitted successfully!"
      );

    } catch (err) {
      setError(
        err.message || "Application failed."
      );
    } finally {
      setBusy(null);
    }
  }

  // Loading screen

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 font-semibold text-indigo-600">
            Loading saved opportunities...
          </p>

        </div>

      </main>
    );
  }

  if (!user) {
    return (
      <p className="p-10 text-slate-600">
        {error || "Redirecting to login..."}
      </p>
    );
  }

  // Match bookmarks with jobs

  const savedIds = new Set(
    savedJobs.map((item) => item.job_id)
  );

  const jobsById = new Map(
    jobs.map((job) => [job.id, job])
  );

  const savedOpportunities = savedJobs
    .map((item) => jobsById.get(item.job_id))
    .filter(Boolean);

  const savedFullTime = savedOpportunities.filter(
    (job) => job.job_type === "Full Time"
  ).length;

  const savedInternships = savedOpportunities.filter(
    (job) => job.job_type === "Internship"
  ).length;

  const savedApplied = savedOpportunities.filter(
    (job) => appliedIds.includes(job.id)
  ).length;

  const displayedJobs =
    tab === "saved" ? savedOpportunities : jobs;

  // Search and filter

  const filteredJobs = displayedJobs.filter(
    (job) => {

      const text = [
        job.title,
        job.company,
        job.location,
        job.description,
        ...(Array.isArray(job.skills)
          ? job.skills
          : []),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(
        search.trim().toLowerCase()
      );

      const matchesType =
        filter === "All" ||
        job.job_type === filter;

      return matchesSearch && matchesType;
    }
  );

  const stats = [
    {
      title: "Total Saved",
      value: savedOpportunities.length,
      icon: BookmarkCheck,
      color: "text-indigo-600",
      bg: "bg-indigo-100",
    },
    {
      title: "Saved Jobs",
      value: savedFullTime,
      icon: BriefcaseBusiness,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Saved Internships",
      value: savedInternships,
      icon: GraduationCap,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      title: "Already Applied",
      value: savedApplied,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-8 py-6">

          <div>

            <h1 className="text-2xl font-extrabold">
              Saved Jobs
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your bookmarked opportunities.
            </p>

          </div>

          <Link
            href="/applications"
            className="flex items-center gap-2 rounded-xl bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-100"
          >

            My Applications

            <ArrowRight size={18} />

          </Link>

        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {/* BANNER */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white md:p-10">

            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between gap-6">

              <div>

                <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                  My Collection
                </p>

                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                  Your Saved Opportunities
                </h2>

                <p className="mt-4 max-w-xl leading-7 text-indigo-100">
                  Save interesting jobs and internships,
                  revisit them and apply when you are ready.
                </p>

                <button
                  onClick={() => {
                    setTab("all");
                    setSearch("");
                    setFilter("All");
                  }}
                  className="mt-6 flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-indigo-700 transition hover:bg-indigo-50"
                >

                  Discover Opportunities

                  <ArrowRight size={18} />

                </button>

              </div>

              <BookmarkCheck
                size={110}
                strokeWidth={1.3}
                className="hidden shrink-0 md:block"
              />

            </div>

          </section>

          {/* STATISTICS */}

          <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((stat) => {

              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >

                  <div className="flex items-center justify-between gap-3">

                    <div>

                      <p className="text-sm font-semibold text-slate-500">
                        {stat.title}
                      </p>

                      <h3 className="mt-3 text-4xl font-extrabold">
                        {loadFailed ? "—" : stat.value}
                      </h3>

                    </div>

                    <div
                      className={`rounded-2xl p-4 ${stat.bg}`}
                    >

                      <Icon
                        size={26}
                        className={stat.color}
                      />

                    </div>

                  </div>

                </div>
              );
            })}

          </section>

          {/* MESSAGES */}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
            >

              {error}

              {loadFailed && (
                <button
                  onClick={() =>
                    window.location.reload()
                  }
                  className="ml-4 font-bold underline"
                >
                  Retry
                </button>
              )}

            </div>
          )}

          {message && (
            <div
              role="status"
              className="mt-6 flex items-center gap-3 rounded-xl bg-emerald-100 p-4 font-semibold text-emerald-700"
            >

              <CheckCircle2 size={21} />

              {message}

            </div>
          )}

          {/* TABS */}

          <div className="mt-8 flex flex-wrap gap-3">

            <button
              onClick={() => setTab("saved")}
              aria-pressed={tab === "saved"}
              className={`flex items-center gap-2 rounded-xl px-6 py-3 font-bold transition ${
                tab === "saved"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600"
              }`}
            >

              <Bookmark size={19} />

              Saved Opportunities (
              {savedOpportunities.length})

            </button>

            <button
              onClick={() => setTab("all")}
              aria-pressed={tab === "all"}
              className={`flex items-center gap-2 rounded-xl px-6 py-3 font-bold transition ${
                tab === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600"
              }`}
            >

              <BriefcaseBusiness size={19} />

              All Opportunities ({jobs.length})

            </button>

          </div>

          {/* SEARCH AND FILTER */}

          <section className="mt-6 flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm md:flex-row">

            <div className="relative flex-1">

              <Search
                size={20}
                className="absolute top-4 left-4 text-slate-400"
              />

              <input
                type="text"
                aria-label="Search opportunities"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search jobs, companies or skills..."
                className="w-full rounded-xl border border-slate-200 py-4 pr-4 pl-12 outline-none focus:border-indigo-500"
              />

            </div>

            <select
              value={filter}
              aria-label="Filter opportunity type"
              onChange={(e) =>
                setFilter(e.target.value)
              }
              className="rounded-xl border border-slate-200 bg-white px-6 py-4 outline-none focus:border-indigo-500"
            >

              <option value="All">
                All Types
              </option>

              <option value="Full Time">
                Full Time
              </option>

              <option value="Internship">
                Internship
              </option>

            </select>

            <button
              onClick={() => {
                setSearch("");
                setFilter("All");
              }}
              className="rounded-xl bg-slate-100 px-6 py-4 font-bold text-slate-600 hover:bg-slate-200"
            >
              Reset
            </button>

          </section>

          {/* JOB CARDS */}

          {!loadFailed && (
            <p className="mt-6 text-sm font-semibold text-slate-500">

              {filteredJobs.length} opportunities found

            </p>
          )}

          <section className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredJobs.map((job) => {

              const isSaved = savedIds.has(job.id);

              const isApplied =
                appliedIds.includes(job.id);

              const savedRecord = savedJobs.find(
                (item) => item.job_id === job.id
              );

              return (

                <article
                  key={job.id}
                  className="flex flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* COMPANY ICON */}

                  <div className="flex items-center justify-between">

                    <div className="rounded-2xl bg-indigo-100 p-4 text-indigo-600">

                      <Building2 size={27} />

                    </div>

                    <button
                      onClick={() =>
                        isSaved
                          ? removeJob(job.id)
                          : saveJob(job.id)
                      }
                      disabled={busy !== null}
                      aria-label={
                        isSaved
                          ? "Remove bookmark"
                          : "Save opportunity"
                      }
                      aria-pressed={isSaved}
                      title={
                        isSaved
                          ? "Remove bookmark"
                          : "Save opportunity"
                      }
                      className={`rounded-xl p-3 transition disabled:opacity-50 ${
                        isSaved
                          ? "bg-indigo-100 text-indigo-600"
                          : "bg-slate-100 text-slate-500 hover:bg-indigo-50"
                      }`}
                    >

                      {isSaved ? (

                        <BookmarkCheck size={24} />

                      ) : (

                        <Bookmark size={24} />

                      )}

                    </button>

                  </div>

                  {/* JOB DETAILS */}

                  <div className="mt-5">

                    <span className="rounded-full bg-purple-50 px-4 py-2 text-xs font-bold text-purple-700">

                      {job.job_type}

                    </span>

                    <h2 className="mt-5 text-xl font-extrabold">

                      {job.title}

                    </h2>

                    <p className="mt-2 font-semibold text-indigo-600">

                      {job.company}

                    </p>

                  </div>

                  <div className="mt-5 space-y-3">

                    <div className="flex items-center gap-2 text-sm text-slate-500">

                      <MapPin size={17} />

                      {job.location}

                    </div>

                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">

                      <IndianRupee size={17} />

                      {job.salary || "Not disclosed"}

                    </div>

                    {savedRecord && (

                      <div className="flex items-center gap-2 text-xs text-slate-500">

                        <CalendarDays size={16} />

                        Saved on{" "}

                        {new Date(
                          savedRecord.saved_at
                        ).toLocaleDateString("en-IN")}

                      </div>

                    )}

                  </div>

                  {/* DESCRIPTION */}

                  <p className="mt-5 text-sm leading-6 text-slate-500">

                    {job.description}

                  </p>

                  {/* TECHNICAL SKILLS */}

                  <div className="mt-5 flex flex-wrap gap-2">

                    {(Array.isArray(job.skills)
                      ? job.skills
                      : []
                    ).map((skill, index) => (

                      <span
                        key={`${skill}-${index}`}
                        className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600"
                      >

                        {skill}

                      </span>

                    ))}

                  </div>

                  {/* ACTION BUTTONS */}

                  <div className="mt-auto pt-7">

                    <button
                      onClick={() => applyNow(job.id)}
                      disabled={
                        isApplied || busy !== null
                      }
                      className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-bold transition ${
                        isApplied
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                      }`}
                    >

                      {isApplied ? (

                        <>
                          <CheckCircle2 size={19} />
                          Applied
                        </>

                      ) : busy === job.id ? (

                        "Processing..."

                      ) : (

                        <>
                          Apply Now
                          <ArrowRight size={18} />
                        </>

                      )}

                    </button>

                    {isSaved ? (

                      <button
                        onClick={() => removeJob(job.id)}
                        disabled={busy !== null}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >

                        <Trash2 size={17} />

                        Remove from Saved

                      </button>

                    ) : (

                      <button
                        onClick={() => saveJob(job.id)}
                        disabled={busy !== null}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 py-3 text-sm font-bold text-indigo-600 transition hover:bg-indigo-100 disabled:opacity-50"
                      >

                        <Bookmark size={17} />

                        Save for Later

                      </button>

                    )}

                  </div>

                </article>

              );
            })}

          </section>

          {/* EMPTY STATE */}

          {!loadFailed && filteredJobs.length === 0 && (

            <section className="mt-8 rounded-3xl bg-white p-12 text-center shadow-sm">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100">

                <Bookmark
                  size={45}
                  className="text-indigo-600"
                />

              </div>

              <h2 className="mt-6 text-2xl font-extrabold">

                {tab === "saved" &&
                savedOpportunities.length === 0
                  ? "No Saved Opportunities Yet"
                  : "No Matching Opportunities"}

              </h2>

              <p className="mt-4 text-slate-500">

                Save your favourite opportunities
                or try changing your search filters.

              </p>

              <button
                onClick={() => {
                  setTab("all");
                  setSearch("");
                  setFilter("All");
                }}
                className="mt-7 inline-flex items-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white hover:bg-indigo-700"
              >

                Explore Opportunities

                <ArrowRight size={19} />

              </button>

            </section>

          )}

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">

            © 2026 CareerTrack. All rights reserved.

          </footer>

        </div>

      </main>

    </div>
  );
}