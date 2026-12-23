"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  GraduationCap,
  BookOpen,
  Target,
  CheckCircle2,
  Circle,
  Trophy,
  CalendarDays,
  TrendingUp,
  RotateCcw,
  ArrowRight,
  ExternalLink,
  Award,
  Clock,
  ListChecks,
  Rocket,
} from "lucide-react";

// Practical activities for specific skills

const practicalTasks = {
  HTML: "Create a personal portfolio webpage.",

  CSS: "Design a responsive portfolio layout.",

  JavaScript:
    "Build an interactive calculator or task manager.",

  React:
    "Develop a reusable component-based dashboard.",

  TypeScript:
    "Create a typed student profile application.",

  "Next.js":
    "Build a multi-page application using file-system routing.",

  Git:
    "Create a repository and practise commits and branches.",

  "REST API":
    "Fetch public API data and display it in a dashboard.",

  Python:
    "Develop a student record management program.",

  SQL:
    "Create sample database tables and practise queries.",

  PostgreSQL:
    "Design a relational database for a job portal.",

  "Node.js":
    "Create a simple backend API.",

  "Express.js":
    "Develop an API with multiple routes.",

  Docker:
    "Containerize a sample web application.",

  AWS:
    "Draw a cloud architecture for a web application.",

  Linux:
    "Practise file management and basic terminal commands.",

  Kubernetes:
    "Explore deployment of a sample container locally.",

  Pandas:
    "Clean and analyze a sample CSV dataset.",

  NumPy:
    "Perform array operations and statistical calculations.",

  "Machine Learning":
    "Train and evaluate a basic classification model.",

  "Deep Learning":
    "Build a small neural network on a sample dataset.",

  "Power BI":
    "Create an interactive sales analytics dashboard.",

  Excel:
    "Create a report using formulas and pivot tables.",

  Figma:
    "Design a student dashboard prototype.",

  Selenium:
    "Automate testing of a local sample login form.",

  TensorFlow:
    "Build a basic image classification exercise.",

  PyTorch:
    "Implement a simple neural network.",

  Statistics:
    "Calculate and interpret descriptive statistics.",
};

// Generate weekly learning plan

function generateRoadmap(analysis) {
  const weeks = analysis.missing.map(
    (skill, index) => ({
      id: `skill-${skill}`,

      week: index + 1,

      title: `Learn ${skill}`,

      skill,

      description:
        `Develop practical knowledge of ${skill}.`,

      tasks: [
        `Understand the fundamentals of ${skill}`,

        `Complete a beginner tutorial on ${skill}`,

        practicalTasks[skill] ||
          `Complete a practical exercise using ${skill}.`,

        `Revise ${skill} and prepare interview questions`,
      ],
    })
  );

  // Final practical project

  weeks.push({
    id: "final-project-" + analysis.missing.join("-"),

    week: weeks.length + 1,

    title: "Final Practical Project",

    skill: null,

    description:
      `Apply your knowledge to a ${analysis.role} project.`,

    tasks: [
      "Identify a practical project problem",

      "Prepare the project design and requirements",

      "Implement a working prototype using relevant skills",

      "Test the project and document the results",

      "Add your completed project to your portfolio",
    ],
  });

  return weeks;
}

