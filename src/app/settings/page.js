"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  Settings,
  UserRound,
  ShieldCheck,
  Bell,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  LogOut,
  Monitor,
  BriefcaseBusiness,
  ClipboardList,
  Mail,
  CalendarDays,
  ArrowRight,
  Laptop,
  AlertCircle,
  LayoutDashboard,
} from "lucide-react";

// Reusable toggle switch

function ToggleSwitch({
  enabled,
  onChange,
  label,
  disabled,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={enabled}
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      className={`relative h-7 w-14 shrink-0 rounded-full transition-colors duration-300 disabled:opacity-50 ${
        enabled ? "bg-indigo-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ${
          enabled ? "translate-x-7" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// Reusable password field

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  id,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-slate-600"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          className="w-full rounded-xl border border-slate-200 bg-white py-4 pr-14 pl-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={
            visible ? "Hide password" : "Show password"
          }
          className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
        >
          {visible ? (
            <EyeOff size={21} />
          ) : (
            <Eye size={21} />
          )}
        </button>
      </div>
    </div>
  );
}

// Password strength indicator

function getPasswordStrength(password) {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (!password) {
    return {
      label: "Enter a password",
      width: "0%",
      color: "bg-slate-300",
    };
  }

  if (password.length < 8 || score <= 2) {
    return {
      label: "Weak",
      width: "30%",
      color: "bg-red-500",
    };
  }

  if (score <= 4) {
    return {
      label: "Moderate",
      width: "65%",
      color: "bg-amber-500",
    };
  }

  return {
    label: "Strong",
    width: "100%",
    color: "bg-emerald-500",
  };
}

export default function SettingsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [changingPassword, setChangingPassword] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [applicationAlerts, setApplicationAlerts] =
    useState(true);

  const [jobAlerts, setJobAlerts] =
    useState(true);

  const [density, setDensity] =
    useState("comfortable");

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [passwordError, setPasswordError] =
    useState("");

  const [passwordMessage, setPasswordMessage] =
    useState("");

  const [loadFailed, setLoadFailed] =
    useState(false);

  // LOAD SETTINGS

  useEffect(() => {
    let active = true;

    async function loadSettings() {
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

        const {
          data: settingsData,
          error: settingsError,
        } = await supabase
          .from("student_settings")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        if (settingsError) {
          throw settingsError;
        }

        if (!active) return;

        if (settingsData) {
          setApplicationAlerts(
            settingsData.application_alerts
          );

          setJobAlerts(
            settingsData.job_alerts
          );

          setDensity(
            settingsData.display_density ||
              "comfortable"
          );
        }

      } catch (err) {
        if (active) {
          setLoadFailed(true);

          setError(
            err.message ||
              "Unable to load settings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, [router]);

  // SAVE PREFERENCES

  async function saveSettings() {
    if (!user || saving || loadFailed) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("student_settings")
        .upsert(
          {
            id: user.id,

            application_alerts:
              applicationAlerts,

            job_alerts: jobAlerts,

            display_density: density,

            updated_at:
              new Date().toISOString(),
          },
          {
            onConflict: "id",
          }
        );

      if (error) throw error;

      setMessage(
        "Your preferences have been saved successfully."
      );

    } catch (err) {
      setError(
        err.message || "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  // CHANGE PASSWORD

  async function changePassword(event) {
    event.preventDefault();

    if (changingPassword) return;

    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "Choose a different new password."
      );
      return;
    }

    setChangingPassword(true);

    try {
      const supabase = createClient();

      const { error } =
        await supabase.auth.updateUser({
          password: newPassword,
          current_password: currentPassword,
        });

      if (error) throw error;

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordMessage(
        "Password updated successfully."
      );

    } catch (err) {
      setPasswordError(
        err.message ||
          "Unable to update password."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  // LOGOUT

  async function logout(scope) {
    if (loggingOut) return;

    const confirmed = window.confirm(
      scope === "global"
        ? "Sign out of all devices?"
        : "Sign out of this device?"
    );

    if (!confirmed) return;

    setLoggingOut(true);
    setError("");

    try {
      const supabase = createClient();

      const { error } =
        await supabase.auth.signOut({
          scope: scope,
        });

      if (error) throw error;

      router.replace("/login");
      router.refresh();

    } catch (err) {
      setError(
        err.message || "Unable to sign out."
      );

      setLoggingOut(false);
    }
  }

  // LOADING SCREEN

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 font-semibold text-indigo-600">
            Loading account settings...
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

  const name =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Student";

  const strength =
    getPasswordStrength(newPassword);

  const cardStyle =
    density === "compact"
      ? "rounded-2xl bg-white p-5 shadow-sm"
      : "rounded-3xl bg-white p-7 shadow-sm md:p-8";

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="min-h-screen pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-8 py-6">

          <div>

            <h1 className="text-2xl font-extrabold">
              Settings
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your account and preferences.
            </p>

          </div>

          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-xl bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
          >

            <UserRound size={18} />

            My Profile

          </Link>

        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {/* BANNER */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-indigo-600 to-purple-600 p-8 text-white md:p-10">

            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between gap-6">

              <div>

                <p className="text-sm font-semibold tracking-widest text-indigo-100 uppercase">
                  Account Management
                </p>

                <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                  Your Account Settings
                </h2>

                <p className="mt-4 max-w-xl leading-7 text-indigo-100">
                  Manage your security, notification
                  preferences and personal account
                  settings from one place.
                </p>

              </div>

              <Settings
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
              className="mt-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
            >

              <AlertCircle size={22} />

              {error}

              {loadFailed && (

                <button
                  onClick={() =>
                    window.location.reload()
                  }
                  className="font-bold underline"
                >
                  Retry
                </button>

              )}

            </div>

          )}

          <div
            className={
              density === "compact"
                ? "mt-6 space-y-4"
                : "mt-8 space-y-8"
            }
          >

            {/* ACCOUNT INFORMATION */}

            <section className={cardStyle}>

              <div className="flex items-center gap-4">

                <div className="rounded-2xl bg-indigo-100 p-4 text-indigo-600">

                  <UserRound size={26} />

                </div>

                <div>

                  <h2 className="text-xl font-extrabold">
                    Account Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Your registered account details
                  </p>

                </div>

              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5 rounded-2xl bg-slate-50 p-6">

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-3xl font-extrabold text-white">

                  {name.charAt(0).toUpperCase()}

                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="text-xl font-extrabold break-words">

                    {name}

                  </h3>

                  <p className="mt-2 break-all text-sm text-slate-500">

                    {user.email}

                  </p>

                  {user.email_confirmed_at && (

                    <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-700">

                      <CheckCircle2 size={15} />

                      Verified Account

                    </span>

                  )}

                </div>

                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                >

                  Edit Profile

                  <ArrowRight size={17} />

                </Link>

              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                <div className="rounded-2xl border border-slate-100 p-5">

                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">

                    <UserRound size={18} />

                    Student ID

                  </p>

                  <p className="mt-3 text-sm font-bold break-all">

                    {user.id}

                  </p>

                </div>

                <div className="rounded-2xl border border-slate-100 p-5">

                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">

                    <Mail size={18} />

                    Registered Email

                  </p>

                  <p className="mt-3 text-sm font-bold break-all">

                    {user.email}

                  </p>

                </div>

                <div className="rounded-2xl border border-slate-100 p-5">

                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">

                    <CalendarDays size={18} />

                    Account Created

                  </p>

                  <p className="mt-3 text-sm font-bold">

                    {new Date(
                      user.created_at
                    ).toLocaleDateString("en-IN")}

                  </p>

                </div>

                <div className="rounded-2xl border border-slate-100 p-5">

                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">

                    <Monitor size={18} />

                    Last Login

                  </p>

                  <p className="mt-3 text-sm font-bold">

                    {user.last_sign_in_at
                      ? new Date(
                          user.last_sign_in_at
                        ).toLocaleString("en-IN")
                      : "N/A"}

                  </p>

                </div>

              </div>

            </section>

            {/* PASSWORD MANAGEMENT */}

            <section className={cardStyle}>

              <div className="flex items-center gap-4">

                <div className="rounded-2xl bg-purple-100 p-4 text-purple-600">

                  <ShieldCheck size={27} />

                </div>

                <div>

                  <h2 className="text-xl font-extrabold">
                    Password & Security
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Update your account password.
                  </p>

                </div>

              </div>

              <form
                onSubmit={changePassword}
                className="mt-7 space-y-6"
              >

                <PasswordField
                  id="current-password"
                  label="Current Password"
                  value={currentPassword}
                  onChange={(e) =>
                    setCurrentPassword(e.target.value)
                  }
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />

                <div className="grid gap-6 md:grid-cols-2">

                  <PasswordField
                    id="new-password"
                    label="New Password"
                    value={newPassword}
                    onChange={(e) =>
                      setNewPassword(e.target.value)
                    }
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                  />

                  <PasswordField
                    id="confirm-password"
                    label="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                  />

                </div>

                {/* PASSWORD STRENGTH */}

                {newPassword && (

                  <div>

                    <div className="mb-3 flex justify-between text-sm font-semibold">

                      <span>Password Strength</span>

                      <span>{strength.label}</span>

                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">

                      <div
                        className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                        style={{
                          width: strength.width,
                        }}
                      />

                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      Use a long, unique password.
                      This indicator estimates complexity.
                    </p>

                  </div>

                )}

                {passwordError && (

                  <p
                    role="alert"
                    className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
                  >

                    {passwordError}

                  </p>

                )}

                {passwordMessage && (

                  <p
                    role="status"
                    className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
                  >

                    {passwordMessage}

                  </p>

                )}

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="flex items-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >

                  <LockKeyhole size={19} />

                  {changingPassword
                    ? "Updating Password..."
                    : "Update Password"}

                </button>

              </form>

            </section>

            {/* NOTIFICATION PREFERENCES */}

            <section className={cardStyle}>

              <div className="flex items-center gap-4">

                <div className="rounded-2xl bg-amber-100 p-4 text-amber-600">

                  <Bell size={26} />

                </div>

                <div>

                  <h2 className="text-xl font-extrabold">
                    Notification Preferences
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Choose which in-app alerts you receive.
                  </p>

                </div>

              </div>

              <div className="mt-7 space-y-5">

                {/* APPLICATION ALERTS */}

                <div className="flex items-center justify-between gap-5 rounded-2xl border border-slate-100 bg-slate-50 p-5">

                  <div className="flex items-center gap-4">

                    <div className="hidden rounded-xl bg-indigo-100 p-3 text-indigo-600 sm:block">

                      <ClipboardList size={23} />

                    </div>

                    <div>

                      <h3 className="font-bold">
                        Application Updates
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">

                        Receive application submission,
                        shortlisting, interview and
                        selection updates.

                      </p>

                    </div>

                  </div>

                  <ToggleSwitch
                    label="Application notifications"
                    enabled={applicationAlerts}
                    disabled={saving || loadFailed}
                    onChange={(value) => {
                      setApplicationAlerts(value);
                      setMessage("");
                    }}
                  />

                </div>

                {/* JOB ALERTS */}

                <div className="flex items-center justify-between gap-5 rounded-2xl border border-slate-100 bg-slate-50 p-5">

                  <div className="flex items-center gap-4">

                    <div className="hidden rounded-xl bg-purple-100 p-3 text-purple-600 sm:block">

                      <BriefcaseBusiness size={23} />

                    </div>

                    <div>

                      <h3 className="font-bold">
                        New Job Alerts
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">

                        Receive alerts when administrators
                        publish new jobs or internships.

                      </p>

                    </div>

                  </div>

                  <ToggleSwitch
                    label="New job notifications"
                    enabled={jobAlerts}
                    disabled={saving || loadFailed}
                    onChange={(value) => {
                      setJobAlerts(value);
                      setMessage("");
                    }}
                  />

                </div>

              </div>

            </section>

            {/* APPEARANCE */}

            <section className={cardStyle}>

              <div className="flex items-center gap-4">

                <div className="rounded-2xl bg-blue-100 p-4 text-blue-600">

                  <LayoutDashboard size={26} />

                </div>

                <div>

                  <h2 className="text-xl font-extrabold">
                    Display Preferences
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Customize spacing on your Settings page.
                  </p>

                </div>

              </div>

              <div className="mt-7 grid gap-5 md:grid-cols-2">

                {[
                  {
                    id: "comfortable",
                    title: "Comfortable",
                    description:
                      "More spacing and larger sections.",
                  },
                  {
                    id: "compact",
                    title: "Compact",
                    description:
                      "Reduced spacing to display more information.",
                  },
                ].map((option) => (

                  <button
                    key={option.id}
                    type="button"
                    disabled={saving || loadFailed}
                    aria-pressed={density === option.id}
                    onClick={() => {
                      setDensity(option.id);
                      setMessage("");
                    }}
                    className={`rounded-2xl border-2 p-6 text-left transition ${
                      density === option.id
                        ? "border-indigo-600 bg-indigo-50"
                        : "border-slate-100 bg-white"
                    }`}
                  >

                    <div className="flex items-center justify-between">

                      <Monitor
                        size={30}
                        className="text-indigo-600"
                      />

                      {density === option.id && (

                        <CheckCircle2
                          size={24}
                          className="text-indigo-600"
                        />

                      )}

                    </div>

                    <h3 className="mt-4 font-bold">

                      {option.title}

                    </h3>

                    <p className="mt-2 text-sm text-slate-500">

                      {option.description}

                    </p>

                  </button>

                ))}

              </div>

            </section>

            {/* SAVE SETTINGS */}

            <section className={cardStyle}>

              {message && (

                <div
                  role="status"
                  className="mb-5 flex items-center gap-3 rounded-xl bg-emerald-100 p-4 text-sm font-semibold text-emerald-700"
                >

                  <CheckCircle2 size={21} />

                  {message}

                </div>

              )}

              <div className="flex flex-wrap items-center justify-between gap-5">

                <div>

                  <h3 className="font-bold">
                    Save Your Preferences
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Save notification and display preferences
                    to your CareerTrack account.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={saveSettings}
                  disabled={saving || loadFailed}
                  className="flex items-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-50"
                >

                  <Save size={19} />

                  {saving
                    ? "Saving..."
                    : "Save Preferences"}

                </button>

              </div>

            </section>

            {/* SESSION MANAGEMENT */}

            <section className={cardStyle}>

              <div className="flex items-center gap-4">

                <div className="rounded-2xl bg-red-100 p-4 text-red-600">

                  <Laptop size={26} />

                </div>

                <div>

                  <h2 className="text-xl font-extrabold">
                    Session Management
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage your active login sessions.
                  </p>

                </div>

              </div>

              <div className="mt-7 space-y-5">

                <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-slate-100 bg-slate-50 p-5">

                  <div>

                    <h3 className="font-bold">
                      Sign Out
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      End your current login session.
                    </p>

                  </div>

                  <button
                    onClick={() => logout("local")}
                    disabled={loggingOut}
                    className="flex items-center gap-2 rounded-xl bg-red-100 px-5 py-3 font-bold text-red-600 hover:bg-red-200 disabled:opacity-50"
                  >

                    <LogOut size={19} />

                    Sign Out

                  </button>

                </div>

                <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-red-100 bg-red-50 p-5">

                  <div>

                    <h3 className="font-bold text-red-700">
                      Sign Out of All Devices
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      End your account sessions across devices.
                    </p>

                  </div>

                  <button
                    onClick={() => logout("global")}
                    disabled={loggingOut}
                    className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50"
                  >

                    <LogOut size={19} />

                    Logout All

                  </button>

                </div>

              </div>

            </section>

          </div>

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
            © 2026 CareerTrack. All rights reserved.
          </footer>

        </div>

      </main>

    </div>
  );
}