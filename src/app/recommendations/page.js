
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const normalize = (value) =>
  String(value).trim().toLowerCase().replace(/\s+/g, " ");

function matchJob(job, studentSkills) {
  const required = [
    ...new Set((job.skills || []).map(normalize).filter(Boolean)),
  ];

  const studentSet = new Set(studentSkills.map(normalize));

  const matched = required.filter((skill) =>
    studentSet.has(skill)
  );

  const missing = required.filter(
    (skill) => !studentSet.has(skill)
  );

  const score = required.length
    ? Math.round((matched.length / required.length) * 100)
    : 0;

  return { ...job, score, matched, missing };
}

export default function RecommendationsPage() {
  const router = useRouter();

  const [supabase] = useState(() => createClient());
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [appliedIds, setAppliedIds] = useState([]);
  const [skillsInput, setSkillsInput] = useState("");
  const [savedSkills, setSavedSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data: auth, error: authError } =
          await supabase.auth.getUser();

        if (authError || !auth.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;
        setUser(auth.user);

        const [jobResult, appResult] = await Promise.all([
          supabase.from("jobs").select("*"),
          supabase
            .from("applications")
            .select("job_id")
            .eq("student_id", auth.user.id),
        ]);

        if (jobResult.error) throw jobResult.error;
        if (appResult.error) throw appResult.error;

        if (!active) return;

        setJobs(jobResult.data || []);
        setAppliedIds(
          (appResult.data || []).map((app) => app.job_id)
        );
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load recommendations.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  const recommendations = useMemo(() => {
    return jobs
      .map((job) => matchJob(job, savedSkills))
      .sort(
        (a, b) =>
          b.score - a.score ||
          a.title.localeCompare(b.title)
      );
  }, [jobs, savedSkills]);

  function generateRecommendations(event) {
    event.preventDefault();

    const skills = [
      ...new Set(
        skillsInput
          .split(",")
          .map(normalize)
          .filter(Boolean)
      ),
    ];

    if (skills.length === 0) {
      setError("Please enter at least one skill.");
      return;
    }

    setError("");
    setMessage("");
    setSavedSkills(skills);
  }

  async function applyNow(jobId) {
    if (!user) return;

    setApplyingId(jobId);
    setError("");
    setMessage("");

    try {
      const { error: insertError } = await supabase
        .from("applications")
        .insert({
          student_id: user.id,
          job_id: jobId,
        });

      if (insertError) {
        if (insertError.code === "23505") {
          setAppliedIds((previous) => [
            ...new Set([...previous, jobId]),
          ]);
          setMessage("You have already applied for this job.");
          return;
        }
        throw insertError;
      }

      setAppliedIds((previous) => [...previous, jobId]);
      setMessage("Application submitted successfully!");
    } catch (err) {
      setError(err.message || "Application failed.");
    } finally {
      setApplyingId(null);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-indigo-600">
          Loading CareerTrack Recommendations...
        </p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-extrabold">
            Career<span className="text-indigo-600">Track.</span>
          </Link>

          <nav className="flex flex-wrap gap-5">
            <Link href="/dashboard" className="font-semibold">
              Dashboard
            </Link>
            <Link href="/jobs" className="font-semibold">
              All Jobs
            </Link>
            <Link href="/applications" className="font-semibold">
              My Applications
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-12">
        <div>
          <span className="font-bold uppercase tracking-widest text-indigo-600">
            Smart Career Matching
          </span>

          <h1 className="mt-4 text-4xl font-extrabold">
            Job Recommendations ✨
          </h1>

          <p className="mt-3 text-slate-500">
            Discover internships and jobs based on your skills.
          </p>
        </div>

        {/* SKILL INPUT */}
        <section className="mt-10 rounded-2xl border bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold">
            Enter Your Skills
          </h2>

          <p className="mt-3 text-slate-500">
            Separate skills with commas. Example:
            React, JavaScript, HTML, CSS
          </p>

          <form
            onSubmit={generateRecommendations}
            className="mt-6 flex flex-col gap-4 sm:flex-row"
          >
            <input
              value={skillsInput}
              onChange={(event) =>
                setSkillsInput(event.target.value)
              }
              placeholder="Python, React, SQL, JavaScript..."
              className="flex-1 rounded-xl border border-slate-200 p-4 outline-none focus:border-indigo-500"
            />

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white hover:bg-indigo-700"
            >
              ✨ Find Matches
            </button>
          </form>
        </section>

        {error && (
          <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-green-700">
            {message}
          </p>
        )}

        {/* MATCHED JOBS */}
        {savedSkills.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-bold">
              Recommended Opportunities
            </h2>

            <p className="mt-2 text-slate-500">
              Ranked by percentage of required skills matched.
            </p>

            {recommendations.length === 0 && (
              <p className="mt-6 text-slate-500">
                No opportunities available yet.
              </p>
            )}

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {recommendations.map((job) => (
                <article
                  key={job.id}
                  className="rounded-2xl border bg-white p-7 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                        {job.job_type}
                      </span>

                      <h3 className="mt-4 text-xl font-bold">
                        {job.title}
                      </h3>

                      <p className="mt-2 text-indigo-600">
                        {job.company}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-3xl font-extrabold text-indigo-600">
                        {job.score}%
                      </span>
                      <p className="text-xs text-slate-500">
                        Skill Match
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${job.score}%` }}
                    />
                  </div>

                  <p className="mt-4 text-sm text-slate-500">
                    📍 {job.location}
                    {" · "}
                    {job.salary || "Salary not specified"}
                  </p>

                  <p className="mt-3 text-sm text-slate-600">
                    {job.description}
                  </p>

                  <div className="mt-5">
                    <p className="text-sm font-bold text-green-700">
                      Matched Skills
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      {job.matched.join(", ") || "None yet"}
                    </p>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-bold text-amber-700">
                      Skills to Learn
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      {job.missing.join(", ") || "All skills matched!"}
                    </p>
                  </div>

                  <button
                    onClick={() => applyNow(job.id)}
                    disabled={
                      appliedIds.includes(job.id) ||
                      applyingId === job.id
                    }
                    className="mt-7 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:bg-slate-300"
                  >
                    {appliedIds.includes(job.id)
                      ? "Applied ✓"
                      : applyingId === job.id
                      ? "Applying..."
                      : "Apply Now"}
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
