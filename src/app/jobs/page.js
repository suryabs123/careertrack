
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [user, setUser] = useState(null);
  const [appliedIds, setAppliedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      const { data: auth } = await supabase.auth.getUser();
      const currentUser = auth.user;
      setUser(currentUser);

      const { data: jobData, error } = await supabase
        .from("jobs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) setMessage(error.message);
      else setJobs(jobData || []);

      if (currentUser) {
        const { data: applications } = await supabase
          .from("applications")
          .select("job_id")
          .eq("student_id", currentUser.id);

        setAppliedIds((applications || []).map(a => a.job_id));
      }
      setLoading(false);
    }

    load();
  }, []);

  async function apply(jobId) {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    setBusy(jobId);
    setMessage("");
    const supabase = createClient();

    const { error } = await supabase.from("applications").insert({
      student_id: user.id,
      job_id: jobId,
    });

    if (error) {
      setMessage(
        error.code === "23505"
          ? "You have already applied for this job."
          : error.message
      );
    } else {
      setAppliedIds(previous => [...previous, jobId]);
      setMessage("Application submitted successfully!");
    }
    setBusy(null);
  }

  const filtered = jobs.filter(job => {
    const text = `${job.title} ${job.company} ${job.location} ${(job.skills || []).join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase()) &&
      (filter === "All" || job.job_type === filter);
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold">
            Career<span className="text-indigo-600">Track.</span>
          </Link>
          <Link href="/dashboard" className="font-semibold text-indigo-600">
            My Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12">
        <h1 className="text-4xl font-extrabold">
          Explore Opportunities
        </h1>
        <p className="mt-3 text-slate-500">
          Find internships and jobs matching your interests.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search jobs, companies or skills..."
            className="flex-1 rounded-xl border border-slate-200 bg-white p-4 outline-none focus:border-indigo-500"
          />
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <option>All</option>
            <option>Internship</option>
            <option>Full Time</option>
          </select>
        </div>

        {message && (
          <p role="status" className="mt-6 rounded-xl bg-indigo-50 p-4 text-indigo-800">
            {message}
          </p>
        )}

        {loading ? (
          <p className="mt-10">Loading opportunities...</p>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(job => (
              <article
                key={job.id}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
              >
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                  {job.job_type}
                </span>

                <h2 className="mt-5 text-xl font-bold">{job.title}</h2>
                <p className="mt-2 font-medium text-indigo-600">{job.company}</p>
                <p className="mt-3 text-sm text-slate-500">📍 {job.location}</p>
                <p className="mt-2 text-sm font-semibold">{job.salary}</p>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {job.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {(job.skills || []).map(skill => (
                    <span key={skill} className="rounded-lg bg-slate-100 px-3 py-1 text-xs">
                      {skill}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => apply(job.id)}
                  disabled={appliedIds.includes(job.id) || busy === job.id}
                  className="mt-7 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:bg-slate-300"
                >
                  {appliedIds.includes(job.id)
                    ? "Applied ✓"
                    : busy === job.id
                    ? "Applying..."
                    : "Apply Now"}
                </button>
              </article>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <p className="mt-10 text-center text-slate-500">
            No matching opportunities found.
          </p>
        )}
      </div>
    </main>
  );
}
