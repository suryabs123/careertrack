
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-3xl font-extrabold text-slate-900">
          Career<span className="text-indigo-600">Track.</span>
        </Link>

        <Link
          href="/login"
          className="rounded-xl bg-white px-5 py-3 font-semibold text-indigo-600 shadow-sm"
        >
          Login
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-20 text-center">
        <div className="mb-6 inline-block rounded-full bg-indigo-100 px-5 py-2 text-sm font-semibold text-indigo-700">
          AI-Powered Job & Internship Management Platform
        </div>

        <h1 className="text-5xl font-extrabold leading-tight text-slate-900 md:text-6xl">
          Your Career Journey
          <span className="block text-indigo-600">
            Starts Here.
          </span>
        </h1>

        <p className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-slate-600">
          CareerTrack helps students discover job and internship
          opportunities, manage applications, receive AI-powered
          recommendations, and analyze resumes to identify skill gaps.
        </p>

        <div className="mt-12 flex flex-wrap justify-center gap-5">
          <Link
            href="/register"
            className="rounded-xl bg-indigo-600 px-8 py-4 font-bold text-white shadow-lg transition hover:bg-indigo-700"
          >
            Student Sign Up
          </Link>

          <Link
            href="/login"
            className="rounded-xl border border-indigo-300 bg-white px-8 py-4 font-bold text-indigo-700 transition hover:bg-indigo-50"
          >
            Student Login
          </Link>

          <Link
            href="/admin-login"
            className="rounded-xl bg-slate-900 px-8 py-4 font-bold text-white transition hover:bg-slate-800"
          >
            Admin Login
          </Link>
        </div>

        <div className="mt-20 grid gap-6 text-left md:grid-cols-3">
          <div className="rounded-2xl bg-white p-8 shadow-md">
            <div className="text-4xl">💼</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Jobs & Internships
            </h2>
            <p className="mt-3 text-slate-600">
              Discover career opportunities and track applications
              in one place.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-md">
            <div className="text-4xl">✨</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              AI Recommendations
            </h2>
            <p className="mt-3 text-slate-600">
              Find opportunities based on your skills and interests.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-md">
            <div className="text-4xl">📄</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Resume Analysis
            </h2>
            <p className="mt-3 text-slate-600">
              Analyze resume skills and identify areas for improvement.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        CareerTrack — AI-Powered Career Management Platform
      </footer>
    </main>
  );
}
