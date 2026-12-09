
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("applications")
        .select("id, status, applied_at, jobs(title, company, location)")
        .eq("student_id", auth.user.id)
        .order("applied_at", { ascending: false });

      if (error) setError(error.message);
      else setApplications(data || []);

      setLoading(false);
    }
    load();
  }, [router]);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="font-semibold text-indigo-600">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-8 text-3xl font-extrabold">My Applications</h1>
        <p className="mt-3 text-slate-500">
          Track all your submitted job and internship applications.
        </p>

        {loading && <p className="mt-8">Loading applications...</p>}
        {error && <p role="alert" className="mt-8 text-red-600">{error}</p>}

        <div className="mt-8 space-y-4">
          {applications.map(app => (
            <div key={app.id} className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">{app.jobs?.title}</h2>
                  <p className="mt-1 text-slate-500">
                    {app.jobs?.company} · {app.jobs?.location}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Applied: {new Date(app.applied_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">
                  {app.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {!loading && !error && applications.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center">
            <p className="text-slate-500">No applications yet.</p>
            <Link href="/jobs" className="mt-4 inline-block font-bold text-indigo-600">
              Browse Jobs →
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
