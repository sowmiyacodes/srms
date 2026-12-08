
import { useCallback, useEffect, useState } from "react";
import {
    RefreshCw,
    CheckCircle2,
    XCircle,
    Clock,
    FileText,
    AlertCircle,
    Search,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { studentApi } from "../api/student.api";
import DashboardHeader from "../components/layout/DashboardHeader";

const filters = [
    { label: "Pending", value: "PENDING" },
    { label: "Approved", value: "APPROVED" },
    { label: "Rejected", value: "REJECTED" },
    { label: "All Requests", value: "" },
];

const fieldLabels = {
    name: "Student Name",
    mobileno: "Mobile Number",
    emailid: "Email Address",
};

function StatusBadge({ status }) {
    const styles = {
        PENDING: "bg-amber-50 text-amber-700 border-amber-200",
        APPROVED: "bg-green-50 text-green-700 border-green-200",
        REJECTED: "bg-red-50 text-red-700 border-red-200",
    };

    const Icon = {
        PENDING: Clock,
        APPROVED: CheckCircle2,
        REJECTED: XCircle,
    }[status] || Clock;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                styles[status] || "bg-slate-100 text-slate-600"
            }`}
        >
            <Icon size={14} />
            {status}
        </span>
    );
}

function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

export default function StaffChangeRequests({
    currentUser,
    onLogout,
}) {
    const navigate = useNavigate();

    const [activeFilter, setActiveFilter] = useState("PENDING");
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [remarks, setRemarks] = useState({});
    const [processingId, setProcessingId] = useState(null);
    const [search, setSearch] = useState("");

    const fetchRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await studentApi.getChangeRequests(
                activeFilter
            );

            setRequests(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load change requests."
            );
        } finally {
            setLoading(false);
        }
    }, [activeFilter]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    async function handleReview(requestId, decision) {
        setActionError("");

        if (
            decision === "REJECTED" &&
            !remarks[requestId]?.trim()
        ) {
            setActionError(
                `Please enter remarks before rejecting request #${requestId}.`
            );
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to ${decision.toLowerCase()} request #${requestId}?`
        );

        if (!confirmed) return;

        try {
            setProcessingId(requestId);

            await studentApi.reviewChangeRequest(requestId, {
                decision,
                reviewerRemarks: remarks[requestId]?.trim() || "",
            });

            await fetchRequests();
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Unable to process this request."
            );
        } finally {
            setProcessingId(null);
        }
    }

    const visibleRequests = requests.filter((request) => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return true;

        return (
            String(request.student_name || "").toLowerCase().includes(keyword) ||
            String(request.regno || "").toLowerCase().includes(keyword) ||
            String(request.field_name || "").toLowerCase().includes(keyword)
        );
    });

    return (
        <div className="min-h-screen bg-brand-ice">
            <DashboardHeader
                user={currentUser}
                onLogout={onLogout}
            />

            <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-brand-accent">
                            STUDENT MANAGEMENT
                        </p>
                        <h1 className="mt-1 text-2xl font-bold text-brand-primary">
                            Profile Change Requests
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Review and process student profile corrections.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate(-1)}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                        Back to Dashboard
                    </button>
                </div>

                {/* Status filters */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap gap-2">
                        {filters.map((filter) => (
                            <button
                                key={filter.value || "ALL"}
                                onClick={() => setActiveFilter(filter.value)}
                                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                                    activeFilter === filter.value
                                        ? "bg-brand-primary text-white"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={fetchRequests}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by student name, register number or field..."
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-brand-accent"
                    />
                </div>

                {error && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {actionError && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle size={18} />
                        {actionError}
                    </div>
                )}

                {/* Requests */}
                {loading ? (
                    <div className="rounded-xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
                        Loading change requests...
                    </div>
                ) : visibleRequests.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
                        <FileText
                            size={38}
                            className="mx-auto mb-3 text-slate-300"
                        />
                        <h3 className="font-semibold text-slate-700">
                            No requests found
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            There are no requests matching this filter.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {visibleRequests.map((request) => {
                            const isPending =
                                request.status === "PENDING";

                            return (
                                <article
                                    key={request.request_id}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                                        <div>
                                            <p className="font-semibold text-brand-primary">
                                                Request #{request.request_id}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Submitted: {formatDate(request.created_at)}
                                            </p>
                                        </div>

                                        <StatusBadge status={request.status} />
                                    </div>

                                    <div className="grid gap-6 p-6 lg:grid-cols-2">
                                        {/* Student information */}
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                    Student
                                                </p>
                                                <p className="mt-1 font-semibold text-slate-800">
                                                    {request.student_name}
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    Register Number: {request.regno}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                    Field to Correct
                                                </p>
                                                <p className="mt-1 font-medium text-slate-800">
                                                    {fieldLabels[request.field_name] || request.field_name}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                    Reason
                                                </p>
                                                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                                                    {request.reason}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Value comparison */}
                                        <div>
                                            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                                Requested Change
                                            </p>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                                    <p className="text-xs font-medium text-slate-500">
                                                        Current Value
                                                    </p>
                                                    <p className="mt-2 break-words font-semibold text-slate-700">
                                                        {request.current_value?.value ?? "—"}
                                                    </p>
                                                </div>

                                                <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                                                    <p className="text-xs font-medium text-green-700">
                                                        Requested Value
                                                    </p>
                                                    <p className="mt-2 break-words font-semibold text-green-800">
                                                        {request.requested_value?.value ?? "—"}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {isPending ? (
                                        <div className="space-y-4 border-t border-slate-100 bg-slate-50 px-6 py-5">
                                            <div>
                                                <label
                                                    htmlFor={`remarks-${request.request_id}`}
                                                    className="mb-2 block text-sm font-medium text-slate-700"
                                                >
                                                    Reviewer Remarks
                                                    <span className="ml-1 font-normal text-slate-400">
                                                        (required for rejection)
                                                    </span>
                                                </label>

                                                <textarea
                                                    id={`remarks-${request.request_id}`}
                                                    rows={2}
                                                    maxLength={500}
                                                    value={remarks[request.request_id] || ""}
                                                    onChange={(event) =>
                                                        setRemarks((previous) => ({
                                                            ...previous,
                                                            [request.request_id]: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Enter verification details or reason for rejection..."
                                                    className="w-full resize-none rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand-accent"
                                                />
                                            </div>

                                            <div className="flex flex-wrap justify-end gap-3">
                                                <button
                                                    onClick={() =>
                                                        handleReview(
                                                            request.request_id,
                                                            "REJECTED"
                                                        )
                                                    }
                                                    disabled={processingId === request.request_id}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    <XCircle size={16} />
                                                    Reject
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleReview(
                                                            request.request_id,
                                                            "APPROVED"
                                                        )
                                                    }
                                                    disabled={processingId === request.request_id}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                                >
                                                    <CheckCircle2 size={16} />
                                                    {processingId === request.request_id
                                                        ? "Processing..."
                                                        : "Approve"}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
                                            <p className="text-sm text-slate-600">
                                                <strong>Reviewer remarks:</strong>{" "}
                                                {request.reviewer_remarks || "No remarks provided."}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Reviewed: {formatDate(request.reviewed_at)}
                                            </p>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
