
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const STATUS_OPTIONS = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
];

const EMPTY_JOB = {
  title: "",
  company: "",
  location: "",
  job_type: "Internship",
  salary: "",
  description: "",
  skills: "",
};

const inputStyle =
  "w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-indigo-500";

export default function AdminPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [user, setUser] = useState(null);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [savingJob, setSavingJob] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // LOAD JOBS AND APPLICATIONS
  const loadData = useCallback(async () => {
    const [jobsResult, applicationsResult] =
      await Promise.all([
        supabase
          .from("jobs")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("applications")
          .select(`
            id,
            student_id,
            job_id,
            status,
            applied_at,
            jobs (
              title,
              company,
              location
            )
          `)
          .order("applied_at", { ascending: false }),
      ]);

    if (jobsResult.error) {
      throw new Error(jobsResult.error.message);
    }

    if (applicationsResult.error) {
      throw new Error(applicationsResult.error.message);
    }

    setJobs(jobsResult.data || []);
    setApplications(applicationsResult.data || []);
  }, [supabase]);

  // ADMIN AUTHENTICATION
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

        const { data: isAdmin, error: roleError } =
          await supabase.rpc("is_careertrack_admin");

        if (roleError) throw roleError;

        if (!isAdmin) {
          router.replace("/dashboard");
          return;
        }

        if (!active) return;

        setUser(auth.user);
        setAuthorized(true);

        await loadData();
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load Admin Dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase, loadData]);

  // REFRESH DASHBOARD
  async function refreshData() {
    setRefreshing(true);
    setError("");
    setMessage("");

    try {
      await loadData();
      setMessage("Dashboard refreshed successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }

  // UPDATE FORM FIELD
  function updateField(field, value) {
    setJobForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // CREATE NEW JOB
  async function createJob(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (
      !jobForm.title.trim() ||
      !jobForm.company.trim() ||
      !jobForm.location.trim()
    ) {
      setError(
        "Please enter the job title, company and location."
      );
      return;
    }

    setSavingJob(true);

    try {
      const { error: insertError } =
        await supabase.from("jobs").insert({
          title: jobForm.title.trim(),
          company: jobForm.company.trim(),
          location: jobForm.location.trim(),
          job_type: jobForm.job_type,
          salary: jobForm.salary.trim(),
          description: jobForm.description.trim(),
          skills: [
            ...new Set(
              jobForm.skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean)
            ),
          ],
        });

      if (insertError) throw insertError;

      setJobForm(EMPTY_JOB);
      await loadData();

      setMessage("New job published successfully!");
    } catch (err) {
      setError(err.message || "Unable to publish job.");
    } finally {
      setSavingJob(false);
    }
  }

  // UPDATE APPLICATION STATUS
  async function updateStatus(applicationId, newStatus) {
    if (!STATUS_OPTIONS.includes(newStatus)) return;

    setUpdatingId(applicationId);
    setError("");
    setMessage("");

    try {
      const { data, error: updateError } =
        await supabase
          .from("applications")
          .update({ status: newStatus })
          .eq("id", applicationId)
          .select("id, status");

      if (updateError) throw updateError;

      if (!data || data.length !== 1) {
        throw new Error(
          "Application was not updated. Check admin permissions."
        );
      }

      setApplications((previous) =>
        previous.map((app) =>
          app.id === applicationId
            ? { ...app, status: newStatus }
            : app
        )
      );

      setMessage("Application status updated successfully!");
    } catch (err) {
      setError(err.message || "Unable to update status.");
    } finally {
      setUpdatingId(null);
    }
  }

  // DELETE PUBLISHED JOB
  async function deleteJob(job) {
    const applicationCount = applications.filter(
      (app) => app.job_id === job.id
    ).length;

    if (applicationCount > 0) {
      setError(
        "Cannot delete this job because students have already applied."
      );
      setMessage("");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?\n\n` +
      "This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(job.id);
    setError("");
    setMessage("");

    try {
      // Verify there are no applications before deletion.
      const { count, error: countError } =
        await supabase
          .from("applications")
          .select("id", {
            count: "exact",
            head: true,
          })
          .eq("job_id", job.id);

      if (countError) throw countError;

      if (count > 0) {
        throw new Error(
          "This job has student applications and cannot be deleted."
        );
      }

      const { data, error: deleteError } =
        await supabase
          .from("jobs")
          .delete()
          .eq("id", job.id)
          .select("id");

      if (deleteError) throw deleteError;

      if (!data || data.length !== 1) {
        throw new Error(
          "Job deletion failed. Check administrator permissions."
        );
      }

      setJobs((previous) =>
        previous.filter((item) => item.id !== job.id)
      );

      setMessage(`"${job.title}" deleted successfully!`);
    } catch (err) {
      setError(err.message || "Unable to delete job.");
    } finally {
      setDeletingId(null);
    }
  }

  // LOGOUT
  async function logout() {
    const { error: signOutError } =
      await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  // LOADING SCREEN
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-indigo-600">
          Loading CareerTrack Admin...
        </p>
      </main>
    );
  }

  // ACCESS DENIED
  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold">
            Admin Access
          </h1>

          <p className="mt-3 text-red-600">
            {error || "Administrator access required."}
          </p>

          <Link
            href="/dashboard"
            className="mt-5 inline-block font-semibold text-indigo-600"
          >
            Return to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  // DASHBOARD STATISTICS
  const stats = [
    {
      label: "Total Jobs",
      value: jobs.length,
      icon: "💼",
    },
    {
      label: "Applications",
      value: applications.length,
      icon: "📄",
    },
    {
      label: "Shortlisted",
      value: applications.filter(
        (app) => app.status === "Shortlisted"
      ).length,
      icon: "⭐",
    },
    {
      label: "Interviews",
      value: applications.filter(
        (app) => app.status === "Interview"
      ).length,
      icon: "📅",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* HEADER */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">

          <Link
            href="/"
            className="text-2xl font-extrabold"
          >
            Career
            <span className="text-indigo-600">
              Track.
            </span>

            <span className="ml-3 text-sm font-medium text-slate-500">
              Admin
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-4">
            <Link
              href="/dashboard"
              className="font-semibold text-slate-600"
            >
              Student Dashboard
            </Link>

            <Link
              href="/jobs"
              className="font-semibold text-slate-600"
            >
              View Jobs
            </Link>

            

            <button
              onClick={logout}
              className="rounded-xl bg-red-50 px-5 py-2 font-semibold text-red-600"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* DASHBOARD HEADING */}
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl font-extrabold">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-slate-500">
              Manage jobs, internships and student applications.
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Signed in as {user?.email}
            </p>
          </div>

          <button
            onClick={refreshData}
            disabled={refreshing}
            className="rounded-xl border bg-white px-5 py-3 font-semibold hover:bg-slate-100 disabled:opacity-50"
          >
            {refreshing ? "Refreshing..." : "↻ Refresh Data"}
          </button>
        </div>

        {/* ALERTS */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mt-6 rounded-xl bg-green-50 p-4 text-green-700"
          >
            {message}
          </div>
        )}

        {/* STATISTICS */}
        <section className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border bg-white p-6 shadow-sm"
            >
              <div className="text-3xl">
                {stat.icon}
              </div>

              <p className="mt-4 text-sm text-slate-500">
                {stat.label}
              </p>

              <h2 className="mt-2 text-4xl font-extrabold">
                {stat.value}
              </h2>
            </div>
          ))}
        </section>

        {/* ADD NEW JOB */}
        <section className="mt-10 rounded-2xl border bg-white p-7 shadow-sm">

          <h2 className="text-2xl font-bold">   
            Add New Job / Internship
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Publish new opportunities for students.
          </p>

          <form
            onSubmit={createJob}
            className="mt-6 grid gap-5 md:grid-cols-2"
          >

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Job Title
              </label>

              <input
                required
                value={jobForm.title}
                onChange={(e) =>
                  updateField("title", e.target.value)
                }
                placeholder="Frontend Developer Intern"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Company Name
              </label>

              <input
                required
                value={jobForm.company}
                onChange={(e) =>
                  updateField("company", e.target.value)
                }
                placeholder="Demo Technology Company"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Location
              </label>

              <input
                required
                value={jobForm.location}
                onChange={(e) =>
                  updateField("location", e.target.value)
                }
                placeholder="Bengaluru / Remote"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Job Type
              </label>

              <select
                value={jobForm.job_type}
                onChange={(e) =>
                  updateField("job_type", e.target.value)
                }
                className={inputStyle}
              >
                <option value="Internship">
                  Internship
                </option>

                <option value="Full Time">
                  Full Time
                </option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Salary / Stipend
              </label>

              <input
                value={jobForm.salary}
                onChange={(e) =>
                  updateField("salary", e.target.value)
                }
                placeholder="₹15,000/month"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Required Skills
              </label>

              <input
                value={jobForm.skills}
                onChange={(e) =>
                  updateField("skills", e.target.value)
                }
                placeholder="React, JavaScript, HTML, CSS"
                className={inputStyle}
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Job Description
              </label>

              <textarea
                rows={4}
                value={jobForm.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                placeholder="Describe the opportunity..."
                className={inputStyle}
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={savingJob}
                className="rounded-xl bg-indigo-600 px-8 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {savingJob
                  ? "Publishing..."
                  : "+ Publish Job"}
              </button>
            </div>

          </form>
        </section>

        {/* MANAGE APPLICATIONS */}
        <section className="mt-10 rounded-2xl border bg-white p-7 shadow-sm">

          <h2 className="text-2xl font-bold">
            Manage Student Applications
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Review applications and update recruitment status.
          </p>

          {applications.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-6 text-slate-500">
              No student applications found.
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto">

              <table className="w-full min-w-[750px] text-left text-sm">

                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="p-4">Student ID</th>
                    <th className="p-4">Job</th>
                    <th className="p-4">Company</th>
                    <th className="p-4">Applied Date</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id} className="border-b">

                      <td className="p-4 font-mono text-xs">
                        {app.student_id?.slice(0, 8)}...
                      </td>

                      <td className="p-4 font-semibold">
                        {app.jobs?.title || "Unavailable"}
                      </td>

                      <td className="p-4">
                        {app.jobs?.company || "N/A"}
                      </td>

                      <td className="p-4">
                        {new Date(
                          app.applied_at
                        ).toLocaleDateString()}
                      </td>

                      <td className="p-4">
                        <select
                          value={app.status}
                          disabled={updatingId === app.id}
                          onChange={(e) =>
                            updateStatus(
                              app.id,
                              e.target.value
                            )
                          }
                          className="rounded-lg border bg-white px-3 py-2 font-semibold text-indigo-700 disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option
                              key={status}
                              value={status}
                            >
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </section>

        {/* PUBLISHED OPPORTUNITIES */}
        <section className="mt-10 rounded-2xl border bg-white p-7 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                Published Opportunities
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                View and delete published jobs and internships.
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-4 py-2 font-semibold text-indigo-700">
              {jobs.length} Jobs
            </span>
          </div>

          {jobs.length === 0 ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-6 text-slate-500">
              No jobs published yet.
            </p>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">

              {jobs.map((job) => {
                const applicationCount = applications.filter(
                  (app) => app.job_id === job.id
                ).length;

                return (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >

                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                      {job.job_type}
                    </span>

                    <h3 className="mt-4 text-xl font-bold">
                      {job.title}
                    </h3>

                    <p className="mt-2 font-medium text-indigo-600">
                      {job.company}
                    </p>

                    <p className="mt-3 text-sm text-slate-500">
                      📍 {job.location}
                    </p>

                    <p className="mt-2 text-sm font-semibold">
                      {job.salary || "Salary not specified"}
                    </p>

                    <p className="mt-3 text-sm text-slate-500">
                      Applications: {applicationCount}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">

                      
<button
  type="button"
  onClick={() => setSelectedJob(job)}
  className="rounded-xl bg-indigo-50 px-5 py-3 font-semibold text-indigo-700 hover:bg-indigo-100"
>
  View Details
</button>

                      <button
                        type="button"
                        onClick={() => deleteJob(job)}
                        disabled={
                          deletingId === job.id ||
                          applicationCount > 0
                        }
                        title={
                          applicationCount > 0
                            ? "Cannot delete jobs with student applications"
                            : "Delete this job"
                        }
                        className="rounded-xl bg-red-50 px-5 py-3 font-semibold text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {deletingId === job.id
                          ? "Deleting..."
                          : "🗑 Delete Job"}
                      </button>

                    </div>

                    {applicationCount > 0 && (
                      <p className="mt-3 text-xs text-amber-700">
                        This job cannot be deleted because
                        students have already applied.
                      </p>
                    )}

                  </div>
                );
              })}

            </div>
          )}
        </section>

{/* JOB DETAILS POPUP */}
{selectedJob && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    onClick={() => setSelectedJob(null)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-details-title"
      className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-8 shadow-xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-4">
        <h2
          id="job-details-title"
          className="text-2xl font-bold"
        >
          Job Details
        </h2>

        <button
          type="button"
          onClick={() => setSelectedJob(null)}
          aria-label="Close job details"
          className="text-2xl text-slate-500 hover:text-red-600"
        >
          ×
        </button>
      </div>

      <h3 className="mt-6 text-xl font-bold">
        {selectedJob.title}
      </h3>

      <p className="mt-2 font-semibold text-indigo-600">
        {selectedJob.company}
      </p>

      <div className="mt-5 space-y-3 text-sm">
        <p><strong>Location:</strong> {selectedJob.location}</p>
        <p><strong>Job Type:</strong> {selectedJob.job_type}</p>
        <p>
          <strong>Salary / Stipend:</strong>{" "}
          {selectedJob.salary || "Not specified"}
        </p>
      </div>

      <h4 className="mt-6 font-bold">Job Description</h4>
      <p className="mt-2 whitespace-pre-wrap text-slate-600">
        {selectedJob.description || "No description provided."}
      </p>

      <h4 className="mt-6 font-bold">Required Skills</h4>

      <div className="mt-3 flex flex-wrap gap-2">
        {(selectedJob.skills || []).length > 0 ? (
          selectedJob.skills.map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700"
            >
              {skill}
            </span>
          ))
        ) : (
          <p className="text-sm text-slate-500">
            No skills specified.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setSelectedJob(null)}
        className="mt-8 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700"
      >
        Close
      </button>
    </div>
  </div>
)}

        {/* FOOTER */}
        <footer className="py-10 text-center text-sm text-slate-400">
          © 2026 CareerTrack Admin Panel
        </footer>

      </div>
    </main>
  );
}
