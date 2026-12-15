import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Download, AlertTriangle } from "lucide-react";
import api, { formatINR, getErrorMessage, exportToCSV } from "../api/client";
import {
  PageHeader,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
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

export default function SubscriptionList() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [billingCycle, setBillingCycle] = useState("");

  const fetchSubs = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (status) params.status = status;
      if (billingCycle) params.billing_cycle = billingCycle;
      const res = await api.get("/subscriptions", { params });
      setSubs(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchSubs, 250);
    return () => clearTimeout(timer);
  }, [search, category, status, billingCycle]);

  const handleExport = () => {
    const headers = [
      "Subscription Name",
      "Service Provider",
      "Category",
      "Cost (INR)",
      "Billing Cycle",
      "Monthly Eq. (INR)",
      "Annual Eq. (INR)",
      "Next Renewal Date",
      "Used Licenses",
      "Total Licenses",
      "Utilization (%)",
      "Status",
      "Auto-Renewal",
    ];
    const rows = subs.map((s) => [
      s.subscription_name,
      s.service_provider,
      s.subscription_category,
      s.subscription_cost,
      s.billing_cycle,
      s.monthly_equivalent_cost,
      s.annual_equivalent_cost,
      s.next_renewal_date,
      s.used_licenses,
      s.total_licenses,
      s.license_utilization_pct,
      s.subscription_status,
      s.auto_renewal ? "Yes" : "No",
    ]);
    exportToCSV("subscriptions.csv", headers, rows);
  };

  return (
    <div>
      <PageHeader
        title="Software Subscriptions"
        subtitle="Track SaaS costs, renewals, and license utilization"
        actions={
          <>
            <button
              onClick={handleExport}
              disabled={subs.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <Link
              to="/subscriptions/new"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Subscription
            </Link>
          </>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscription or provider..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={billingCycle}
          onChange={(e) => setBillingCycle(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Billing Cycles</option>
          {CYCLES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading subscriptions..." />
      ) : subs.length === 0 ? (
        <EmptyState
          title="No subscriptions found"
          description="Add a new subscription or adjust your filters."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Subscription</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Cost</th>
                  <th className="px-4 py-3">Billing Cycle</th>
                  <th className="px-4 py-3">Next Renewal</th>
                  <th className="px-4 py-3">License Utilization</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subs.map((s) => (
                  <tr
                    key={s.id}
                    className={
                      s.is_underutilized && s.subscription_status === "Active"
                        ? "bg-amber-50/40 hover:bg-amber-50/70"
                        : "hover:bg-slate-50"
                    }
                  >
                    <td className="px-4 py-3 font-medium text-indigo-600">
                      <Link
                        to={`/subscriptions/${s.id}`}
                        className="hover:underline"
                      >
                        {s.subscription_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.service_provider}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.subscription_category}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {formatINR(s.subscription_cost)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.billing_cycle}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.next_renewal_date}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-medium ${s.is_underutilized ? "text-amber-700" : "text-slate-800"}`}
                        >
                          {s.license_utilization_pct}%
                        </span>
                        <span className="text-xs text-slate-500">
                          ({s.used_licenses}/{s.total_licenses})
                        </span>
                        {s.is_underutilized &&
                          s.subscription_status === "Active" && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              <AlertTriangle className="h-3 w-3" /> Low
                            </span>
                          )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.subscription_status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
