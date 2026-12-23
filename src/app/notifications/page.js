"use client";

import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";

import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  XCircle,
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  Star,
  Trash2,
  RefreshCw,
  ArrowRight,
  MailOpen,
  Clock,
  Search,
  ClipboardList,
} from "lucide-react";

// Notification appearance

const notificationStyles = {
  applied: {
    icon: ClipboardList,
    background: "bg-blue-100",
    color: "text-blue-600",
    label: "Application",
  },

  shortlisted: {
    icon: Star,
    background: "bg-amber-100",
    color: "text-amber-600",
    label: "Shortlisted",
  },

  interview: {
    icon: CalendarDays,
    background: "bg-purple-100",
    color: "text-purple-600",
    label: "Interview",
  },

  selected: {
    icon: Trophy,
    background: "bg-emerald-100",
    color: "text-emerald-600",
    label: "Selected",
  },

  rejected: {
    icon: XCircle,
    background: "bg-red-100",
    color: "text-red-600",
    label: "Status Update",
  },

  new_job: {
    icon: BriefcaseBusiness,
    background: "bg-cyan-100",
    color: "text-cyan-600",
    label: "New Opportunity",
  },

  general: {
    icon: Bell,
    background: "bg-indigo-100",
    color: "text-indigo-600",
    label: "General",
  },
};

// Format notification time

function formatTime(date) {
  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) {
    return "Unknown date";
  }

  const difference = Math.max(
    0,
    Date.now() - notificationDate.getTime()
  );

  const minutes = Math.floor(
    difference / 60000
  );

  const hours = Math.floor(
    minutes / 60
  );

  const days = Math.floor(
    hours / 24
  );

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return notificationDate.toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

