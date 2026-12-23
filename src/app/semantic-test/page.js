"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SemanticTestPage() {
  const [skills, setSkills] = useState("");
  const [interest, setInterest] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const modelRef = useRef(null);

  function normalizeSkills(value) {
    const list = Array.isArray(value)
      ? value
      : String(value || "").split(",");

    return [
      ...new Set(
        list
          .map((skill) => String(skill).trim().toLowerCase())
          .filter(Boolean)
      ),
    ];
  }

  function cosineSimilarity(a, b) {
    return a.reduce(
      (sum, value, index) => sum + value * b[index],
      0
    );
  }

  async function analyzeJobs() {
    const userSkills = normalizeSkills(skills);

    if (!userSkills.length) {
      setError("Please enter your technical skills.");
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);

    try {
      setStatus("Checking your account...");

      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in to CareerTrack first.");
      }

      setStatus("Fetching job opportunities...");

      const { data: jobs, error: jobsError } =
        await supabase.from("jobs").select("*");

      if (jobsError) throw jobsError;

      if (!jobs || jobs.length === 0) {
        throw new Error("No jobs are available currently.");
      }

      if (!modelRef.current) {
        setStatus(
          "Loading the AI model. The first download may take a few minutes..."
        );

        const { pipeline, env } = await import(
          "@huggingface/transformers"
        );

        env.allowLocalModels = false;

        modelRef.current = await pipeline(
          "feature-extraction",
          "Xenova/all-MiniLM-L6-v2",
          {
            device: "wasm",
            dtype: "q8",
          }
        );
      }

      const model = modelRef.current;

      setStatus("Understanding your skills and career interests...");

      const profileText = `
        Technical skills: ${userSkills.join(", ")}.
        Career interests: ${interest.trim()}.
      `;

      const profileOutput = await model(profileText, {
        pooling: "mean",
        normalize: true,
      });

      const profileVector = profileOutput.tolist()[0];

      const recommendations = [];

      for (let i = 0; i < jobs.length; i++) {
        const job = jobs[i];

        setStatus(
          `Analyzing opportunity ${i + 1} of ${jobs.length}...`
        );

        const requiredSkills = normalizeSkills(job.skills);

        const jobText = `
          Job role: ${job.title || ""}.
          Required skills: ${requiredSkills.join(", ")}.
          Description: ${job.description || ""}.
        `;

        const jobOutput = await model(jobText, {
          pooling: "mean",
          normalize: true,
        });

        const jobVector = jobOutput.tolist()[0];

        const similarity = cosineSimilarity(
          profileVector,
          jobVector
        );

        const semanticScore =
          Math.max(0, Math.min(1, similarity)) * 100;

        const matchedSkills = requiredSkills.filter((skill) =>
          userSkills.includes(skill)
        );

        const missingSkills = requiredSkills.filter(
          (skill) => !userSkills.includes(skill)
        );

        const exactScore = requiredSkills.length
          ? (matchedSkills.length / requiredSkills.length) * 100
          : null;

        const finalScore =
          exactScore === null
            ? semanticScore
            : exactScore * 0.6 + semanticScore * 0.4;

        recommendations.push({
          ...job,
          exactScore:
            exactScore === null ? null : Math.round(exactScore),
          semanticScore: Math.round(semanticScore),
          finalScore: Math.round(finalScore),
          matchedSkills,
          missingSkills,
        });
      }

      recommendations.sort(
        (a, b) => b.finalScore - a.finalScore
      );

      setResults(recommendations);

      setStatus(
        `Successfully analyzed ${recommendations.length} opportunities.`
      );
    } catch (err) {
      setError(err.message || "Unable to analyze jobs.");
      setStatus("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/dashboard"
          className="font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="mt-6 rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white shadow-lg md:p-12">

          <p className="text-sm font-bold uppercase tracking-widest text-indigo-100">
            Machine Learning • NLP
          </p>

          <h1 className="mt-4 text-3xl font-extrabold md:text-5xl">
            Smart Career Recommendations
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-indigo-100">
            Discover opportunities based on your technical
            skills, career interests and semantic similarity.
          </p>

          <div className="mt-6 inline-block rounded-full bg-white/20 px-5 py-2 text-sm font-semibold">
            Powered by MiniLM
          </div>

        </section>

        <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">

          <h2 className="text-2xl font-bold text-slate-900">
            Tell us about yourself
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2">

            <div>
              <label
                htmlFor="skills"
                className="font-semibold text-slate-800"
              >
                Your Technical Skills
              </label>

              <textarea
                id="skills"
                value={skills}
                disabled={loading}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="HTML, CSS, JavaScript, React, SQL"
                className="mt-3 h-40 w-full rounded-2xl border border-slate-200 p-4 text-slate-900 outline-none focus:border-indigo-500"
              />

              <p className="mt-2 text-sm text-slate-500">
                Separate each skill with a comma.
              </p>
            </div>

            <div>
              <label
                htmlFor="interest"
                className="font-semibold text-slate-800"
              >
                Your Career Interests
              </label>

              <textarea
                id="interest"
                value={interest}
                disabled={loading}
                onChange={(e) => setInterest(e.target.value)}
                placeholder="I enjoy building responsive websites and interactive user interfaces."
                className="mt-3 h-40 w-full rounded-2xl border border-slate-200 p-4 text-slate-900 outline-none focus:border-indigo-500"
              />

              <p className="mt-2 text-sm text-slate-500">
                Describe the kind of work you enjoy.
              </p>
            </div>

          </div>

          <button
            onClick={analyzeJobs}
            disabled={loading}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 font-bold text-white transition hover:shadow-lg disabled:opacity-60"
          >
            {loading
              ? "Analyzing Opportunities..."
              : "✦ Generate Smart Recommendations"}
          </button>

          {status && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm font-medium text-indigo-700"
            >
              {status}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-4 text-red-700"
            >
              {error}
            </div>
          )}

        </section>

        {results.length > 0 && (
          <section className="mt-10">

            <h2 className="text-2xl font-bold text-slate-900">
              Your Recommended Opportunities
            </h2>

            <p className="mt-2 text-slate-500">
              Ranked using skill coverage and semantic similarity.
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">

              {results.map((job, index) => (
                <article
                  key={job.id}
                  className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-lg"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>
                      <p className="text-sm font-bold text-indigo-600">
                        Recommendation #{index + 1}
                      </p>

                      <h3 className="mt-2 text-xl font-bold text-slate-900">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-slate-500">
                        {job.company}
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        {job.location}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-center">
                      <p className="text-3xl font-extrabold text-indigo-600">
                        {job.finalScore}%
                      </p>
                      <p className="text-xs font-semibold text-indigo-500">
                        Match Score
                      </p>
                    </div>

                  </div>

                  <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${job.finalScore}%` }}
                    />
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4">

                    <div className="rounded-2xl bg-blue-50 p-4">
                      <p className="text-sm text-blue-700">
                        Exact Skill Match
                      </p>

                      <p className="mt-2 text-2xl font-bold text-blue-800">
                        {job.exactScore === null
                          ? "N/A"
                          : `${job.exactScore}%`}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-purple-50 p-4">
                      <p className="text-sm text-purple-700">
                        Semantic Similarity
                      </p>

                      <p className="mt-2 text-2xl font-bold text-purple-800">
                        {job.semanticScore}%
                      </p>
                    </div>

                  </div>

                  <h4 className="mt-6 font-bold text-slate-800">
                    Matched Skills
                  </h4>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.matchedSkills.length > 0 ? (
                      job.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700"
                        >
                          ✓ {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No exact skill matches.
                      </p>
                    )}
                  </div>

                  <h4 className="mt-6 font-bold text-slate-800">
                    Skills to Improve
                  </h4>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.missingSkills.length > 0 ? (
                      job.missingSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-700"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        {job.exactScore === null
                          ? "Required skills unavailable."
                          : "All listed skills matched."}
                      </p>
                    )}
                  </div>

                </article>
              ))}

            </div>

            <p className="mt-6 text-sm text-slate-500">
              Scores indicate estimated relevance and do not
              predict hiring probability.
            </p>

          </section>
        )}

      </div>
    </main>
  );
}