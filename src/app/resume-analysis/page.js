
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const normalize = (value) =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const ALIASES = {
  "reactjs": "react",
  "react.js": "react",
  "nextjs": "next.js",
  "nodejs": "node.js",
  "postgres": "postgresql",
  "restful api": "rest api",
  "sklearn": "scikit-learn",
  "tailwind": "tailwind css",
};

function canonicalSkill(value) {
  const skill = normalize(value);
  return ALIASES[skill] || skill;
}

function compareJob(job, resumeSkills) {
  const required = [
    ...new Set(
      (Array.isArray(job.skills) ? job.skills : [])
        .map(canonicalSkill)
        .filter(Boolean)
    ),
  ];

  const resumeSet = new Set(
    resumeSkills.map(canonicalSkill)
  );

  const matched = required.filter((skill) =>
    resumeSet.has(skill)
  );

  const missing = required.filter(
    (skill) => !resumeSet.has(skill)
  );

  const score = required.length
    ? Math.round((matched.length / required.length) * 100)
    : 0;

  return {
    ...job,
    score,
    matched,
    missing,
    hasRequirements: required.length > 0,
  };
}

export default function ResumeAnalysisPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { data: auth, error: authError } =
          await supabase.auth.getUser();

        if (authError || !auth.user) {
          router.replace("/login");
          return;
        }

        const { data, error: jobsError } =
          await supabase
            .from("jobs")
            .select("*")
            .order("created_at", { ascending: false });

        if (jobsError) throw jobsError;

        if (!active) return;

        setUser(auth.user);
        setJobs(data || []);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load jobs.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  const recommendations = useMemo(() => {
    if (!analysis) return [];

    return jobs
      .map((job) => compareJob(job, analysis.skills))
      .sort(
        (a, b) =>
          b.score - a.score ||
          a.title.localeCompare(b.title)
      );
  }, [jobs, analysis]);

  function selectFile(event) {
    const selected = event.target.files?.[0] || null;

    setFile(selected);
    setAnalysis(null);
    setError("");
  }

  async function analyzeResume(event) {
    event.preventDefault();

    if (!file) {
      setError("Please select a PDF resume.");
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF files are supported.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setAnalysis(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Resume analysis failed."
        );
      }

      setAnalysis(result);
    } catch (err) {
      setError(err.message || "Unable to analyze resume.");
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-indigo-600">
          Loading Resume Analysis...
        </p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* HEADER */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">

          <Link
            href="/"
            className="text-2xl font-extrabold"
          >
            Career
            <span className="text-indigo-600">
              Track.
            </span>
          </Link>

          <nav className="flex flex-wrap gap-5 font-semibold">
            <Link href="/dashboard">
              Dashboard
            </Link>

            <Link href="/jobs">
              All Jobs
            </Link>

            <Link href="/recommendations">
              Recommendations
            </Link>

            <Link href="/applications">
              My Applications
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-12">

        {/* PAGE TITLE */}
        <span className="font-bold uppercase tracking-widest text-indigo-600">
          Smart Resume Screening
        </span>

        <h1 className="mt-4 text-4xl font-extrabold">
          AI Resume Analysis 📄
        </h1>

        <p className="mt-3 text-slate-500">
          Upload your resume, discover your skills,
          and identify matching career opportunities.
        </p>

        {/* UPLOAD SECTION */}
        <section className="mt-10 rounded-2xl border bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-bold">
            Upload Your Resume
          </h2>

          <p className="mt-3 text-slate-500">
            Upload a text-based PDF resume (maximum 5 MB).
          </p>

          <form
            onSubmit={analyzeResume}
            className="mt-6 space-y-5"
          >
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={selectFile}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50 p-4"
            />

            {file && (
              <p className="text-sm text-indigo-600">
                Selected: {file.name}
              </p>
            )}

            <button
              type="submit"
              disabled={analyzing || !file}
              className="rounded-xl bg-indigo-600 px-8 py-4 font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {analyzing
                ? "Analyzing Resume..."
                : "✨ Analyze Resume"}
            </button>
          </form>
        </section>

        {/* ERRORS */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {/* ANALYSIS RESULTS */}
        {analysis && (
          <>
            <section className="mt-10 rounded-2xl border bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold">
                Resume Analysis Results
              </h2>

              <p className="mt-3 text-slate-500">
                File: {analysis.fileName}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-indigo-50 p-5">
                  <p className="text-sm text-indigo-600">
                    Skills Detected
                  </p>

                  <p className="mt-2 text-4xl font-extrabold text-indigo-700">
                    {analysis.totalSkills}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">
                    Resume Pages
                  </p>

                  <p className="mt-2 text-4xl font-extrabold">
                    {analysis.pages}
                  </p>
                </div>
              </div>

              <h3 className="mt-8 text-lg font-bold">
                Extracted Skills
              </h3>

              {analysis.skills.length === 0 ? (
                <p className="mt-3 text-amber-700">
                  No supported skills were detected.
                  Try a resume containing clearly written technical skills.
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700"
                    >
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* JOB MATCHING */}
            <section className="mt-10">

              <h2 className="text-2xl font-bold">
                Job Compatibility Analysis
              </h2>

              <p className="mt-2 text-slate-500">
                Jobs ranked by required skills found in your resume.
              </p>

              {recommendations.length === 0 && (
                <p className="mt-6 text-slate-500">
                  No jobs are currently available.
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
                        <p className="text-3xl font-extrabold text-indigo-600">
                          {job.score}%
                        </p>

                        <p className="text-xs text-slate-500">
                          Skill Match
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{
                          width: `${job.score}%`,
                        }}
                      />
                    </div>

                    <p className="mt-4 text-sm text-slate-500">
                      📍 {job.location}
                      {" · "}
                      {job.salary || "Salary not specified"}
                    </p>

                    <div className="mt-6">
                      <h4 className="font-bold text-green-700">
                        Matched Skills
                      </h4>

                      <p className="mt-2 text-sm text-slate-600">
                        {job.matched.join(", ") || "None"}
                      </p>
                    </div>

                    <div className="mt-5">
                      <h4 className="font-bold text-amber-700">
                        Missing Skills
                      </h4>

                      <p className="mt-2 text-sm text-slate-600">
                        {job.missing.join(", ") ||
                          "All required skills matched!"}
                      </p>
                    </div>

                    <div className="mt-6 rounded-xl bg-slate-50 p-4">
                      <p className="text-sm font-bold">
                        Improvement Suggestion
                      </p>

                      <p className="mt-2 text-sm text-slate-600">
                        {!job.hasRequirements
                          ? "This job has no listed skill requirements, so a meaningful match score is unavailable."
                          : job.missing.length === 0
                          ? "Your resume mentions all listed required skills. Review the full job description before applying."
                          : `Consider developing and demonstrating these skills: ${job.missing
                              .slice(0, 3)
                              .join(", ")}.`}
                      </p>
                    </div>

                    <Link
                      href="/jobs"
                      className="mt-6 block rounded-xl bg-indigo-600 px-6 py-3 text-center font-bold text-white hover:bg-indigo-700"
                    >
                      Explore Jobs →
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
