
import { useCallback, useEffect, useState } from "react";
import {
    Send,
    RefreshCw,
    Clock,
    CheckCircle2,
    XCircle,
    FileText,
    AlertCircle,
} from "lucide-react";

import { studentApi } from "../api/student.api";
import StudentNavigation from "../components/students/StudentNavigation";

const editableFields = [
    { value: "name", label: "Student Name" },
    { value: "mobileno", label: "Mobile Number" },
    { value: "emailid", label: "Email Address" },
];

function StatusBadge({ status }) {
    const styles = {
        PENDING: "bg-amber-100 text-amber-700",
        APPROVED: "bg-green-100 text-green-700",
        REJECTED: "bg-red-100 text-red-700",
    };

    const icons = {
        PENDING: Clock,
        APPROVED: CheckCircle2,
        REJECTED: XCircle,
    };

    const Icon = icons[status] || Clock;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                styles[status] || "bg-slate-100 text-slate-600"
            }`}
        >
            <Icon size={14} />
            {status || "UNKNOWN"}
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

export default function StudentChangeRequests({
    currentUser,
    onLogout,
}) {
    const [form, setForm] = useState({
        fieldName: "mobileno",
        requestedValue: "",
        reason: "",
    });

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await studentApi.getMyChangeRequests();
            setRequests(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your change requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!form.requestedValue.trim() || !form.reason.trim()) {
            setError("Please complete all fields.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await studentApi.submitChangeRequest({
                fieldName: form.fieldName,
                requestedValue: form.requestedValue.trim(),
                reason: form.reason.trim(),
            });

            setSuccess(
                response.message || "Change request submitted successfully."
            );

            setForm({
                fieldName: "mobileno",
                requestedValue: "",
                reason: "",
            });

            await fetchRequests();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your request."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen bg-brand-ice">
            <header className="bg-brand-primary-dark text-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
                    <div>
                        <h1 className="text-xl font-bold">
                            Student Portal
                        </h1>
                        <p className="mt-1 text-sm text-slate-300">
                            Profile Correction Requests
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="hidden text-sm text-slate-200 sm:block">
                            {currentUser?.full_name || "Student"}
                        </span>

                        {onLogout && (
                            <button
                                onClick={onLogout}
                                className="rounded-lg border border-slate-500 px-4 py-2 text-sm hover:bg-white/10"
                            >
                                Logout
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <StudentNavigation />

            <main className="mx-auto max-w-7xl space-y-8 px-5 py-8">
                <div>
                    <h2 className="text-2xl font-bold text-brand-primary">
                        My Change Requests
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Request corrections to your personal information and
                        track their approval status.
                    </p>
                </div>

                {/* Request form */}
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-lg bg-orange-50 p-3 text-brand-accent">
                            <FileText size={22} />
                        </div>

                        <div>
                            <h3 className="font-semibold text-brand-primary">
                                Submit a Correction Request
                            </h3>
                            <p className="text-sm text-slate-500">
                                Your existing profile will remain unchanged
                                until the request is approved.
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                            <CheckCircle2 size={18} />
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Field to Correct
                                </label>

                                <select
                                    name="fieldName"
                                    value={form.fieldName}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-brand-accent focus:ring-2 focus:ring-orange-100"
                                >
                                    {editableFields.map((field) => (
                                        <option
                                            key={field.value}
                                            value={field.value}
                                        >
                                            {field.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Corrected Value
                                </label>

                                <input
                                    type="text"
                                    name="requestedValue"
                                    value={form.requestedValue}
                                    onChange={handleChange}
                                    placeholder="Enter the correct value"
                                    maxLength={150}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-brand-accent focus:ring-2 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Reason for Correction
                            </label>

                            <textarea
                                name="reason"
                                value={form.reason}
                                onChange={handleChange}
                                placeholder="Explain why this information needs to be corrected..."
                                rows={4}
                                maxLength={500}
                                required
                                className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-brand-accent focus:ring-2 focus:ring-orange-100"
                            />

                            <p className="mt-1 text-right text-xs text-slate-400">
                                {form.reason.length}/500
                            </p>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Send size={16} />
                                {submitting
                                    ? "Submitting..."
                                    : "Submit Request"}
                            </button>
                        </div>
                    </form>
                </section>

                {/* Request history */}
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold text-brand-primary">
                                Request History
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Track the status of your submitted requests.
                            </p>
                        </div>

                        <button
                            onClick={fetchRequests}
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={15}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <p className="py-10 text-center text-sm text-slate-500">
                            Loading requests...
                        </p>
                    ) : requests.length === 0 ? (
                        <div className="py-12 text-center">
                            <FileText
                                size={36}
                                className="mx-auto mb-3 text-slate-300"
                            />
                            <p className="font-medium text-slate-700">
                                No correction requests yet
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Your submitted requests will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                                        <th className="px-4 py-3">Field</th>
                                        <th className="px-4 py-3">Current Value</th>
                                        <th className="px-4 py-3">Requested Value</th>
                                        <th className="px-4 py-3">Submitted</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {requests.map((request) => (
                                        <tr
                                            key={request.request_id}
                                            className="border-b border-slate-100 last:border-0"
                                        >
                                            <td className="px-4 py-4 font-medium text-slate-700">
                                                {editableFields.find(
                                                    (field) =>
                                                        field.value ===
                                                        request.field_name
                                                )?.label || request.field_name}
                                            </td>

                                            <td className="px-4 py-4 text-slate-500">
                                                {request.current_value?.value ?? "—"}
                                            </td>

                                            <td className="px-4 py-4 font-medium text-slate-700">
                                                {request.requested_value?.value ?? "—"}
                                            </td>

                                            <td className="px-4 py-4 text-slate-500">
                                                {formatDate(request.created_at)}
                                            </td>

                                            <td className="px-4 py-4">
                                                <StatusBadge
                                                    status={request.status}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && requests.length > 0 && (
                        <div className="mt-5 space-y-3">
                            {requests.map((request) => (
                                <div
                                    key={`remarks-${request.request_id}`}
                                    className="rounded-lg bg-slate-50 p-4"
                                >
                                    <p className="text-sm font-medium text-slate-700">
                                        Request #{request.request_id} —{" "}
                                        {request.field_name}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Reason: {request.reason}
                                    </p>

                                    {request.reviewer_remarks && (
                                        <p className="mt-2 text-sm text-slate-700">
                                            <strong>Staff remarks:</strong>{" "}
                                            {request.reviewer_remarks}
                                        </p>
                                    )}

                                    {request.reviewed_at && (
                                        <p className="mt-1 text-xs text-slate-400">
                                            Reviewed: {formatDate(request.reviewed_at)}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
