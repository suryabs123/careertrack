"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  Target,
  CheckCircle2,
  XCircle,
  BookOpen,
  Upload,
  TrendingUp,
  RotateCcw,
  GraduationCap,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

const careerRoles = {
  "Frontend Developer": [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "TypeScript",
    "Next.js",
    "Git",
    "REST API",
  ],

  "Backend Developer": [
    "Python",
    "Node.js",
    "SQL",
    "PostgreSQL",
    "REST API",
    "Express.js",
    "Git",
    "Docker",
  ],

  "Full Stack Developer": [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Node.js",
    "SQL",
    "Git",
    "REST API",
    "Next.js",
    "PostgreSQL",
  ],

  "Data Scientist": [
    "Python",
    "SQL",
    "Pandas",
    "NumPy",
    "Machine Learning",
    "Statistics",
    "Matplotlib",
    "Scikit-learn",
  ],

  "Machine Learning Engineer": [
    "Python",
    "Machine Learning",
    "Deep Learning",
    "TensorFlow",
    "PyTorch",
    "NumPy",
    "Pandas",
    "Scikit-learn",
    "Docker",
  ],

  "DevOps Engineer": [
    "Linux",
    "Docker",
    "Kubernetes",
    "AWS",
    "Git",
    "Jenkins",
    "Terraform",
    "CI/CD",
  ],

  "Cloud Engineer": [
    "AWS",
    "Azure",
    "Linux",
    "Docker",
    "Kubernetes",
    "Networking",
    "Terraform",
    "Python",
  ],

  "Data Analyst": [
    "SQL",
    "Python",
    "Excel",
    "Power BI",
    "Tableau",
    "Pandas",
    "Statistics",
  ],

  "AI Engineer": [
    "Python",
    "Machine Learning",
    "Deep Learning",
    "TensorFlow",
    "PyTorch",
    "NLP",
    "Computer Vision",
    "Transformers",
  ],

  "Cybersecurity Analyst": [
    "Linux",
    "Networking",
    "Python",
    "SIEM",
    "Risk Assessment",
    "Incident Response",
    "Security Monitoring",
  ],

  "UI/UX Designer": [
    "Figma",
    "Wireframing",
    "Prototyping",
    "User Research",
    "Typography",
    "HTML",
    "CSS",
  ],

  "Software Tester": [
    "Manual Testing",
    "Selenium",
    "Java",
    "SQL",
    "API Testing",
    "Postman",
    "Jira",
    "Automation Testing",
  ],
};

const aliases = {
  js: "javascript",
  reactjs: "react",
  "react.js": "react",
  nextjs: "next.js",
  nodejs: "node.js",
  express: "express.js",
  postgres: "postgresql",
  ml: "machine learning",
  dl: "deep learning",
  sklearn: "scikit-learn",
  "natural language processing": "nlp",
  "restful api": "rest api",
};

function normalizeSkill(value) {
  const skill = String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  return Object.hasOwn(aliases, skill)
    ? aliases[skill]
    : skill;
}

