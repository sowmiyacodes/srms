
import React, { useCallback, useEffect, useState } from "react";
import {
    Activity,
    Award,
    BookOpen,
    CheckCircle2,
    Clock,
    RefreshCw,
    TrendingUp,
    AlertCircle,
    GraduationCap
} from "lucide-react";

import { studentApi } from "../api/student.api.js";
import Spinner from "../components/common/Spinner.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import StudentNavigation from "../components/students/StudentNavigation.jsx";

export default function StudentAcademicDashboard({
    currentUser,
    onLogout
}) {
    const [academicData, setAcademicData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAcademics = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await studentApi.getMyAcademics();

            if (!response?.success) {
                throw new Error(
                    response?.message || "Unable to load academic data."
                );
            }

            setAcademicData(response.data);
        } catch (err) {
            setError(
                err?.message || "Unable to load academic information."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAcademics();
    }, [fetchAcademics]);

    const summary = academicData?.summary;
    const semesters = academicData?.semesters || [];
    const arrears = academicData?.arrears || [];

    const formatGpa = (value) =>
        value === null || value === undefined
            ? "—"
            : Number(value).toFixed(2);

    const StatCard = ({ title, value, description, icon: Icon }) => (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {title}
                </p>
                <div className="p-2.5 rounded-xl bg-blue-50 text-brand-primary">
                    <Icon size={21} />
                </div>
            </div>

            <h3 className="text-3xl font-black text-brand-primary mt-4">
                {value}
            </h3>

            <p className="text-xs text-slate-500 mt-1">
                {description}
            </p>
        </div>
    );

    const StatusBadge = ({ passed }) => (
        <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                passed
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : passed === false
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
            }`}
        >
            {passed === true
                ? "Passed"
                : passed === false
                    ? "Failed"
                    : "Pending"}
        </span>
    );

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-brand-ice">
                <Spinner />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-brand-ice">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-brand-primary text-white p-2.5 rounded-xl">
                            <GraduationCap size={25} />
                        </div>

                        <div>
                            <h1 className="font-black text-brand-primary">
                                SRMS
                            </h1>
                            <p className="text-[10px] font-bold tracking-wider text-slate-400">
                                STUDENT PORTAL
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden sm:block text-right">
                            <p className="text-sm font-bold text-slate-700">
                                {currentUser?.full_name || "Student"}
                            </p>
                            <p className="text-xs text-slate-400">
                                Student Account
                            </p>
                        </div>

                        <button
                            onClick={onLogout}
                            className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <StudentNavigation />
            
            <main className="max-w-7xl mx-auto px-5 py-8 space-y-7">
                {/* Page title */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-sm text-slate-400 mb-2">
                            Student Portal / Academics
                        </p>

                        <h2 className="text-3xl font-black text-brand-primary">
                            Academic Dashboard
                        </h2>

                        <p className="text-slate-500 mt-1">
                            Track your academic performance and semester results.
                        </p>
                    </div>

                    <button
                        onClick={fetchAcademics}
                        className="flex items-center justify-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-semibold text-brand-primary hover:bg-slate-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                        <AlertCircle size={20} />
                        <p className="text-sm font-medium">{error}</p>
                    </div>
                )}

                {/* Summary cards */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                    <StatCard
                        title="CGPA"
                        value={formatGpa(summary?.cgpa)}
                        description="Overall academic performance"
                        icon={Award}
                    />

                    <StatCard
                        title="Current Arrears"
                        value={summary?.currentArrears ?? 0}
                        description="Courses currently not cleared"
                        icon={AlertCircle}
                    />

                    <StatCard
                        title="Cleared Arrears"
                        value={summary?.clearedArrears ?? 0}
                        description="Previously failed courses cleared"
                        icon={CheckCircle2}
                    />

                    <StatCard
                        title="Completed Courses"
                        value={summary?.completedCourses ?? 0}
                        description="Courses successfully completed"
                        icon={BookOpen}
                    />
                </section>

                {/* Performance overview */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="p-2.5 rounded-xl bg-blue-50 text-brand-primary">
                                <TrendingUp size={21} />
                            </div>

                            <div>
                                <h3 className="font-bold text-slate-800">
                                    Performance Overview
                                </h3>
                                <p className="text-xs text-slate-400">
                                    Your latest academic performance
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-5">
                            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                                    Latest Semester GPA
                                </p>

                                <p className="text-3xl font-black text-brand-primary mt-3">
                                    {formatGpa(summary?.latestSemesterGpa)}
                                </p>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                                    Academic Status
                                </p>

                                <p className="text-sm font-bold text-slate-700 mt-4">
                                    {summary?.overallStatus || "No academic records"}
                                </p>
                            </div>
                        </div>

                        {academicData?.latestSemester && (
                            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                                <Clock size={16} className="text-slate-400" />
                                Latest:
                                <span className="font-bold text-brand-primary">
                                    {academicData.latestSemester.sessionLabel}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="bg-brand-primary rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/5" />

                        <Activity size={26} className="text-blue-200 mb-5" />

                        <h3 className="text-lg font-bold">
                            Academic Progress
                        </h3>

                        <p className="text-sm text-blue-100 mt-2 leading-relaxed">
                            Your academic performance and course history will
                            appear here as official results are recorded.
                        </p>

                        <div className="mt-6 pt-5 border-t border-white/15">
                            <p className="text-xs text-blue-200 uppercase tracking-wider font-bold">
                                Current Academic Record
                            </p>

                            <p className="text-lg font-bold mt-2">
                                {semesters.length > 0
                                    ? `${semesters.length} semester(s) recorded`
                                    : "Awaiting results"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Semester-wise results */}
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800">
                            Semester-wise Performance
                        </h3>

                        <p className="text-sm text-slate-400 mt-1">
                            Course results, credits, grades and marks.
                        </p>
                    </div>

                    {semesters.length === 0 ? (
                        <div className="p-5">
                            <EmptyState
                                title="No semester results available"
                                description="Your semester-wise course results will appear here once they are published and recorded."
                                icon={BookOpen}
                            />
                        </div>
                    ) : (
                        <div className="p-6 space-y-6">
                            {semesters.map(semester => (
                                <div
                                    key={semester.termId}
                                    className="border border-slate-200 rounded-xl overflow-hidden"
                                >
                                    <div className="p-4 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <h4 className="font-bold text-slate-800">
                                                Semester {semester.semesterNo}
                                            </h4>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {semester.academicYear} · {semester.sessionLabel}
                                            </p>
                                        </div>

                                        <span className="text-xs font-semibold text-slate-500">
                                            {semester.courses.length} course(s)
                                        </span>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm">
                                            <thead className="bg-white border-b border-slate-100">
                                                <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                                                    <th className="px-5 py-3">Course</th>
                                                    <th className="px-5 py-3">Credits</th>
                                                    <th className="px-5 py-3">Marks</th>
                                                    <th className="px-5 py-3">Grade</th>
                                                    <th className="px-5 py-3">Result</th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-slate-100">
                                                {semester.courses.map((course, index) => (
                                                    <tr key={`${course.courseId}-${index}`}>
                                                        <td className="px-5 py-4">
                                                            <p className="font-semibold text-slate-800">
                                                                {course.courseName}
                                                            </p>
                                                            <p className="text-xs text-slate-400 mt-1">
                                                                {course.courseCode}
                                                            </p>
                                                        </td>

                                                        <td className="px-5 py-4 text-slate-600">
                                                            {course.credits}
                                                        </td>

                                                        <td className="px-5 py-4 text-slate-600">
                                                            {course.marks ?? "—"}
                                                        </td>

                                                        <td className="px-5 py-4 font-bold text-slate-700">
                                                            {course.grade || "—"}
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <StatusBadge passed={course.isPassed} />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Arrear details */}
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800">
                            Arrear Details
                        </h3>

                        <p className="text-sm text-slate-400 mt-1">
                            Current and previously cleared arrears.
                        </p>
                    </div>

                    {arrears.length === 0 ? (
                        <div className="p-5">
                            <EmptyState
                                title="No arrear records available"
                                description="Your current and cleared arrear details will appear here when academic results are recorded."
                                icon={CheckCircle2}
                            />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                                        <th className="px-5 py-4">Course</th>
                                        <th className="px-5 py-4">Original Semester</th>
                                        <th className="px-5 py-4">Academic Year</th>
                                        <th className="px-5 py-4">Attempts</th>
                                        <th className="px-5 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {arrears.map(arrear => (
                                        <tr key={arrear.courseId}>
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800">
                                                    {arrear.courseName}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-1">
                                                    {arrear.courseCode}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                Semester {arrear.originalSemester}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {arrear.academicYear}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {arrear.attemptNumber}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                    arrear.status === "Cleared"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-red-50 text-red-700"
                                                }`}>
                                                    {arrear.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
