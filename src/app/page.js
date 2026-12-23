import Link from "next/link";

export default function HomePage() {
  const features = [
    {
      icon: "💼",
      title: "Jobs & Internships",
      description:
        "Explore career opportunities and discover roles that match your interests.",
      color: "bg-blue-100",
    },
    {
      icon: "📄",
      title: "Resume Analysis",
      description:
        "Extract technical skills from your resume and identify areas for improvement.",
      color: "bg-purple-100",
    },
    {
      icon: "🎯",
      title: "Smart Recommendations",
      description:
        "Discover suitable opportunities based on your technical skills.",
      color: "bg-emerald-100",
    },
    {
      icon: "📊",
      title: "Application Tracking",
      description:
        "Monitor your submitted applications and recruitment status.",
      color: "bg-orange-100",
    },
    {
      icon: "🧩",
      title: "Skill Gap Analysis",
      description:
        "Compare your existing skills with the requirements of available jobs.",
      color: "bg-pink-100",
    },
    {
      icon: "🎓",
      title: "Student Dashboard",
      description:
        "Manage your career activities from one centralized dashboard.",
      color: "bg-cyan-100",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900">

      {/* NAVIGATION BAR */}

      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-5">

          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-black text-white shadow-lg">
              C
            </div>

            <div className="text-2xl font-extrabold tracking-tight">
              Career
              <span className="text-indigo-600">
                Track.
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">

            <a
              href="#home"
              className="transition hover:text-indigo-600"
            >
              Home
            </a>

            <a
              href="#features"
              className="transition hover:text-indigo-600"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="transition hover:text-indigo-600"
            >
              How It Works
            </a>

          </nav>

          <div className="flex flex-wrap items-center gap-3">

            <Link
              href="/admin-login"
              className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Admin Login
            </Link>

            <Link
              href="/login"
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700"
            >
              Student Login
            </Link>

          </div>

        </div>

      </header>

      {/* HERO SECTION */}

      <section
        id="home"
        className="relative bg-linear-to-br from-indigo-50 via-white to-purple-100"
      >

        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2 lg:py-28">

          {/* LEFT SIDE */}

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-5 py-2 text-sm font-semibold text-indigo-700">

              <span className="h-2 w-2 rounded-full bg-indigo-600" />

              Student Career Management Platform

            </div>

            <h1 className="mt-7 text-5xl leading-tight font-extrabold tracking-tight text-slate-900 md:text-6xl lg:text-7xl">

              Discover Your

              <span className="block bg-linear-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Career Potential.
              </span>

            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">

              Discover jobs and internships, analyze your
              resume, identify missing skills and track
              your applications. Everything you need to
              prepare for your professional career,
              available in one place.

            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <Link
                href="/register"
                className="rounded-2xl bg-indigo-600 px-8 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition duration-300 hover:-translate-y-1 hover:bg-indigo-700"
              >
                Get Started Free →
              </Link>

              <Link
                href="/login"
                className="rounded-2xl border border-slate-300 bg-white px-8 py-4 font-bold text-slate-800 transition duration-300 hover:-translate-y-1 hover:border-indigo-400 hover:text-indigo-600"
              >
                Sign In
              </Link>

            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-sm font-medium text-slate-500">

              <span>✓ Free registration</span>

              <span>✓ Resume analysis</span>

              <span>✓ Skill matching</span>

            </div>

          </div>

          {/* RIGHT SIDE DASHBOARD PREVIEW */}

          <div className="relative">

            <div className="absolute -inset-5 rounded-[40px] bg-linear-to-r from-indigo-200 to-purple-200 opacity-50 blur-2xl" />

            <div className="relative rounded-[30px] border border-slate-100 bg-white p-6 shadow-2xl md:p-8">

              <div className="flex items-center justify-between gap-3">

                <div>

                  <p className="text-sm text-slate-500">
                    CareerTrack
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    Student Dashboard
                  </h2>

                </div>

                <span className="rounded-full bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-600">
                  Preview
                </span>

              </div>

              {/* SAMPLE STATISTICS */}

              <div className="mt-7 grid grid-cols-3 gap-3">

                <div className="rounded-2xl bg-indigo-50 p-4">

                  <p className="text-xs font-semibold text-indigo-600">
                    Applied
                  </p>

                  <h3 className="mt-3 text-3xl font-extrabold text-indigo-700">
                    12
                  </h3>

                </div>

                <div className="rounded-2xl bg-emerald-50 p-4">

                  <p className="text-xs font-semibold text-emerald-600">
                    Shortlisted
                  </p>

                  <h3 className="mt-3 text-3xl font-extrabold text-emerald-700">
                    05
                  </h3>

                </div>

                <div className="rounded-2xl bg-purple-50 p-4">

                  <p className="text-xs font-semibold text-purple-600">
                    Interviews
                  </p>

                  <h3 className="mt-3 text-3xl font-extrabold text-purple-700">
                    03
                  </h3>

                </div>

              </div>

              {/* SKILL MATCH PREVIEW */}

              <div className="mt-6 rounded-2xl border border-slate-200 p-5">

                <div className="flex items-center justify-between">

                  <h3 className="font-bold">
                    Skill Match
                  </h3>

                  <span className="text-xl font-extrabold text-indigo-600">
                    80%
                  </span>

                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">

                  <div className="h-full w-4/5 rounded-full bg-linear-to-r from-indigo-500 to-purple-500" />

                </div>

                <div className="mt-4 flex flex-wrap gap-2">

                  {["React", "JavaScript", "HTML", "CSS"].map(
                    (skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700"
                      >
                        ✓ {skill}
                      </span>
                    )
                  )}

                  <span className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-bold text-orange-700">
                    TypeScript
                  </span>

                </div>

              </div>

              {/* SAMPLE OPPORTUNITIES */}

              <h3 className="mt-6 font-bold">
                Recommended Opportunities
              </h3>

              <div className="mt-4 space-y-3">

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">

                  <div>

                    <h4 className="text-sm font-bold">
                      Frontend Developer
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                      Full Time · Bengaluru
                    </p>

                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-2 text-xs font-bold text-green-700">
                    80% Match
                  </span>

                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">

                  <div>

                    <h4 className="text-sm font-bold">
                      Web Development Intern
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                      Internship · Remote
                    </p>

                  </div>

                  <span className="rounded-full bg-blue-100 px-3 py-2 text-xs font-bold text-blue-700">
                    75% Match
                  </span>

                </div>

              </div>

              <p className="mt-4 text-center text-xs text-slate-400">
                Illustrative dashboard with sample data
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* FEATURES SECTION */}

      <section
        id="features"
        className="scroll-mt-24 bg-white px-6 py-24"
      >

        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="text-sm font-bold tracking-widest text-indigo-600 uppercase">
              Platform Features
            </p>

            <h2 className="mt-4 text-4xl font-extrabold tracking-tight md:text-5xl">

              Everything You Need to

              <span className="text-indigo-600">
                {" "}Grow.
              </span>

            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-500">

              Explore opportunities, understand your
              strengths and prepare for your next career
              move.

            </p>

          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">

            {features.map((feature) => (

              <article
                key={feature.title}
                className="rounded-3xl border border-slate-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:border-indigo-300 hover:shadow-xl"
              >

                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl ${feature.color}`}
                >
                  {feature.icon}
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-500">
                  {feature.description}
                </p>

              </article>

            ))}

          </div>

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section
        id="how-it-works"
        className="scroll-mt-24 bg-slate-50 px-6 py-24"
      >

        <div className="mx-auto max-w-7xl">

          <div className="text-center">

            <p className="text-sm font-bold tracking-widest text-indigo-600 uppercase">
              How It Works
            </p>

            <h2 className="mt-4 text-4xl font-extrabold">
              Start Your Journey in Three Steps
            </h2>

          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">

            {[
              {
                number: "01",
                title: "Create Your Account",
                description:
                  "Register using your name, email address and password.",
              },
              {
                number: "02",
                title: "Analyze Your Skills",
                description:
                  "Upload your resume or enter your technical skills to discover suitable opportunities.",
              },
              {
                number: "03",
                title: "Apply and Track",
                description:
                  "Apply for suitable opportunities and monitor your application status.",
              },
            ].map((step) => (

              <div
                key={step.number}
                className="rounded-3xl border border-slate-200 bg-white p-8 text-center"
              >

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-xl font-extrabold text-white">
                  {step.number}
                </div>

                <h3 className="mt-6 text-xl font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-500">
                  {step.description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* CALL TO ACTION */}

      <section className="bg-white px-6 py-20">

        <div className="mx-auto max-w-7xl rounded-[35px] bg-linear-to-r from-indigo-600 to-purple-700 px-8 py-16 text-center">

          <h2 className="text-3xl font-extrabold text-white md:text-5xl">
            Ready to Start Your Career?
          </h2>

          <p className="mt-5 text-lg text-indigo-100">
            Take your first step towards your professional future.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-block rounded-2xl bg-white px-9 py-4 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
          >
            Create Free Account →
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="bg-slate-950 px-6 py-12 text-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8">

          <div>

            <h2 className="text-2xl font-extrabold">
              Career<span className="text-indigo-400">Track.</span>
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Job and Internship Management Platform
            </p>

          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-300">

            <Link href="/login" className="hover:text-white">
              Student Login
            </Link>

            <Link href="/register" className="hover:text-white">
              Register
            </Link>

            <Link href="/admin-login" className="hover:text-white">
              Admin Login
            </Link>

          </div>

        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
          © 2026 CareerTrack. All rights reserved.
        </div>

      </footer>

    </main>
  );
}