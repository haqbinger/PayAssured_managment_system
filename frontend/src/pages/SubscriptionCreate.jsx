import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { PageHeader, AlertBanner } from "../components/UI";

const CATEGORIES = [
  "Productivity Software",
  "Cloud Infrastructure",
  "Artificial Intelligence",
  "Developer Tools",
  "Security",
  "Domain and Hosting",
  "Communication",
  "Other",
];
const CYCLES = ["Monthly", "Quarterly", "Half-Yearly", "Yearly"];
const STATUSES = ["Active", "Expired", "Cancelled"];

export default function SubscriptionCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    subscription_name: "",
    service_provider: "",
    subscription_category: "Productivity Software",
    subscription_cost: "",
    billing_cycle: "Monthly",
    subscription_start_date: "",
    next_renewal_date: "",
    total_licenses: "",
    used_licenses: "0",
    subscription_status: "Active",
    auto_renewal: true,
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cost = Number(form.subscription_cost);
    const total = Number(form.total_licenses);
    const used = Number(form.used_licenses);

    if (cost <= 0)
      return setError("Subscription cost must be greater than zero.");
    if (total <= 0)
      return setError("Number of licenses must be greater than zero.");
    if (used < 0 || used > total)
      return setError("Used licenses cannot exceed purchased licenses.");
    if (form.next_renewal_date < form.subscription_start_date) {
      return setError(
        "Next renewal date cannot be earlier than subscription start date.",
      );
    }

    setSubmitting(true);
    try {
      const res = await api.post("/subscriptions", {
        ...form,
        subscription_cost: cost,
        total_licenses: total,
        used_licenses: used,
      });
      navigate(`/subscriptions/${res.data.id}`, {
        state: { message: "Subscription created successfully." },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/subscriptions"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Subscriptions
      </Link>

      <PageHeader
        title="Register New Subscription"
        subtitle="Add a recurring software or cloud subscription (INR)"
      />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Subscription Name *
            </label>
            <input
              name="subscription_name"
              required
              value={form.subscription_name}
              onChange={handleChange}
              placeholder="e.g. Google Workspace"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Service Provider *
            </label>
            <input
              name="service_provider"
              required
              value={form.service_provider}
              onChange={handleChange}
              placeholder="e.g. Google"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Category *
            </label>
            <select
              name="subscription_category"
              value={form.subscription_category}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Billing Cycle *
            </label>
            <select
              name="billing_cycle"
              value={form.billing_cycle}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {CYCLES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Subscription Cost (INR) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              name="subscription_cost"
              required
              value={form.subscription_cost}
              onChange={handleChange}
              placeholder="e.g. 15000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Status *
            </label>
            <select
              name="subscription_status"
              value={form.subscription_status}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Start Date *
            </label>
            <input
              type="date"
              name="subscription_start_date"
              required
              value={form.subscription_start_date}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Next Renewal Date *
            </label>
            <input
              type="date"
              name="next_renewal_date"
              required
              value={form.next_renewal_date}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Number of Licenses *
            </label>
            <input
              type="number"
              min="1"
              name="total_licenses"
              required
              value={form.total_licenses}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Used Licenses *
            </label>
            <input
              type="number"
              min="0"
              name="used_licenses"
              required
              value={form.used_licenses}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="auto_renewal"
            checked={form.auto_renewal}
            onChange={handleChange}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          Auto-Renewal Enabled
        </label>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Additional Notes
          </label>
          <textarea
            name="notes"
            rows={3}
            value={form.notes}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            to="/subscriptions"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Subscription"}
          </button>
        </div>
      </form>
    </div>
  );
}