export default function SkillGapPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [role, setRole] = useState(
    "Frontend Developer"
  );

  const [skills, setSkills] = useState("");
  const [result, setResult] = useState(null);

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function checkUser() {
      try {
        const supabase = createClient();

        const { data, error } =
          await supabase.auth.getUser();

        if (error || !data.user) {
          router.replace("/login");
          return;
        }

        if (active) {
          setUser(data.user);
        }

      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    checkUser();

    return () => {
      active = false;
    };
  }, [router]);

  // Resume skill extraction

  async function extractSkills() {
    setError("");
    setMessage("");

    if (!file) {
      setError("Please select a PDF resume.");
      return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be below 5 MB.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append("resume", file);

      const response = await fetch(
        "/api/analyze-resume",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Resume extraction failed."
        );
      }

      if (!Array.isArray(data.skills) ||
          data.skills.length === 0) {
        throw new Error(
          "No supported skills detected. Enter skills manually."
        );
      }

      setSkills(data.skills.join(", "));
      setResult(null);

      setMessage(
        `${data.skills.length} skills extracted successfully. Review them before analysis.`
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  // Skill gap analysis algorithm

  function analyzeSkills() {
    setError("");
    setMessage("");

    const studentSkills = new Set(
      skills
        .split(",")
        .map(normalizeSkill)
        .filter(Boolean)
    );

    if (studentSkills.size === 0) {
      setError("Please enter at least one skill.");
      return;
    }

    const required = careerRoles[role];

    const matched = required.filter((skill) =>
      studentSkills.has(normalizeSkill(skill))
    );

    const missing = required.filter(
      (skill) =>
        !studentSkills.has(normalizeSkill(skill))
    );

    const percentage = Number(
      (
        (matched.length / required.length) *
        100
      ).toFixed(1)
    );

    const analysis = {
      role,
      matched,
      missing,
      required,
      percentage,
    };

    setResult(analysis);

    // Save the latest skill analysis locally

    try {
      localStorage.setItem(
        `careertrack-skill-gap-${user.id}`,
        JSON.stringify(analysis)
      );
    } catch {
      setMessage(
        "Analysis completed. Browser storage is unavailable."
      );
    }
  }

  function resetAnalysis() {
    setSkills("");
    setResult(null);
    setFile(null);
    setError("");
    setMessage("");

    const input =
      document.getElementById("resume-file");

    if (input) input.value = "";

    try {
      localStorage.removeItem(
        `careertrack-skill-gap-${user.id}`
      );
    } catch {
      setMessage("Unable to clear local storage.");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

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

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="border-b border-slate-200 bg-white px-8 py-6">

          <h1 className="text-2xl font-extrabold">
            Skill Gap Analysis
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Discover the skills required for your
            desired career.
          </p>

        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {/* BANNER */}

          <section className="flex items-center justify-between gap-6 rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white">

            <div>

              <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                Career Development
              </p>

              <h2 className="mt-3 text-3xl font-extrabold">
                Know Your Skill Gap
              </h2>

              <p className="mt-4 max-w-xl leading-7 text-indigo-100">

                Compare your current technical skills
                with your target career and discover
                what you need to learn next.

              </p>

            </div>

            <Target
              size={110}
              strokeWidth={1.3}
              className="hidden shrink-0 md:block"
            />

          </section>

          {/* INPUT SECTION */}

          <div className="mt-8 grid gap-6 xl:grid-cols-2">

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                  <GraduationCap size={25} />
                </div>

                <h2 className="text-xl font-bold">
                  Choose Your Career
                </h2>

              </div>

              <label
                htmlFor="career-role"
                className="mt-7 block text-sm font-bold"
              >
                Target Job Role
              </label>

              <select
                id="career-role"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setResult(null);
                }}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-4 outline-none focus:border-indigo-500"
              >

                {Object.keys(careerRoles).map(
                  (career) => (
                    <option key={career}>
                      {career}
                    </option>
                  )
                )}

              </select>

              <label
                htmlFor="student-skills"
                className="mt-6 block text-sm font-bold"
              >
                Your Current Skills
              </label>

              <textarea
                id="student-skills"
                rows={5}
                value={skills}
                disabled={uploading}
                onChange={(e) => {
                  setSkills(e.target.value);
                  setResult(null);
                }}
                placeholder="HTML, CSS, JavaScript, React, Python..."
                className="mt-3 w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-indigo-500"
              />

              <p className="mt-2 text-xs text-slate-400">
                Separate each skill using a comma.
              </p>

            </section>

            {/* RESUME UPLOAD */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                  <Upload size={25} />
                </div>

                <h2 className="text-xl font-bold">
                  Upload Your Resume
                </h2>

              </div>

              <div className="mt-7 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 p-7 text-center">

                <Upload
                  size={42}
                  className="mx-auto text-indigo-500"
                />

                <h3 className="mt-4 font-bold">
                  Select PDF Resume
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Text-based PDF up to 5 MB
                </p>

                <input
                  id="resume-file"
                  type="file"
                  accept=".pdf"
                  aria-label="Select PDF resume"
                  disabled={uploading}
                  onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    setResult(null);
                    setMessage("");
                    setError("");
                  }}
                  className="mt-5 w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-100 file:px-4 file:py-3 file:font-semibold file:text-indigo-700"
                />

              </div>

              <button
                onClick={extractSkills}
                disabled={uploading || !file}
                className="mt-5 w-full rounded-xl bg-purple-600 py-4 font-bold text-white transition hover:bg-purple-700 disabled:opacity-40"
              >
                {uploading
                  ? "Extracting Skills..."
                  : "Extract Skills from Resume"}
              </button>

              <p className="mt-3 text-xs text-slate-500">
                Extracting replaces the current skills
                field. You can edit the result before analysis.
              </p>

            </section>

          </div>

          {/* MESSAGES */}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl bg-red-100 p-4 text-red-700"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="mt-6 rounded-xl bg-emerald-100 p-4 text-emerald-700"
            >
              {message}
            </div>
          )}

          {/* BUTTONS */}

          <div className="mt-7 flex flex-wrap gap-4">

            <button
              onClick={analyzeSkills}
              disabled={uploading}
              className="flex items-center gap-3 rounded-xl bg-indigo-600 px-8 py-4 font-bold text-white shadow-lg transition hover:bg-indigo-700 disabled:opacity-50"
            >

              <TrendingUp size={20} />

              Analyze Skill Gap

            </button>

            <button
              onClick={resetAnalysis}
              disabled={uploading}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-7 py-4 font-semibold transition hover:bg-slate-100"
            >

              <RotateCcw size={18} />

              Reset

            </button>

          </div>

          {/* ANALYSIS RESULTS */}

          {result && (
            <>

              <section className="mt-9">

                <h2 className="text-2xl font-extrabold">
                  Analysis Results
                </h2>

                <p className="mt-2 text-slate-500">
                  Target role — {result.role}
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                  {[
                    {
                      title: "Required Skills",
                      value: result.required.length,
                      color: "text-indigo-600",
                    },
                    {
                      title: "Matched Skills",
                      value: result.matched.length,
                      color: "text-emerald-600",
                    },
                    {
                      title: "Missing Skills",
                      value: result.missing.length,
                      color: "text-red-500",
                    },
                    {
                      title: "Skill Coverage",
                      value: `${result.percentage}%`,
                      color: "text-purple-600",
                    },
                  ].map((item) => (

                    <div
                      key={item.title}
                      className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                    >

                      <p className="text-sm font-semibold text-slate-500">
                        {item.title}
                      </p>

                      <h3
                        className={`mt-3 text-4xl font-extrabold ${item.color}`}
                      >
                        {item.value}
                      </h3>

                    </div>

                  ))}

                </div>

              </section>

              {/* PROGRESS BAR */}

              <section className="mt-7 rounded-3xl bg-white p-7 shadow-sm">

                <div className="flex items-center justify-between gap-4">

                  <h2 className="text-xl font-bold">
                    Career Skill Coverage
                  </h2>

                  <span className="text-2xl font-extrabold text-indigo-600">

                    {result.percentage}%

                  </span>

                </div>

                <div
                  role="progressbar"
                  aria-label="Career skill coverage"
                  aria-valuenow={result.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-6 h-5 overflow-hidden rounded-full bg-slate-100"
                >

                  <div
                    className="h-full rounded-full bg-linear-to-r from-indigo-500 to-purple-600 transition-all duration-700"
                    style={{
                      width: `${result.percentage}%`,
                    }}
                  />

                </div>

                <p className="mt-4 text-sm text-slate-500">

                  You have {result.matched.length} out
                  of {result.required.length} listed
                  skills for this career role.

                </p>

                <p className="mt-2 text-xs text-slate-400">
                  This score measures listed skill overlap.
                  It does not predict your chance of selection.
                </p>

              </section>

              {/* MATCHED AND MISSING SKILLS */}

              <div className="mt-7 grid gap-6 md:grid-cols-2">

                <section className="rounded-3xl bg-white p-7 shadow-sm">

                  <h2 className="flex items-center gap-3 text-xl font-bold text-emerald-700">

                    <CheckCircle2 size={25} />

                    Matched Skills

                  </h2>

                  <div className="mt-6 flex flex-wrap gap-3">

                    {result.matched.map((skill) => (

                      <span
                        key={skill}
                        className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"
                      >

                        <CheckCircle2 size={17} />

                        {skill}

                      </span>

                    ))}

                    {result.matched.length === 0 && (
                      <p className="text-slate-500">
                        No matching skills detected.
                      </p>
                    )}

                  </div>

                </section>

                <section className="rounded-3xl bg-white p-7 shadow-sm">

                  <h2 className="flex items-center gap-3 text-xl font-bold text-red-600">

                    <XCircle size={25} />

                    Missing Skills

                  </h2>

                  <div className="mt-6 flex flex-wrap gap-3">

                    {result.missing.map((skill) => (

                      <span
                        key={skill}
                        className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600"
                      >

                        <XCircle size={17} />

                        {skill}

                      </span>

                    ))}

                    {result.missing.length === 0 && (
                      <p className="font-semibold text-emerald-600">
                        All listed skills matched!
                      </p>
                    )}

                  </div>

                </section>

              </div>

              {/* LEARNING SUGGESTIONS */}

              <section className="mt-7 rounded-3xl bg-white p-7 shadow-sm">

                <h2 className="flex items-center gap-3 text-xl font-bold">

                  <Lightbulb
                    size={25}
                    className="text-amber-500"
                  />

                  Recommended Learning Areas

                </h2>

                <p className="mt-3 text-sm text-slate-500">
                  Explore learning resources for your
                  missing skills.
                </p>

                <div className="mt-6 space-y-4">

                  {result.missing.map((skill) => (

                    <div
                      key={skill}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-5"
                    >

                      <div className="flex items-center gap-4">

                        <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">

                          <BookOpen size={23} />

                        </div>

                        <div>

                          <h3 className="font-bold">
                            Learn {skill}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            Study fundamentals and complete
                            a practical exercise.
                          </p>

                        </div>

                      </div>

                      <a
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                          skill + " beginner full course"
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                      >

                        Find Tutorials

                        <ArrowRight size={16} />

                      </a>

                    </div>

                  ))}

                  {result.missing.length === 0 && (
                    <p className="rounded-xl bg-green-50 p-5 text-green-700">
                      All listed skills are covered.
                      Consider building a practical project
                      to demonstrate your knowledge.
                    </p>
                  )}

                </div>

              </section>

            </>
          )}

        </div>

      </main>

    </div>
  );
}