export default function NotificationsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [notifications, setNotifications] =
    useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [busy, setBusy] = useState(false);

  const [filter, setFilter] = useState("All");

  const [search, setSearch] = useState("");

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const requestNumber = useRef(0);

  const mutationInProgress = useRef(false);

  // FETCH NOTIFICATIONS

  const loadNotifications = useCallback(
    async (studentId, showRefresh = false) => {
      if (mutationInProgress.current) return;

      const request = ++requestNumber.current;

      if (showRefresh) {
        setRefreshing(true);
      }

      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("student_id", studentId)
          .order("created_at", {
            ascending: false,
          });

        if (error) throw error;

        if (request === requestNumber.current) {
          setNotifications(data || []);
          setError("");
        }

      } catch (err) {
        if (request === requestNumber.current) {
          setError(
            err.message ||
              "Unable to load notifications."
          );
        }
      } finally {
        if (request === requestNumber.current) {
          setRefreshing(false);
        }
      }
    },
    []
  );

  // AUTHENTICATION AND AUTO REFRESH

  useEffect(() => {
    let active = true;
    let timer;

    async function initialize() {
      try {
        const supabase = createClient();

        const { data, error: authError } =
          await supabase.auth.getUser();

        if (authError || !data.user) {
          router.replace("/login");
          return;
        }

        if (!active) return;

        setUser(data.user);

        await loadNotifications(data.user.id);

        if (!active) return;

        // Check for new notifications every 30 seconds

        timer = setInterval(() => {
          if (
            document.visibilityState === "visible"
          ) {
            loadNotifications(data.user.id);
          }
        }, 30000);

      } catch (err) {
        if (active) {
          setError(
            err.message ||
              "Unable to initialize notifications."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
      requestNumber.current += 1;
      clearInterval(timer);
    };
  }, [router, loadNotifications]);

  // UPDATE NOTIFICATION

  async function updateNotification(id, action) {
    if (!user || mutationInProgress.current) {
      return;
    }

    if (action === "delete") {
      const confirmed = window.confirm(
        "Delete this notification?"
      );

      if (!confirmed) return;
    }

    mutationInProgress.current = true;

    requestNumber.current += 1;

    setRefreshing(false);
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      if (action === "delete") {

        const { error } = await supabase
          .from("notifications")
          .delete()
          .eq("id", id)
          .eq("student_id", user.id);

        if (error) throw error;

        setNotifications((previous) =>
          previous.filter(
            (item) => item.id !== id
          )
        );

        setMessage(
          "Notification deleted successfully."
        );

      } else {

        const readStatus = action === "read";

        const { error } = await supabase
          .from("notifications")
          .update({
            is_read: readStatus,
          })
          .eq("id", id)
          .eq("student_id", user.id);

        if (error) throw error;

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === id
              ? {
                  ...item,
                  is_read: readStatus,
                }
              : item
          )
        );

        setMessage(
          readStatus
            ? "Notification marked as read."
            : "Notification marked as unread."
        );
      }

    } catch (err) {
      setError(
        err.message ||
          "Unable to update notification."
      );
    } finally {
      mutationInProgress.current = false;
      setBusy(false);
    }
  }

  // MARK ALL AS READ

  async function markAllRead() {
    if (!user || mutationInProgress.current) {
      return;
    }

    mutationInProgress.current = true;

    requestNumber.current += 1;

    setRefreshing(false);
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("notifications")
        .update({
          is_read: true,
        })
        .eq("student_id", user.id)
        .eq("is_read", false);

      if (error) throw error;

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
        }))
      );

      setMessage(
        "All notifications marked as read."
      );

    } catch (err) {
      setError(
        err.message ||
          "Unable to update notifications."
      );
    } finally {
      mutationInProgress.current = false;
      setBusy(false);
    }
  }

  // LOADING SCREEN

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 font-semibold text-indigo-600">
            Loading notifications...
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

  // NOTIFICATION STATISTICS

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const readCount = notifications.filter(
    (item) => item.is_read
  ).length;

  const jobAlerts = notifications.filter(
    (item) => item.type === "new_job"
  ).length;

  const stats = [
    {
      title: "Total Notifications",
      value: notifications.length,
      icon: Bell,
      bg: "bg-indigo-100",
      color: "text-indigo-600",
      filter: "All",
    },
    {
      title: "Unread",
      value: unreadCount,
      icon: BellRing,
      bg: "bg-red-100",
      color: "text-red-600",
      filter: "Unread",
    },
    {
      title: "Read",
      value: readCount,
      icon: MailOpen,
      bg: "bg-emerald-100",
      color: "text-emerald-600",
      filter: "Read",
    },
    {
      title: "Job Alerts",
      value: jobAlerts,
      icon: BriefcaseBusiness,
      bg: "bg-purple-100",
      color: "text-purple-600",
      filter: "Jobs",
    },
  ];

  // SEARCH AND FILTER

  const filteredNotifications =
    notifications.filter((item) => {

      const text =
        `${item.title} ${item.message}`
          .toLowerCase();

      const matchesSearch = text.includes(
        search.trim().toLowerCase()
      );

      let matchesFilter = true;

      if (filter === "Unread") {
        matchesFilter = !item.is_read;
      }

      if (filter === "Read") {
        matchesFilter = item.is_read;
      }

      if (filter === "Jobs") {
        matchesFilter = item.type === "new_job";
      }

      if (filter === "Applications") {
        matchesFilter = [
          "applied",
          "shortlisted",
          "interview",
          "selected",
          "rejected",
          "general",
        ].includes(item.type);
      }

      return matchesSearch && matchesFilter;
    });

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="min-h-screen pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-6 md:px-8">

          <div>

            <h1 className="flex items-center gap-3 text-2xl font-extrabold">

              Notifications

              {unreadCount > 0 && (

                <span className="rounded-full bg-red-500 px-3 py-1 text-sm font-bold text-white">

                  {unreadCount}

                </span>

              )}

            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Stay updated with your career activities.
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={() =>
                loadNotifications(user.id, true)
              }
              disabled={refreshing || busy}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            >

              <RefreshCw
                size={18}
                className={
                  refreshing ? "animate-spin" : ""
                }
              />

              Refresh

            </button>

            <button
              onClick={markAllRead}
              disabled={
                busy || unreadCount === 0
              }
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40"
            >

              <CheckCheck size={19} />

              Mark All as Read

            </button>

          </div>

        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {/* BANNER */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white md:p-10">

            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between gap-6">

              <div>

                <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                  Notification Center
                </p>

                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                  Stay Informed
                </h2>

                <p className="mt-4 max-w-xl leading-7 text-indigo-100">

                  Track application updates, interview
                  progress, recruitment decisions and
                  newly published opportunities.

                </p>

                <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/20 px-5 py-3 font-semibold">

                  <BellRing size={19} />

                  {unreadCount} unread notifications

                </div>

              </div>

              <BellRing
                size={110}
                strokeWidth={1.3}
                className="hidden shrink-0 md:block"
              />

            </div>

          </section>

          {/* STATISTICS */}

          <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((stat) => {

              const Icon = stat.icon;

              return (

                <button
                  key={stat.title}
                  onClick={() =>
                    setFilter(stat.filter)
                  }
                  aria-pressed={
                    filter === stat.filter
                  }
                  className={`rounded-2xl border-2 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                    filter === stat.filter
                      ? "border-indigo-500"
                      : "border-transparent"
                  }`}
                >

                  <div className="flex items-center justify-between gap-3">

                    <div>

                      <p className="text-sm font-semibold text-slate-500">
                        {stat.title}
                      </p>

                      <h3 className="mt-3 text-4xl font-extrabold">

                        {stat.value}

                      </h3>

                    </div>

                    <div
                      className={`rounded-2xl p-4 ${stat.bg}`}
                    >

                      <Icon
                        size={26}
                        className={stat.color}
                      />

                    </div>

                  </div>

                </button>

              );
            })}

          </section>

          {/* ERROR MESSAGE */}

          {error && (

            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
            >

              {error}

            </div>

          )}

          {/* SUCCESS MESSAGE */}

          {message && (

            <div
              role="status"
              className="mt-6 flex items-center gap-3 rounded-xl bg-emerald-100 p-5 font-semibold text-emerald-700"
            >

              <CheckCircle2 size={21} />

              {message}

            </div>

          )}

          {/* SEARCH */}

          <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">

            <div className="relative">

              <Search
                size={20}
                className="absolute top-4 left-4 text-slate-400"
              />

              <input
                type="text"
                aria-label="Search notifications"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search notifications..."
                className="w-full rounded-xl border border-slate-200 py-4 pr-4 pl-12 outline-none focus:border-indigo-500"
              />

            </div>

            {/* FILTER TABS */}

            <div className="mt-6 flex flex-wrap gap-3">

              {[
                "All",
                "Unread",
                "Read",
                "Applications",
                "Jobs",
              ].map((item) => (

                <button
                  key={item}
                  onClick={() =>
                    setFilter(item)
                  }
                  aria-pressed={filter === item}
                  className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
                    filter === item
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-indigo-50"
                  }`}
                >

                  {item}

                </button>

              ))}

            </div>

          </section>

          {/* NOTIFICATION LIST */}

          <section className="mt-8">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

              <h2 className="text-xl font-extrabold">
                Notification History
              </h2>

              <span className="text-sm text-slate-500">

                {filteredNotifications.length} results

              </span>

            </div>

            <div className="space-y-5">

              {filteredNotifications.map(
                (notification) => {

                  const style =
                    notificationStyles[
                      notification.type
                    ] ||
                    notificationStyles.general;

                  const Icon = style.icon;

                  return (

                    <article
                      key={notification.id}
                      className={`rounded-3xl border p-6 shadow-sm transition hover:shadow-md ${
                        notification.is_read
                          ? "border-slate-100 bg-white"
                          : "border-indigo-200 bg-indigo-50/60"
                      }`}
                    >

                      <div className="flex items-start gap-5">

                        <div
                          className={`shrink-0 rounded-2xl p-4 ${style.background}`}
                        >

                          <Icon
                            size={27}
                            className={style.color}
                          />

                        </div>

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-center justify-between gap-3">

                            <div className="flex items-center gap-3">

                              <h3 className="text-lg font-extrabold">

                                {notification.title}

                              </h3>

                              {!notification.is_read && (

                                <span
                                  aria-label="Unread"
                                  className="h-3 w-3 shrink-0 rounded-full bg-indigo-600"
                                />

                              )}

                            </div>

                            <span className="flex items-center gap-2 text-xs font-medium text-slate-500">

                              <Clock size={15} />

                              {formatTime(
                                notification.created_at
                              )}

                            </span>

                          </div>

                          <p className="mt-3 text-sm leading-7 break-words text-slate-600">

                            {notification.message}

                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-3">

                            <span
                              className={`rounded-full px-4 py-2 text-xs font-bold ${style.background} ${style.color}`}
                            >

                              {style.label}

                            </span>

                            {!notification.is_read && (

                              <span className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white">

                                New

                              </span>

                            )}

                          </div>

                          {/* ACTION BUTTONS */}

                          <div className="mt-6 flex flex-wrap items-center gap-3">

                            <Link
                              href={
                                notification.type ===
                                "new_job"
                                  ? "/jobs"
                                  : "/applications"
                              }
                              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-indigo-700"
                            >

                              {notification.type ===
                              "new_job"
                                ? "Explore Jobs"
                                : "View Applications"}

                              <ArrowRight size={16} />

                            </Link>

                            <button
                              disabled={busy}
                              onClick={() =>
                                updateNotification(
                                  notification.id,
                                  notification.is_read
                                    ? "unread"
                                    : "read"
                                )
                              }
                              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                            >

                              <CheckCheck size={16} />

                              {notification.is_read
                                ? "Mark as Unread"
                                : "Mark as Read"}

                            </button>

                            <button
                              disabled={busy}
                              onClick={() =>
                                updateNotification(
                                  notification.id,
                                  "delete"
                                )
                              }
                              className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >

                              <Trash2 size={16} />

                              Delete

                            </button>

                          </div>

                        </div>

                      </div>

                    </article>

                  );
                }
              )}

            </div>

          </section>

          {/* EMPTY STATE */}

          {!error &&
            filteredNotifications.length === 0 && (

              <section className="mt-8 rounded-3xl bg-white p-12 text-center shadow-sm">

                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-100">

                  <Bell
                    size={45}
                    className="text-indigo-600"
                  />

                </div>

                <h2 className="mt-6 text-2xl font-extrabold">

                  {notifications.length === 0
                    ? "No Notifications Yet"
                    : "No Matching Notifications"}

                </h2>

                <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-500">

                  {notifications.length === 0
                    ? "New opportunities and application updates will appear here."
                    : "Try another search or notification filter."}

                </p>

                <Link
                  href="/jobs"
                  className="mt-7 inline-flex items-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white transition hover:bg-indigo-700"
                >

                  Explore Opportunities

                  <ArrowRight size={19} />

                </Link>

              </section>

          )}

          <p className="mt-8 text-center text-xs text-slate-400">

            Notifications refresh every 30 seconds
            while this page is visible.

          </p>

          <footer className="mt-10 border-t border-slate-200 py-6 text-center text-sm text-slate-400">

            © 2026 CareerTrack. All rights reserved.

          </footer>

        </div>

      </main>

    </div>
  );
}