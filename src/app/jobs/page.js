"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  Search,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  Bookmark,
  BookmarkCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  LayoutGrid,
  List,
  RotateCcw,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Wallet,
  ClipboardList,
} from "lucide-react";

export default function JobsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [appliedIds, setAppliedIds] = useState([]);

  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("All");
  const [location, setLocation] = useState("All");
  const [salary, setSalary] = useState("All");
  const [sort, setSort] = useState("Latest");

  const [view, setView] = useState("grid");
  const [expanded, setExpanded] = useState(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  // FETCH AUTHENTICATED USER AND DATABASE RECORDS

  useEffect(() => {
    let active = true;

    async function loadJobs() {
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
          jobResult,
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
            .select("job_id")
            .eq("student_id", data.user.id),

          supabase
            .from("applications")
            .select("job_id")
            .eq("student_id", data.user.id),

        ]);

        if (jobResult.error) {
          throw jobResult.error;
        }

        if (savedResult.error) {
          throw savedResult.error;
        }

        if (applicationResult.error) {
          throw applicationResult.error;
        }

        if (!active) return;

        setJobs(jobResult.data || []);

        setSavedIds(
          (savedResult.data || []).map(
            (item) => item.job_id
          )
        );

        setAppliedIds(
          (applicationResult.data || []).map(
            (item) => item.job_id
          )
        );

      } catch (err) {
        if (active) {
          setLoadFailed(true);
          setError(
            err.message || "Unable to load opportunities."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadJobs();

    return () => {
      active = false;
    };
  }, [router]);

  // SAVE OR REMOVE BOOKMARK

  async function toggleBookmark(jobId) {
    if (!user || busy !== null) return;

    setBusy(jobId);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      if (savedIds.includes(jobId)) {

        const { error } = await supabase
          .from("saved_jobs")
          .delete()
          .eq("student_id", user.id)
          .eq("job_id", jobId);

        if (error) throw error;

        setSavedIds((previous) =>
          previous.filter((id) => id !== jobId)
        );

        setMessage("Removed from saved jobs.");

      } else {

        const { error } = await supabase
          .from("saved_jobs")
          .insert({
            student_id: user.id,
            job_id: jobId,
          });

        if (error && error.code !== "23505") {
          throw error;
        }

        setSavedIds((previous) => [
          ...new Set([...previous, jobId]),
        ]);

        setMessage(
          error
            ? "This opportunity is already saved."
            : "Opportunity saved successfully!"
        );
      }

    } catch (err) {
      setError(
        err.message || "Unable to update bookmark."
      );
    } finally {
      setBusy(null);
    }
  }

  // SUBMIT APPLICATION

  async function applyNow(jobId) {
    if (
      !user ||
      busy !== null ||
      appliedIds.includes(jobId)
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Do you want to submit your application?"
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
        err.message || "Application submission failed."
      );
    } finally {
      setBusy(null);
    }
  }

  // RESET FILTERS

  function resetFilters() {
    setSearch("");
    setJobType("All");
    setLocation("All");
    setSalary("All");
    setSort("Latest");
    setExpanded(null);
  }

  // LOADING SCREEN

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 font-semibold text-indigo-600">
            Discovering opportunities...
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

  // DYNAMIC FILTER OPTIONS

  const locations = [
    ...new Set(
      jobs.map((job) => job.location).filter(Boolean)
    ),
  ].sort();

  const salaryOptions = [
    ...new Set(
      jobs
        .map((job) =>
          String(job.salary || "").trim()
        )
        .filter(Boolean)
    ),
  ].sort();

  const jobTypes = [
    ...new Set(
      jobs.map((job) => job.job_type).filter(Boolean)
    ),
  ].sort();

  // FILTERING ALGORITHM

  const filteredJobs = jobs.filter((job) => {

    const searchText = [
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

    const matchesSearch = searchText.includes(
      search.trim().toLowerCase()
    );

    const matchesType =
      jobType === "All" ||
      job.job_type === jobType;

    const matchesLocation =
      location === "All" ||
      job.location === location;

    const matchesSalary =
      salary === "All" ||
      String(job.salary || "").trim() === salary;

    return (
      matchesSearch &&
      matchesType &&
      matchesLocation &&
      matchesSalary
    );
  });

  // SORTING

  if (sort === "Oldest") {
    filteredJobs.reverse();
  }

  if (sort === "Title") {
    filteredJobs.sort((a, b) =>
      String(a.title).localeCompare(
        String(b.title)
      )
    );
  }

  if (sort === "Company") {
    filteredJobs.sort((a, b) =>
      String(a.company).localeCompare(
        String(b.company)
      )
    );
  }

  // STATISTICS

  const stats = [
    {
      title: "Total Opportunities",
      value: jobs.length,
      icon: BriefcaseBusiness,
      bg: "bg-indigo-100",
      color: "text-indigo-600",
    },
    {
      title: "Internships",
      value: jobs.filter(
        (job) => job.job_type === "Internship"
      ).length,
      icon: GraduationCap,
      bg: "bg-purple-100",
      color: "text-purple-600",
    },
    {
      title: "Saved Jobs",
      value: savedIds.length,
      icon: BookmarkCheck,
      bg: "bg-amber-100",
      color: "text-amber-600",
    },
    {
      title: "Applied",
      value: appliedIds.length,
      icon: ClipboardList,
      bg: "bg-emerald-100",
      color: "text-emerald-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="min-h-screen pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-8 py-6">

          <div>

            <h1 className="text-2xl font-extrabold">
              Explore Jobs
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Find your next career opportunity.
            </p>

          </div>

          <Link
            href="/saved-jobs"
            className="flex items-center gap-2 rounded-xl bg-indigo-50 px-5 py-3 font-bold text-indigo-700 transition hover:bg-indigo-100"
          >

            <BookmarkCheck size={20} />

            Saved Jobs ({savedIds.length})

          </Link>

        </header>

        <div className="mx-auto max-w-[1600px] p-5 md:p-8">

          {/* HERO BANNER */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white md:p-10">

            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between gap-6">

              <div className="w-full">

                <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                  Career Opportunities
                </p>

                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                  Find Your Dream Job
                </h2>

                <p className="mt-4 text-indigo-100">

                  Explore jobs and internships that
                  match your skills and career goals.

                </p>

                <div className="relative mt-7 max-w-2xl">

                  <Search
                    size={23}
                    className="absolute top-5 left-5 text-slate-400"
                  />

                  <input
                    type="text"
                    aria-label="Search jobs"
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                    placeholder="Search jobs, skills or companies..."
                    className="w-full rounded-2xl bg-white py-5 pr-5 pl-14 text-slate-900 shadow-lg outline-none"
                  />

                </div>

              </div>

              <BriefcaseBusiness
                size={115}
                strokeWidth={1.3}
                className="hidden shrink-0 xl:block"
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

          {/* FILTER SECTION */}

          <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <h2 className="flex items-center gap-3 text-lg font-extrabold">

                <SlidersHorizontal
                  size={22}
                  className="text-indigo-600"
                />

                Advanced Filters

              </h2>

              <button
                onClick={resetFilters}
                className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-600 hover:bg-indigo-100"
              >

                <RotateCcw size={16} />

                Reset Filters

              </button>

            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {/* JOB TYPE */}

              <div>

                <label
                  htmlFor="job-type"
                  className="text-sm font-semibold text-slate-600"
                >
                  Job Type
                </label>

                <select
                  id="job-type"
                  value={jobType}
                  onChange={(e) =>
                    setJobType(e.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-indigo-500"
                >

                  <option value="All">
                    All Types
                  </option>

                  {jobTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}

                </select>

              </div>

              {/* LOCATION */}

              <div>

                <label
                  htmlFor="location"
                  className="text-sm font-semibold text-slate-600"
                >
                  Location
                </label>

                <select
                  id="location"
                  value={location}
                  onChange={(e) =>
                    setLocation(e.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-indigo-500"
                >

                  <option value="All">
                    All Locations
                  </option>

                  {locations.map((place) => (
                    <option key={place} value={place}>
                      {place}
                    </option>
                  ))}

                </select>

              </div>

              {/* SALARY */}

              <div>

                <label
                  htmlFor="salary"
                  className="text-sm font-semibold text-slate-600"
                >
                  Salary / Stipend
                </label>

                <select
                  id="salary"
                  value={salary}
                  onChange={(e) =>
                    setSalary(e.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-indigo-500"
                >

                  <option value="All">
                    All Salaries
                  </option>

                  {salaryOptions.map((amount) => (
                    <option
                      key={amount}
                      value={amount}
                    >
                      {amount}
                    </option>
                  ))}

                </select>

              </div>

              {/* SORTING */}

              <div>

                <label
                  htmlFor="sort"
                  className="text-sm font-semibold text-slate-600"
                >
                  Sort By
                </label>

                <select
                  id="sort"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-indigo-500"
                >

                  <option value="Latest">
                    Latest First
                  </option>

                  <option value="Oldest">
                    Oldest First
                  </option>

                  <option value="Title">
                    Job Title A–Z
                  </option>

                  <option value="Company">
                    Company A–Z
                  </option>

                </select>

              </div>

            </div>

          </section>

          {/* NOTIFICATIONS */}

          {error && (

            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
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
              className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 font-semibold text-emerald-700"
            >

              <CheckCircle2 size={22} />

              {message}

            </div>

          )}

          {/* GRID AND LIST BUTTONS */}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">

            <div>

              <h2 className="text-xl font-extrabold">

                Available Opportunities

              </h2>

              {!loadFailed && (
                <p className="mt-2 text-sm text-slate-500">

                  Showing {filteredJobs.length} of{" "}
                  {jobs.length} opportunities

                </p>
              )}

            </div>

            <div className="flex gap-2 rounded-xl bg-white p-2 shadow-sm">

              <button
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={`rounded-lg p-3 transition ${
                  view === "grid"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >

                <LayoutGrid size={20} />

              </button>

              <button
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={`rounded-lg p-3 transition ${
                  view === "list"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >

                <List size={20} />

              </button>

            </div>

          </div>

          {/* JOB CARDS */}

          <section
            className={`mt-6 grid gap-6 ${
              view === "grid"
                ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                : "grid-cols-1"
            }`}
          >

            {filteredJobs.map((job) => {

              const isSaved =
                savedIds.includes(job.id);

              const isApplied =
                appliedIds.includes(job.id);

              const isExpanded =
                expanded === job.id;

              return (

                <article
                  key={job.id}
                  className="flex min-w-0 flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* JOB HEADER */}

                  <div className="flex items-center justify-between gap-3">

                    <div className="rounded-2xl bg-indigo-100 p-4 text-indigo-600">

                      <Building2 size={28} />

                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-xs font-bold ${
                        job.job_type === "Internship"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >

                      {job.job_type}

                    </span>

                    <button
                      onClick={() =>
                        toggleBookmark(job.id)
                      }
                      disabled={busy !== null}
                      aria-label={
                        isSaved
                          ? "Remove saved job"
                          : "Save job"
                      }
                      aria-pressed={isSaved}
                      title={
                        isSaved
                          ? "Remove saved job"
                          : "Save job"
                      }
                      className={`rounded-xl p-3 transition disabled:opacity-50 ${
                        isSaved
                          ? "bg-indigo-100 text-indigo-600"
                          : "bg-slate-100 text-slate-500 hover:bg-indigo-50"
                      }`}
                    >

                      {isSaved ? (

                        <BookmarkCheck size={23} />

                      ) : (

                        <Bookmark size={23} />

                      )}

                    </button>

                  </div>

                  {/* TITLE */}

                  <h3 className="mt-6 text-xl font-extrabold wrap-break-word">

                    {job.title}

                  </h3>

                  <p className="mt-2 font-semibold text-indigo-600">

                    {job.company}

                  </p>

                  {/* LOCATION AND SALARY */}

                  <div className="mt-5 space-y-3">

                    <div className="flex items-center gap-2 text-sm text-slate-500">

                      <MapPin
                        size={18}
                        className="shrink-0"
                      />

                      {job.location || "Not specified"}

                    </div>

                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">

                      <Wallet
                        size={18}
                        className="shrink-0"
                      />

                      {job.salary || "Salary not disclosed"}

                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400">

                      <CalendarDays
                        size={17}
                        className="shrink-0"
                      />

                      Posted on{" "}

                      {job.created_at
                        ? new Date(
                            job.created_at
                          ).toLocaleDateString("en-IN")
                        : "N/A"}

                    </div>

                  </div>

                  {/* SKILLS */}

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

                  {/* EXPAND JOB DETAILS */}

                  {isExpanded && (

                    <div className="mt-5 rounded-2xl bg-slate-50 p-5">

                      <h4 className="font-bold text-slate-800">
                        Job Description
                      </h4>

                      <p className="mt-3 text-sm leading-7 whitespace-pre-wrap text-slate-600">

                        {job.description ||
                          "No description available."}

                      </p>

                      <h4 className="mt-5 font-bold text-slate-800">
                        Required Skills
                      </h4>

                      <p className="mt-2 text-sm leading-6 text-slate-600">

                        {Array.isArray(job.skills) &&
                        job.skills.length > 0
                          ? job.skills.join(", ")
                          : "Not specified"}

                      </p>

                    </div>

                  )}

                  {/* ACTION BUTTONS */}

                  <div className="mt-auto pt-6">

                    <button
                      onClick={() =>
                        setExpanded(
                          isExpanded ? null : job.id
                        )
                      }
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                    >

                      {isExpanded ? (

                        <>
                          Hide Details
                          <ChevronUp size={18} />
                        </>

                      ) : (

                        <>
                          View Details
                          <ChevronDown size={18} />
                        </>

                      )}

                    </button>

                    <button
                      onClick={() =>
                        applyNow(job.id)
                      }
                      disabled={
                        isApplied || busy !== null
                      }
                      className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-bold transition ${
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

                  </div>

                </article>

              );
            })}

          </section>

          {/* NO RESULTS */}

          {!loadFailed && filteredJobs.length === 0 && (

            <section className="mt-8 rounded-3xl bg-white p-12 text-center shadow-sm">

              <Search
                size={55}
                className="mx-auto text-indigo-300"
              />

              <h2 className="mt-6 text-2xl font-extrabold">
                No Opportunities Found
              </h2>

              <p className="mt-3 text-slate-500">
                Try another search or reset your filters.
              </p>

              <button
                onClick={resetFilters}
                className="mt-6 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white hover:bg-indigo-700"
              >

                Reset Filters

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