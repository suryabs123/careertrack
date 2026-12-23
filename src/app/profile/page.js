"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/client";

import {
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  FolderOpen,
  Globe,
  Mail,
  MapPin,
  Phone,
  Pencil,
  Save,
  X,
  CheckCircle2,
  Target,
  BookOpen,
  ExternalLink,
} from "lucide-react";

const emptyProfile = {
  full_name: "",
  phone: "",
  location: "",
  headline: "",
  about: "",
  college: "",
  university: "",
  degree: "",
  specialization: "",
  graduation_year: "",
  cgpa: "",
  skills: "",
  experience: "",
  projects: "",
  linkedin: "",
  github: "",
  portfolio: "",
};

// Reusable input component

function ProfileField({
  label,
  name,
  value,
  onChange,
  editing,
  placeholder,
  type = "text",
  required = false,
  ...props
}) {
  return (
    <div className="min-w-0">

      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-600"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        disabled={!editing}
        required={required}
        placeholder={
          editing ? placeholder : "Not provided"
        }
        {...props}
        className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-700"
      />

    </div>
  );
}

// Reusable textarea component

function ProfileTextArea({
  label,
  name,
  value,
  onChange,
  editing,
  placeholder,
  rows = 5,
}) {
  return (
    <div>

      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-600"
      >
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value ?? ""}
        onChange={onChange}
        disabled={!editing}
        maxLength={5000}
        placeholder={
          editing ? placeholder : "Not provided"
        }
        className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-700"
      />

    </div>
  );
}

// Reusable section heading

function SectionHeading({
  icon: Icon,
  title,
  description,
  color,
}) {
  return (
    <div className="mb-7 flex items-center gap-4">

      <div
        className={`shrink-0 rounded-2xl p-4 ${color}`}
      >
        <Icon size={25} />
      </div>

      <div>
        <h2 className="text-xl font-extrabold">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

    </div>
  );
}

// Convert skills into unique tags

function parseSkills(value) {
  const unique = new Map();

  String(value || "")
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean)
    .forEach((skill) => {
      unique.set(skill.toLowerCase(), skill);
    });

  return [...unique.values()];
}

// Validate professional links