export default function CareerPlanPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [analysis, setAnalysis] = useState(null);

  const [roadmap, setRoadmap] = useState([]);

  const [completed, setCompleted] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRoadmap() {
      try {
        const supabase = createClient();

        const { data, error } =
          await supabase.auth.getUser();

        if (error || !data.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setUser(data.user);

        // Read previous skill gap analysis

        const savedAnalysis = localStorage.getItem(
          `careertrack-skill-gap-${data.user.id}`
        );

        if (savedAnalysis) {
          const parsed = JSON.parse(savedAnalysis);

          if (
            !parsed ||
            typeof parsed.role !== "string" ||
            !Array.isArray(parsed.missing) ||
            !Array.isArray(parsed.matched) ||
            !Array.isArray(parsed.required)
          ) {
            throw new Error(
              "Please perform Skill Gap Analysis again."
            );
          }

          setAnalysis(parsed);

          const generated = generateRoadmap(parsed);

          setRoadmap(generated);

          // Read previous learning progress

          const progressKey =
            `careertrack-roadmap-${data.user.id}-${parsed.role}`;

          const savedProgress =
            localStorage.getItem(progressKey);

          if (savedProgress) {
            const progress = JSON.parse(savedProgress);

            if (Array.isArray(progress)) {
              setCompleted(progress);
            }
          }
        }

      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load roadmap."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRoadmap();

    return () => {
      active = false;
    };

  }, [router]);

  // Save completed tasks

  function saveProgress(updatedTasks) {
    if (!user || !analysis) return;

    try {
      localStorage.setItem(
        `careertrack-roadmap-${user.id}-${analysis.role}`,
        JSON.stringify(updatedTasks)
      );

      setCompleted(updatedTasks);

      setError("");

    } catch {
      setError(
        "Unable to save progress in this browser."
      );
    }
  }

  // Checkbox functionality

  function toggleTask(taskId) {
    let updatedTasks;

    if (completed.includes(taskId)) {
      updatedTasks = completed.filter(
        (id) => id !== taskId
      );
    } else {
      updatedTasks = [...completed, taskId];
    }

    saveProgress(updatedTasks);
    setMessage("");
  }

  // Reset progress

  function resetProgress() {
    const confirmed = window.confirm(
      "Reset all learning progress for this career role?"
    );

    if (!confirmed) return;

    try {
      localStorage.removeItem(
        `careertrack-roadmap-${user.id}-${analysis.role}`
      );

      setCompleted([]);

      setMessage("Progress reset successfully.");

      setError("");

    } catch {
      setError("Unable to reset progress.");
    }
  }

  // Loading screen

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 font-semibold text-indigo-600">
            Preparing your career roadmap...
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

  // Calculate task statistics

  const allTaskIds = roadmap.flatMap((week) =>
    week.tasks.map(
      (_, index) => `${week.id}-${index}`
    )
  );

  const totalTasks = allTaskIds.length;

  const completedTasks = allTaskIds.filter(
    (id) => completed.includes(id)
  ).length;

  const pendingTasks =
    totalTasks - completedTasks;

  const progress =
    totalTasks > 0
      ? Math.round(
          (completedTasks / totalTasks) * 100
        )
      : 0;

  const completedWeeks = roadmap.filter((week) =>
    week.tasks.every((_, index) =>
      completed.includes(`${week.id}-${index}`)
    )
  ).length;

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-8 py-6">

          <div>

            <h1 className="text-2xl font-extrabold">
              Career Roadmap
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Plan your learning journey and track
              your progress.
            </p>

          </div>

          <Link
            href="/skill-gap"
            className="flex items-center gap-2 rounded-xl bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
          >

            <Target size={18} />

            Update Skills

          </Link>

        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {/* WELCOME BANNER */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white md:p-10">

            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between gap-6">

              <div>

                <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                  Personalized Learning
                </p>

                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                  Your Career Roadmap
                </h2>

                <p className="mt-4 max-w-xl leading-7 text-indigo-100">
                  Transform your missing skills into
                  weekly learning activities and
                  practical projects.
                </p>

                {analysis && (
                  <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/20 px-5 py-3 font-semibold">

                    <GraduationCap size={21} />

                    {analysis.role}

                  </div>
                )}

              </div>

              <Rocket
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
              className="mt-6 rounded-xl bg-red-100 p-4 text-red-700"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="mt-6 rounded-xl bg-green-100 p-4 text-green-700"
            >
              {message}
            </div>
          )}

          {/* NO PREVIOUS ANALYSIS */}

          {!analysis ? (

            <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-12 text-center shadow-sm">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100">

                <Target
                  size={48}
                  className="text-indigo-600"
                />

              </div>

              <h2 className="mt-7 text-2xl font-extrabold">
                Start Your Learning Journey
              </h2>

              <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-500">
                Complete your Skill Gap Analysis first.
                CareerTrack will use your missing skills
                to generate a personalized learning plan.
              </p>

              <Link
                href="/skill-gap"
                className="mt-7 inline-flex items-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white transition hover:bg-indigo-700"
              >

                Analyze My Skills

                <ArrowRight size={20} />

              </Link>

            </section>

          ) : (

            <>

              {/* STATISTICS */}

              <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {[
                  {
                    title: "Learning Weeks",
                    value: roadmap.length,
                    icon: CalendarDays,
                    bg: "bg-indigo-100",
                    color: "text-indigo-600",
                  },
                  {
                    title: "Total Tasks",
                    value: totalTasks,
                    icon: ListChecks,
                    bg: "bg-blue-100",
                    color: "text-blue-600",
                  },
                  {
                    title: "Completed",
                    value: completedTasks,
                    icon: CheckCircle2,
                    bg: "bg-emerald-100",
                    color: "text-emerald-600",
                  },
                  {
                    title: "Pending",
                    value: pendingTasks,
                    icon: Clock,
                    bg: "bg-orange-100",
                    color: "text-orange-600",
                  },
                ].map((item) => {

                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >

                      <div className="flex items-center justify-between">

                        <div>

                          <p className="text-sm font-semibold text-slate-500">
                            {item.title}
                          </p>

                          <h3 className="mt-3 text-4xl font-extrabold">
                            {item.value}
                          </h3>

                        </div>

                        <div
                          className={`rounded-2xl p-4 ${item.bg}`}
                        >

                          <Icon
                            size={25}
                            className={item.color}
                          />

                        </div>

                      </div>

                    </div>
                  );
                })}

              </section>

              {/* OVERALL PROGRESS */}

              <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div>

                    <h2 className="flex items-center gap-3 text-xl font-extrabold">

                      <TrendingUp
                        size={25}
                        className="text-indigo-600"
                      />

                      Overall Learning Progress

                    </h2>

                    <p className="mt-2 text-sm text-slate-500">

                      {completedWeeks} of{" "}
                      {roadmap.length} weeks completed

                    </p>

                  </div>

                  <div className="text-4xl font-extrabold text-indigo-600">

                    {progress}%

                  </div>

                </div>

                <div
                  role="progressbar"
                  aria-label="Overall learning progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="mt-7 h-5 overflow-hidden rounded-full bg-slate-100"
                >

                  <div
                    className="h-full rounded-full bg-linear-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />

                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                  <p className="text-sm text-slate-500">

                    {completedTasks} out of{" "}
                    {totalTasks} learning tasks completed

                  </p>

                  <button
                    onClick={resetProgress}
                    className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                  >

                    <RotateCcw size={16} />

                    Reset Progress

                  </button>

                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Progress is saved in this browser
                  for your signed-in account.
                </p>

              </section>

              {/* SKILL SUMMARY */}

              <section className="mt-8 rounded-3xl bg-white p-7 shadow-sm">

                <h2 className="text-xl font-extrabold">
                  Skills to Develop
                </h2>

                <div className="mt-5 flex flex-wrap gap-3">

                  {analysis.missing.length > 0 ? (

                    analysis.missing.map((skill) => (

                      <span
                        key={skill}
                        className="rounded-xl bg-purple-50 px-5 py-3 text-sm font-semibold text-purple-700"
                      >
                        {skill}
                      </span>

                    ))

                  ) : (

                    <p className="text-emerald-600">
                      All listed skills matched.
                      Start your final practical project.
                    </p>

                  )}

                </div>

              </section>

              {/* WEEKLY LEARNING PLAN */}

              <section className="mt-9">

                <h2 className="text-2xl font-extrabold">
                  Weekly Learning Plan
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Complete each activity and mark it
                  when finished. Adjust the suggested
                  pace according to your availability.
                </p>

                <div className="mt-7 space-y-6">

                  {roadmap.map((week) => {

                    const weekCompleted =
                      week.tasks.filter((_, index) =>
                        completed.includes(
                          `${week.id}-${index}`
                        )
                      ).length;

                    const weekProgress = Math.round(
                      (weekCompleted /
                        week.tasks.length) *
                        100
                    );

                    const isCompleted =
                      weekCompleted === week.tasks.length;

                    return (

                      <article
                        key={week.id}
                        className={`rounded-3xl border bg-white p-6 shadow-sm transition md:p-8 ${
                          isCompleted
                            ? "border-emerald-300"
                            : "border-slate-100"
                        }`}
                      >

                        {/* WEEK HEADER */}

                        <div className="flex flex-wrap items-center justify-between gap-5">

                          <div className="flex items-center gap-4">

                            <div
                              className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl ${
                                isCompleted
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-indigo-100 text-indigo-700"
                              }`}
                            >

                              <span className="text-xs font-semibold">
                                WEEK
                              </span>

                              <span className="text-2xl font-extrabold">
                                {week.week}
                              </span>

                            </div>

                            <div>

                              <h3 className="text-xl font-extrabold">
                                {week.title}
                              </h3>

                              <p className="mt-2 text-sm text-slate-500">
                                {week.description}
                              </p>

                            </div>

                          </div>

                          <span
                            className={`rounded-full px-4 py-2 text-sm font-bold ${
                              isCompleted
                                ? "bg-emerald-100 text-emerald-700"
                                : weekCompleted > 0
                                ? "bg-amber-100 text-amber-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >

                            {isCompleted
                              ? "Completed"
                              : weekCompleted > 0
                              ? "In Progress"
                              : "Not Started"}

                          </span>

                        </div>

                        {/* WEEK PROGRESS */}

                        <div className="mt-6">

                          <div className="mb-2 flex justify-between text-sm font-semibold text-slate-500">

                            <span>

                              {weekCompleted} /{" "}
                              {week.tasks.length} tasks

                            </span>

                            <span>{weekProgress}%</span>

                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">

                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isCompleted
                                  ? "bg-emerald-500"
                                  : "bg-indigo-500"
                              }`}
                              style={{
                                width: `${weekProgress}%`,
                              }}
                            />

                          </div>

                        </div>

                        {/* CHECKBOX TASKS */}

                        <div className="mt-6 space-y-3">

                          {week.tasks.map(
                            (task, index) => {

                              const taskId =
                                `${week.id}-${index}`;

                              const checked =
                                completed.includes(taskId);

                              return (

                                <label
                                  key={taskId}
                                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${
                                    checked
                                      ? "border-emerald-100 bg-emerald-50"
                                      : "border-slate-100 bg-slate-50 hover:bg-indigo-50"
                                  }`}
                                >

                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      toggleTask(taskId)
                                    }
                                    className="h-5 w-5 shrink-0 cursor-pointer accent-indigo-600"
                                  />

                                  <span
                                    className={`flex-1 text-sm font-medium ${
                                      checked
                                        ? "text-emerald-700 line-through"
                                        : "text-slate-700"
                                    }`}
                                  >

                                    {task}

                                  </span>

                                  {checked ? (

                                    <CheckCircle2
                                      size={20}
                                      className="shrink-0 text-emerald-600"
                                    />

                                  ) : (

                                    <Circle
                                      size={20}
                                      className="shrink-0 text-slate-300"
                                    />

                                  )}

                                </label>

                              );
                            }
                          )}

                        </div>

                        {/* LEARNING RESOURCE */}

                        {week.skill && (

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">

                            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">

                              <BookOpen size={19} />

                              Learning Resources

                            </div>

                            <a
                              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                                week.skill +
                                  " complete beginner course"
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                            >

                              Find Tutorials

                              <ExternalLink size={16} />

                            </a>

                          </div>

                        )}

                      </article>

                    );
                  })}

                </div>

              </section>

              {/* COMPLETION MESSAGE */}

              {progress === 100 && (

                <section className="mt-8 rounded-3xl bg-linear-to-r from-emerald-500 to-teal-600 p-10 text-center text-white">

                  <Trophy
                    size={65}
                    className="mx-auto"
                  />

                  <h2 className="mt-5 text-3xl font-extrabold">
                    Congratulations!
                  </h2>

                  <p className="mt-4 text-emerald-50">

                    You have completed all activities
                    in your {analysis.role} learning plan.

                  </p>

                  <Link
                    href="/jobs"
                    className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-emerald-700"
                  >

                    <Award size={20} />

                    Explore Opportunities

                  </Link>

                </section>

              )}

            </>

          )}

          {/* FOOTER */}

          <footer className="mt-10 border-t border-slate-200 py-6 text-center text-sm text-slate-400">

            © 2026 CareerTrack. All rights reserved.

          </footer>

        </div>

      </main>

    </div>
  );
}