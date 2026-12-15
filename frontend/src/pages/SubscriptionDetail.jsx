import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw, Save, AlertTriangle } from "lucide-react";
import api, { formatINR, getErrorMessage } from "../api/client";
import {
  PageHeader,
  StatusBadge,
  LoadingSpinner,
  AlertBanner,
} from "../components/UI";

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

export default function SubscriptionDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [sub, setSub] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [renewing, setRenewing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");

  const fetchSub = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/subscriptions/${id}`);
      const s = res.data;
      setSub(s);
      setForm({
        subscription_name: s.subscription_name,
        service_provider: s.service_provider,
        subscription_category: s.subscription_category,
        subscription_cost: s.subscription_cost,
        billing_cycle: s.billing_cycle,
        subscription_start_date: s.subscription_start_date,
        next_renewal_date: s.next_renewal_date,
        total_licenses: s.total_licenses,
        used_licenses: s.used_licenses,
        subscription_status: s.subscription_status,
        auto_renewal: s.auto_renewal,
        notes: s.notes || "",
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSub();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await api.patch(`/subscriptions/${id}`, {
        ...form,
        subscription_cost: Number(form.subscription_cost),
        total_licenses: Number(form.total_licenses),
        used_licenses: Number(form.used_licenses),
      });
      setSub(res.data);
      setSuccess("Subscription updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRenew = async () => {
    setError("");
    setSuccess("");
    setRenewing(true);
    try {
      const res = await api.post(`/subscriptions/${id}/renew`);
      setSub(res.data);
      setForm((f) => ({ ...f, next_renewal_date: res.data.next_renewal_date }));
      setSuccess(
        `Subscription renewed. Next renewal date: ${res.data.next_renewal_date}.`,
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRenewing(false);
    }
  };

  if (loading)
    return <LoadingSpinner label="Loading subscription details..." />;
  if (!sub)
    return (
      <AlertBanner type="error" message={error || "Subscription not found."} />
    );

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/subscriptions"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Subscriptions
      </Link>

      <PageHeader
        title={sub.subscription_name}
        subtitle={`${sub.service_provider} • ${sub.subscription_category}`}
        actions={
          <div className="flex items-center gap-3">
            <StatusBadge status={sub.subscription_status} />
            {sub.subscription_status === "Active" && (
              <button
                onClick={handleRenew}
                disabled={renewing}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${renewing ? "animate-spin" : ""}`}
                />
                {renewing ? "Renewing..." : "Renew Subscription"}
              </button>
            )}
          </div>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      <AlertBanner
        type="success"
        message={success}
        onClose={() => setSuccess("")}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Monthly Equivalent
          </p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {formatINR(sub.monthly_equivalent_cost)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Annual Equivalent
          </p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {formatINR(sub.annual_equivalent_cost)}
          </p>
        </div>
        <div
          className={`rounded-xl border p-4 shadow-xs ${sub.is_underutilized ? "border-amber-300 bg-amber-50/60" : "border-slate-200 bg-white"}`}
        >
          <p className="text-xs font-medium text-slate-500">
            License Utilization
          </p>
          <div className="mt-1 flex items-center gap-2">
            <p className="text-xl font-semibold text-slate-900">
              {sub.license_utilization_pct}%
            </p>
            {sub.is_underutilized && (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            )}
          </div>
          <p className="text-xs text-slate-500">
            {sub.used_licenses} used / {sub.total_licenses} total (
            {sub.unused_licenses} unused)
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Est. Unused Cost / Mo
          </p>
          <p className="mt-1 text-xl font-semibold text-rose-700">
            {formatINR(sub.estimated_monthly_unused_cost)}
          </p>
        </div>
      </div>

      {form && (
        <form
          onSubmit={handleUpdate}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            Update Subscription Details
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Subscription Name
              </label>
              <input
                value={form.subscription_name}
                onChange={(e) =>
                  setForm({ ...form, subscription_name: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Service Provider
              </label>
              <input
                value={form.service_provider}
                onChange={(e) =>
                  setForm({ ...form, service_provider: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Category
              </label>
              <select
                value={form.subscription_category}
                onChange={(e) =>
                  setForm({ ...form, subscription_category: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                Billing Cycle
              </label>
              <select
                value={form.billing_cycle}
                onChange={(e) =>
                  setForm({ ...form, billing_cycle: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                Subscription Cost (INR)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={form.subscription_cost}
                onChange={(e) =>
                  setForm({ ...form, subscription_cost: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Status
              </label>
              <select
                value={form.subscription_status}
                onChange={(e) =>
                  setForm({ ...form, subscription_status: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                Start Date
              </label>
              <input
                type="date"
                value={form.subscription_start_date}
                onChange={(e) =>
                  setForm({ ...form, subscription_start_date: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Next Renewal Date
              </label>
              <input
                type="date"
                value={form.next_renewal_date}
                onChange={(e) =>
                  setForm({ ...form, next_renewal_date: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Total Licenses
              </label>
              <input
                type="number"
                min="1"
                value={form.total_licenses}
                onChange={(e) =>
                  setForm({ ...form, total_licenses: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Used Licenses
              </label>
              <input
                type="number"
                min="0"
                value={form.used_licenses}
                onChange={(e) =>
                  setForm({ ...form, used_licenses: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.auto_renewal}
              onChange={(e) =>
                setForm({ ...form, auto_renewal: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Auto-Renewal Enabled
          </label>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Additional Notes
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