function isValidLink(value) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [profile, setProfile] =
    useState(emptyProfile);

  const [originalProfile, setOriginalProfile] =
    useState(emptyProfile);

  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [loadFailed, setLoadFailed] =
    useState(false);

  // LOAD STUDENT PROFILE

  useEffect(() => {
    let active = true;

    async function loadProfile() {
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
          data: profileData,
          error: profileError,
        } = await supabase
          .from("student_profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        if (!active) return;

        const loadedProfile = {
          ...emptyProfile,
        };

        Object.keys(emptyProfile).forEach(
          (key) => {
            loadedProfile[key] =
              profileData?.[key] ?? "";
          }
        );

        loadedProfile.full_name =
          profileData?.full_name ||
          data.user.user_metadata?.full_name ||
          "";

        loadedProfile.skills =
          Array.isArray(profileData?.skills)
            ? profileData.skills.join(", ")
            : "";

        setProfile(loadedProfile);

        setOriginalProfile(loadedProfile);

        // First-time users can enter details

        if (!profileData) {
          setEditing(true);
        }

      } catch (err) {
        if (active) {
          setLoadFailed(true);

          setError(
            err.message ||
              "Unable to load student profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };

  }, [router]);

  // HANDLE INPUT CHANGES

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  }

  // CANCEL EDITING

  function cancelEditing() {
    setProfile(originalProfile);
    setEditing(false);
    setError("");
    setMessage("");
  }

  // SAVE PROFILE

  async function saveProfile(event) {
    event.preventDefault();

    if (!user || saving || loadFailed) return;

    setError("");
    setMessage("");

    if (!profile.full_name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (
      profile.phone &&
      !/^[0-9+\s()-]{7,20}$/.test(profile.phone)
    ) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (
      profile.cgpa !== "" &&
      (
        Number(profile.cgpa) < 0 ||
        Number(profile.cgpa) > 10 ||
        !Number.isFinite(Number(profile.cgpa))
      )
    ) {
      setError("CGPA must be between 0 and 10.");
      return;
    }

    const links = [
      profile.linkedin,
      profile.github,
      profile.portfolio,
    ];

    for (const link of links) {
      if (
        link.trim() &&
        !isValidLink(link.trim())
      ) {
        setError(
          "Please enter professional links starting with https://"
        );
        return;
      }
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const updatedProfile = {
        id: user.id,

        full_name: profile.full_name.trim(),

        phone: profile.phone.trim(),

        location: profile.location.trim(),

        headline: profile.headline.trim(),

        about: profile.about.trim(),

        college: profile.college.trim(),

        university: profile.university.trim(),

        degree: profile.degree.trim(),

        specialization:
          profile.specialization.trim(),

        graduation_year: String(
          profile.graduation_year
        ).trim(),

        cgpa:
          profile.cgpa === ""
            ? null
            : Number(profile.cgpa),

        skills: parseSkills(profile.skills),

        experience: profile.experience.trim(),

        projects: profile.projects.trim(),

        linkedin: profile.linkedin.trim(),

        github: profile.github.trim(),

        portfolio: profile.portfolio.trim(),

        updated_at: new Date().toISOString(),
      };

      const { error: saveError } = await supabase
        .from("student_profiles")
        .upsert(updatedProfile, {
          onConflict: "id",
        });

      if (saveError) throw saveError;

      const savedProfile = {
        ...profile,
        full_name: updatedProfile.full_name,
        skills: updatedProfile.skills.join(", "),
      };

      setProfile(savedProfile);
      setOriginalProfile(savedProfile);

      setEditing(false);

      // Synchronize name with authentication metadata

      if (
        updatedProfile.full_name !==
        user.user_metadata?.full_name
      ) {
        const {
          data: updatedUser,
          error: nameError,
        } = await supabase.auth.updateUser({
          data: {
            full_name: updatedProfile.full_name,
          },
        });

        if (nameError) {
          setError(
            "Profile saved, but the dashboard name could not be synchronized."
          );
          return;
        }

        if (updatedUser.user) {
          setUser(updatedUser.user);
        }
      }

      setMessage("Profile saved successfully!");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    } catch (err) {
      setError(
        err.message || "Unable to save profile."
      );
    } finally {
      setSaving(false);
    }
  }

  // LOADING SCREEN

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="mt-5 font-semibold text-indigo-600">
            Loading your profile...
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

  // PROFILE COMPLETION ALGORITHM

  const completionFields = [
    profile.full_name,
    profile.phone,
    profile.location,
    profile.headline,
    profile.about,
    profile.college,
    profile.university,
    profile.degree,
    profile.specialization,
    profile.graduation_year,
    profile.cgpa,
    parseSkills(profile.skills).join(","),
    profile.projects,
  ];

  const completedFields = completionFields.filter(
    (field) =>
      field !== null &&
      field !== undefined &&
      String(field).trim() !== ""
  ).length;

  const completion = Math.round(
    (completedFields / completionFields.length) *
      100
  );

  const skillsList = parseSkills(profile.skills);

  const initials = (
    profile.full_name.trim() ||
    user.email ||
    "Student"
  )
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const fieldProps = {
    editing: editing && !saving,
    onChange: handleChange,
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">

      <Sidebar user={user} />

      <main className="min-h-screen pt-20 lg:ml-72 lg:pt-0">

        {/* HEADER */}

        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-8 py-6">

          <div>

            <h1 className="text-2xl font-extrabold">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your personal and professional details.
            </p>

          </div>

          {!editing && !loadFailed && (

            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-indigo-700"
            >

              <Pencil size={18} />

              Edit Profile

            </button>

          )}

        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {/* PROFILE BANNER */}

          <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">

            <div className="relative h-40 overflow-hidden bg-linear-to-r from-indigo-600 via-purple-600 to-purple-500">

              <div className="absolute -top-24 -right-10 h-72 w-72 rounded-full bg-white/10" />

              <div className="absolute top-12 right-44 h-48 w-48 rounded-full bg-white/10" />

              <div className="relative flex items-center gap-3 p-7 text-white">

                <GraduationCap size={30} />

                <span className="font-bold tracking-wider">
                  STUDENT PROFILE
                </span>

              </div>

            </div>

            <div className="px-7 pb-8 md:px-10">

              <div className="relative -mt-14 flex h-28 w-28 items-center justify-center rounded-full border-[6px] border-white bg-linear-to-br from-indigo-500 to-purple-600 text-4xl font-extrabold text-white shadow-xl">

                {initials}

              </div>

              <div className="mt-5 flex flex-wrap items-start justify-between gap-6">

                <div className="min-w-0">

                  <h2 className="text-3xl font-extrabold break-words">

                    {profile.full_name || "Student"}

                  </h2>

                  <p className="mt-3 font-semibold text-indigo-600">

                    {profile.headline ||
                      "Add your professional headline"}

                  </p>

                  <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-500">

                    <span className="flex items-center gap-2 break-all">

                      <Mail size={17} />

                      {user.email}

                    </span>

                    {profile.location && (

                      <span className="flex items-center gap-2">

                        <MapPin size={17} />

                        {profile.location}

                      </span>

                    )}

                    {profile.phone && (

                      <span className="flex items-center gap-2">

                        <Phone size={17} />

                        {profile.phone}

                      </span>

                    )}

                  </div>

                </div>

                <div className="rounded-2xl bg-indigo-50 px-6 py-5 text-center">

                  <p className="text-sm font-semibold text-indigo-600">
                    Profile Completion
                  </p>

                  <h3 className="mt-2 text-4xl font-extrabold text-indigo-700">

                    {completion}%

                  </h3>

                </div>

              </div>

            </div>

          </section>

          {/* SUCCESS MESSAGE */}

          {message && (

            <div
              role="status"
              className="mt-6 flex items-center gap-3 rounded-xl bg-emerald-100 p-5 font-semibold text-emerald-700"
            >

              <CheckCircle2 size={22} />

              {message}

            </div>

          )}

          {/* ERROR MESSAGE */}

          {error && (

            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
            >

              {error}

              {loadFailed && (

                <button
                  onClick={() =>
                    window.location.reload()
                  }
                  className="ml-4 font-bold underline"
                >
                  Retry
                </button>

              )}

            </div>

          )}

          {/* COMPLETION PROGRESS BAR */}

          <section className="mt-7 rounded-3xl bg-white p-7 shadow-sm">

            <div className="flex items-center justify-between gap-4">

              <h2 className="flex items-center gap-3 text-lg font-bold">

                <Target
                  size={23}
                  className="text-indigo-600"
                />

                Profile Strength

              </h2>

              <span className="font-extrabold text-indigo-600">

                {completion}%

              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Profile completion"
              aria-valuenow={completion}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-5 h-4 overflow-hidden rounded-full bg-slate-100"
            >

              <div
                className="h-full rounded-full bg-linear-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                style={{
                  width: `${completion}%`,
                }}
              />

            </div>

            <p className="mt-4 text-sm text-slate-500">

              {completedFields} of{" "}
              {completionFields.length} core profile
              fields completed.

            </p>

          </section>

          {/* PROFILE FORM */}

          <form
            onSubmit={saveProfile}
            className="mt-7 space-y-7"
          >

            {/* PERSONAL INFORMATION */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm md:p-8">

              <SectionHeading
                icon={UserRound}
                title="Personal Information"
                description="Your basic contact information"
                color="bg-indigo-100 text-indigo-600"
              />

              <div className="grid gap-6 md:grid-cols-2">

                <ProfileField
                  label="Full Name"
                  name="full_name"
                  value={profile.full_name}
                  placeholder="Enter your full name"
                  required
                  maxLength={100}
                  {...fieldProps}
                />

                <ProfileField
                  label="Email Address"
                  name="email"
                  value={user.email}
                  editing={false}
                  type="email"
                />

                <ProfileField
                  label="Phone Number"
                  name="phone"
                  value={profile.phone}
                  placeholder="Enter your phone number"
                  type="tel"
                  maxLength={20}
                  {...fieldProps}
                />

                <ProfileField
                  label="Location"
                  name="location"
                  value={profile.location}
                  placeholder="Bengaluru, Karnataka"
                  {...fieldProps}
                />

              </div>

              <div className="mt-6">

                <ProfileField
                  label="Professional Headline"
                  name="headline"
                  value={profile.headline}
                  placeholder="M.Tech CSE Student | Frontend Developer"
                  maxLength={150}
                  {...fieldProps}
                />

              </div>

              <div className="mt-6">

                <ProfileTextArea
                  label="About Me"
                  name="about"
                  value={profile.about}
                  placeholder="Write about your interests, skills and career objectives..."
                  {...fieldProps}
                />

              </div>

            </section>

            {/* EDUCATION */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm md:p-8">

              <SectionHeading
                icon={GraduationCap}
                title="Education Details"
                description="Your academic qualifications"
                color="bg-purple-100 text-purple-600"
              />

              <div className="grid gap-6 md:grid-cols-2">

                <ProfileField
                  label="College Name"
                  name="college"
                  value={profile.college}
                  placeholder="Enter your college name"
                  {...fieldProps}
                />

                <ProfileField
                  label="University"
                  name="university"
                  value={profile.university}
                  placeholder="Enter your university name"
                  {...fieldProps}
                />

                <ProfileField
                  label="Degree"
                  name="degree"
                  value={profile.degree}
                  placeholder="M.Tech"
                  {...fieldProps}
                />

                <ProfileField
                  label="Specialization"
                  name="specialization"
                  value={profile.specialization}
                  placeholder="Computer Science and Engineering"
                  {...fieldProps}
                />

                <ProfileField
                  label="Graduation Year"
                  name="graduation_year"
                  value={profile.graduation_year}
                  type="number"
                  min="1950"
                  max="2100"
                  placeholder="2027"
                  {...fieldProps}
                />

                <ProfileField
                  label="CGPA (Out of 10)"
                  name="cgpa"
                  value={profile.cgpa}
                  type="number"
                  min="0"
                  max="10"
                  step="0.01"
                  placeholder="Enter your CGPA"
                  {...fieldProps}
                />

              </div>

            </section>

            {/* TECHNICAL SKILLS */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm md:p-8">

              <SectionHeading
                icon={Code2}
                title="Technical Skills"
                description="Add your programming languages, frameworks and tools"
                color="bg-blue-100 text-blue-600"
              />

              {editing && (

                <ProfileTextArea
                  label="Your Skills"
                  name="skills"
                  value={profile.skills}
                  placeholder="Python, JavaScript, React, HTML, CSS, SQL..."
                  rows={3}
                  {...fieldProps}
                />

              )}

              <p className="mt-3 text-sm text-slate-500">

                {editing
                  ? "Separate each skill using a comma."
                  : `${skillsList.length} technical skills added`}

              </p>

              <div className="mt-5 flex flex-wrap gap-3">

                {skillsList.map((skill) => (

                  <span
                    key={skill}
                    className="rounded-xl border border-indigo-100 bg-indigo-50 px-5 py-3 text-sm font-semibold text-indigo-700"
                  >

                    {skill}

                  </span>

                ))}

              </div>

            </section>

            {/* EXPERIENCE */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm md:p-8">

              <SectionHeading
                icon={BriefcaseBusiness}
                title="Work Experience"
                description="Internships and professional experience"
                color="bg-amber-100 text-amber-600"
              />

              <ProfileTextArea
                label="Experience Details"
                name="experience"
                value={profile.experience}
                placeholder="Describe your role, responsibilities and practical learning..."
                rows={6}
                {...fieldProps}
              />

            </section>

            {/* PROJECTS */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm md:p-8">

              <SectionHeading
                icon={FolderOpen}
                title="Academic Projects"
                description="Showcase your practical development work"
                color="bg-emerald-100 text-emerald-600"
              />

              <ProfileTextArea
                label="Project Details"
                name="projects"
                value={profile.projects}
                placeholder="Enter project title, technologies, features and your contribution..."
                rows={6}
                {...fieldProps}
              />

            </section>

            {/* PROFESSIONAL LINKS */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm md:p-8">

              <SectionHeading
                icon={Globe}
                title="Professional Links"
                description="Connect your professional accounts"
                color="bg-pink-100 text-pink-600"
              />

              <div className="space-y-6">

                <ProfileField
                  label="LinkedIn Profile"
                  name="linkedin"
                  value={profile.linkedin}
                  type="url"
                  placeholder="https://www.linkedin.com/in/username"
                  {...fieldProps}
                />

                <ProfileField
                  label="GitHub Profile"
                  name="github"
                  value={profile.github}
                  type="url"
                  placeholder="https://github.com/username"
                  {...fieldProps}
                />

                <ProfileField
                  label="Portfolio Website"
                  name="portfolio"
                  value={profile.portfolio}
                  type="url"
                  placeholder="https://yourportfolio.com"
                  {...fieldProps}
                />

              </div>

              {!editing && (

                <div className="mt-6 flex flex-wrap gap-4">

                  {[
                    ["LinkedIn", profile.linkedin],
                    ["GitHub", profile.github],
                    ["Portfolio", profile.portfolio],
                  ].map(([label, url]) =>

                    url && isValidLink(url) ? (

                      <a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-xl bg-indigo-50 px-5 py-3 font-semibold text-indigo-700 hover:bg-indigo-100"
                      >

                        {label}

                        <ExternalLink size={17} />

                      </a>

                    ) : null
                  )}

                </div>

              )}

            </section>

            {/* ACCOUNT INFORMATION */}

            <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">

              <SectionHeading
                icon={BookOpen}
                title="Account Information"
                description="Your registered CareerTrack account"
                color="bg-cyan-100 text-cyan-600"
              />

              <div className="grid gap-5 md:grid-cols-2">

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Student ID
                  </p>

                  <p className="mt-3 text-sm font-bold break-all">
                    {user.id}
                  </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Account Created
                  </p>

                  <p className="mt-3 font-bold">

                    {new Date(
                      user.created_at
                    ).toLocaleDateString("en-IN")}

                  </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Email Verification
                  </p>

                  <p
                    className={`mt-3 font-bold ${
                      user.email_confirmed_at
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
                  >

                    {user.email_confirmed_at
                      ? "Verified"
                      : "Pending Verification"}

                  </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-5">

                  <p className="text-sm text-slate-500">
                    Last Sign In
                  </p>

                  <p className="mt-3 font-bold">

                    {user.last_sign_in_at
                      ? new Date(
                          user.last_sign_in_at
                        ).toLocaleString("en-IN")
                      : "N/A"}

                  </p>

                </div>

              </div>

            </section>

            {/* SAVE AND CANCEL */}

            {editing && !loadFailed && (

              <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-end gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">

                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-slate-100 px-7 py-4 font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-50"
                >

                  <X size={19} />

                  Cancel

                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-50"
                >

                  <Save size={19} />

                  {saving
                    ? "Saving Profile..."
                    : "Save Profile"}

                </button>

              </div>

            )}

          </form>

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
            © 2026 CareerTrack. All rights reserved.
          </footer>

        </div>

      </main>

    </div>
  );
}