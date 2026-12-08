
import React, { useEffect, useState } from "react";
import {
  UserRound,
  GraduationCap,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  Droplets,
  Users,
  BookOpen,
  Building2,
  LogOut,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Hash,
  Clock3,
} from "lucide-react";

import { studentApi } from "../api/student.api.js";
import Spinner from "../components/common/Spinner.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import StudentNavigation from "../components/students/StudentNavigation.jsx";
function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-brand-primary">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );
}

function SectionCard({ title, subtitle, icon: Icon, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-primary">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-800">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
        {children}
      </div>
    </section>
  );
}

function formatDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export default function StudentDashboard({ currentUser, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await studentApi.getMyProfile();

      if (!response?.success || !response?.data) {
        throw new Error(
          response?.message || "Unable to load student profile."
        );
      }

      setProfile(response.data);
    } catch (err) {
      setError(
        err.message || "Something went wrong while loading your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-ice">
        <div className="text-center">
          <Spinner />
          <p className="mt-3 text-sm font-medium text-slate-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-ice p-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle size={26} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-800">
            Unable to load profile
          </h2>

          <p className="mt-2 text-sm text-slate-500">{error}</p>

          <button
            onClick={fetchProfile}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-dark"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <EmptyState />;
  }

  const initials = profile.name
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const academicYear = profile.current_year
    ? `Year ${profile.current_year}`
    : null;

  const academicSemester = profile.current_semester
    ? `Semester ${profile.current_semester}`
    : null;

  return (
    <div className="min-h-screen bg-brand-ice">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white">
              <GraduationCap size={23} />
            </div>

            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-brand-primary">
                SRMS
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                Student Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-slate-700">
                {currentUser?.full_name || profile.name}
              </p>
              <p className="text-[10px] text-slate-400">Student Account</p>
            </div>

            <button
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

    <StudentNavigation />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

        {/* Breadcrumb / Page Heading */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
              <span>Student Portal</span>
              <span>/</span>
              <span className="text-brand-primary">My Profile</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-brand-primary sm:text-3xl">
              My Profile
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View your personal and academic information.
            </p>
          </div>

          <button
            onClick={fetchProfile}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-brand-primary hover:text-brand-primary"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* Profile Hero */}
        <section className="relative overflow-hidden rounded-2xl bg-brand-primary shadow-lg">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-brand-accent/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white/20 bg-white/10 text-3xl font-extrabold text-white shadow-lg">
              {profile.photopath ? (
                <img
                  src={profile.photopath}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials || <UserRound size={36} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-emerald-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <ShieldCheck className="mr-1 inline" size={12} />
                  Active Student
                </span>

                <span className="rounded-md bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                  {profile.degree || "Student"}
                </span>
              </div>

              <h2 className="break-words text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {profile.name}
              </h2>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-blue-100">
                <span className="inline-flex items-center gap-1.5">
                  <Hash size={14} />
                  {profile.regno}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={14} />
                  {profile.branchname || "Department unavailable"}
                </span>
              </div>
            </div>

            <div className="hidden h-20 w-px bg-white/15 sm:block" />

            <div className="grid grid-cols-2 gap-4 sm:min-w-44 sm:grid-cols-1">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">
                  Register Number
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  {profile.regno || "—"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">
                  Department
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  {profile.branchname || "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 bg-black/10 px-6 py-3 text-xs text-blue-100 sm:px-8">
            <span className="inline-flex items-center gap-2">
              <Mail size={14} />
              {profile.emailid || "Email unavailable"}
            </span>

            <span className="inline-flex items-center gap-2">
              <Phone size={14} />
              {profile.mobileno || "Mobile unavailable"}
            </span>
          </div>
        </section>

        {/* Personal Information */}
        <SectionCard
          title="Personal Information"
          subtitle="Your registered personal details"
          icon={UserRound}
        >
          <InfoItem
            icon={CalendarDays}
            label="Date of Birth"
            value={formatDate(profile.dob)}
          />

          <InfoItem
            icon={UserRound}
            label="Gender"
            value={profile.gender}
          />

          <InfoItem
            icon={Mail}
            label="Email Address"
            value={profile.emailid}
          />

          <InfoItem
            icon={Phone}
            label="Mobile Number"
            value={profile.mobileno}
          />

          <InfoItem
            icon={Droplets}
            label="Blood Group"
            value={profile.bloodgroup}
          />

          <InfoItem
            icon={MapPin}
            label="Nationality"
            value={profile.nationality}
          />

          <InfoItem
            icon={CalendarDays}
            label="Date of Joining"
            value={formatDate(profile.dateofjoining)}
          />

          <InfoItem
            icon={Building2}
            label="Hostel Status"
            value={
              profile.ishosteller === null
                ? null
                : profile.ishosteller
                ? "Hosteller"
                : "Day Scholar"
            }
          />
        </SectionCard>

        {/* Academic Information */}
        <SectionCard
          title="Academic Information"
          subtitle="Your current academic details"
          icon={GraduationCap}
        >
          <InfoItem
            icon={Building2}
            label="Department"
            value={profile.branchname}
          />

          <InfoItem
            icon={GraduationCap}
            label="Degree"
            value={profile.degree}
          />

          <InfoItem
            icon={CalendarDays}
            label="Batch"
            value={profile.batch}
          />

          <InfoItem
            icon={BookOpen}
            label="Current Year"
            value={academicYear}
          />

          <InfoItem
            icon={BookOpen}
            label="Current Semester"
            value={academicSemester}
          />

          <InfoItem
            icon={Hash}
            label="Section"
            value={profile.section}
          />
        </SectionCard>

        {/* Family Information */}
        <SectionCard
          title="Family Information"
          subtitle="Parent and guardian details"
          icon={Users}
        >
          <InfoItem
            icon={UserRound}
            label="Father's Name"
            value={profile.fatherName}
          />

          <InfoItem
            icon={Phone}
            label="Father's Mobile"
            value={profile.fatherMobile}
          />
        </SectionCard>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-5 text-center text-[11px] text-slate-400 sm:flex-row sm:text-left">
          <p>Student Resource Management System</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} />
            Your profile information is securely retrieved.
          </p>
        </div>
      </main>
    </div>
  );
}
