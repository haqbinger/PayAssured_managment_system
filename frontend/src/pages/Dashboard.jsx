import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Laptop,
  CheckCircle,
  PackageCheck,
  Wrench,
  IndianRupee,
  CreditCard,
  CalendarClock,
  ShieldAlert,
  Users,
  TrendingDown,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api, { formatINR, getErrorMessage } from "../api/client";
import {
  StatCard,
  LoadingSpinner,
  AlertBanner,
  PageHeader,
  StatusBadge,
} from "../components/UI";

const PIE_COLORS = [
  "#4f46e5",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#06b6d4",
  "#8b5cf6",
];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [expenses, setExpenses] = useState(null);
  const [upcoming, setUpcoming] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const [sumRes, expRes, upRes] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/dashboard/expenses"),
        api.get("/dashboard/upcoming-renewals"),
      ]);
      setSummary(sumRes.data);
      setExpenses(expRes.data);
      setUpcoming(upRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard metrics..." />;

  return (
    <div>
      <PageHeader
        title="Technology Management Dashboard"
        subtitle={
          summary
            ? `Live overview as of ${summary.as_of_date_ist} (IST)`
            : "Consolidated IT assets & SaaS overview"
        }
        actions={
          <button
            onClick={fetchDashboard}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      {summary && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total IT Assets"
              value={summary.total_it_assets}
              icon={Laptop}
              accent="indigo"
            />
            <StatCard
              label="Assigned Assets"
              value={summary.assigned_assets}
              icon={CheckCircle}
              accent="blue"
            />
            <StatCard
              label="Available Assets"
              value={summary.available_assets}
              icon={PackageCheck}
              accent="emerald"
            />
            <StatCard
              label="Under Maintenance"
              value={summary.assets_under_maintenance}
              icon={Wrench}
              accent="amber"
            />

            <StatCard
              label="Total Asset Value"
              value={formatINR(summary.total_it_asset_purchase_value)}
              icon={IndianRupee}
              accent="indigo"
            />
            <StatCard
              label="Active Subscriptions"
              value={summary.active_software_subscriptions}
              icon={CreditCard}
              accent="emerald"
            />
            <StatCard
              label="Est. Monthly Expenses"
              value={formatINR(summary.estimated_monthly_subscription_expenses)}
              icon={IndianRupee}
              accent="blue"
            />
            <StatCard
              label="Est. Annual Expenses"
              value={formatINR(summary.estimated_annual_subscription_expenses)}
              icon={IndianRupee}
              accent="indigo"
            />

            <StatCard
              label="Renewals (30 Days)"
              value={summary.subscriptions_renewing_within_30_days}
              icon={CalendarClock}
              accent="amber"
            />
            <StatCard
              label="Warranties Expiring (30d)"
              value={summary.assets_with_warranty_expiring_within_30_days}
              icon={ShieldAlert}
              accent="rose"
            />
            <StatCard
              label="Unused Licenses"
              value={summary.total_unused_software_licenses}
              icon={Users}
              accent="slate"
            />
            <StatCard
              label="Est. Unused Cost / Mo"
              value={formatINR(summary.estimated_monthly_unused_license_cost)}
              icon={TrendingDown}
              accent="rose"
            />
          </div>

          {expenses && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="mb-4 text-sm font-semibold text-slate-900">
                  Monthly Subscription Expenses by Category (INR)
                </h2>
                {expenses.expenses_by_category.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-500">
                    No active subscription expenses.
                  </p>
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={expenses.expenses_by_category}
                        margin={{ top: 10, right: 16, left: 8, bottom: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                          dataKey="category"
                          tick={{ fontSize: 11 }}
                          interval={0}
                          angle={-15}
                          textAnchor="end"
                        />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(val) => formatINR(val)} />
                        <Bar
                          dataKey="monthly_equivalent"
                          name="Monthly (INR)"
                          fill="#4f46e5"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="mb-4 text-sm font-semibold text-slate-900">
                  IT Asset Distribution by Status
                </h2>
                {expenses.asset_distribution_by_status.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-500">
                    No assets recorded.
                  </p>
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenses.asset_distribution_by_status}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={90}
                          paddingAngle={3}
                        >
                          {expenses.asset_distribution_by_status.map(
                            (_, idx) => (
                              <Cell
                                key={idx}
                                fill={PIE_COLORS[idx % PIE_COLORS.length]}
                              />
                            ),
                          )}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
                <h2 className="mb-4 text-sm font-semibold text-slate-900">
                  Software License Utilization (%)
                </h2>
                {expenses.license_utilization.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">
                    No active subscriptions.
                  </p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={expenses.license_utilization}
                        margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                          dataKey="subscription_name"
                          tick={{ fontSize: 11 }}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 11 }}
                          unit="%"
                        />
                        <Tooltip formatter={(val) => `${val}%`} />
                        <Bar
                          dataKey="utilization_pct"
                          name="Utilization"
                          radius={[6, 6, 0, 0]}
                        >
                          {expenses.license_utilization.map((entry, idx) => (
                            <Cell
                              key={idx}
                              fill={
                                entry.is_underutilized ? "#f59e0b" : "#10b981"
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {upcoming && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Upcoming Subscription Renewals (Next 30 Days)
                  </h2>
                  <Link
                    to="/subscriptions"
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {upcoming.upcoming_subscription_renewals.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">
                    No renewals due within 30 days.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Subscription</th>
                          <th className="px-4 py-3">Cost</th>
                          <th className="px-4 py-3">Renewal Date</th>
                          <th className="px-4 py-3">Due In</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {upcoming.upcoming_subscription_renewals.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3">
                              <Link
                                to={`/subscriptions/${s.id}`}
                                className="font-medium text-indigo-600 hover:underline"
                              >
                                {s.subscription_name}
                              </Link>
                              <p className="text-xs text-slate-500">
                                {s.service_provider} • {s.billing_cycle}
                              </p>
                            </td>
                            <td className="px-4 py-3 font-medium">
                              {formatINR(s.subscription_cost)}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {s.next_renewal_date}
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                                <AlertTriangle className="h-3 w-3" />
                                {s.days_remaining}d
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Assets with Warranty Expiring (Next 30 Days)
                  </h2>
                  <Link
                    to="/assets"
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {upcoming.upcoming_warranty_expiries.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">
                    No warranties expiring within 30 days.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Asset</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Expiry Date</th>
                          <th className="px-4 py-3">Due In</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {upcoming.upcoming_warranty_expiries.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3">
                              <Link
                                to={`/assets/${a.id}`}
                                className="font-medium text-indigo-600 hover:underline"
                              >
                                {a.asset_code} — {a.asset_name}
                              </Link>
                              <p className="text-xs text-slate-500">
                                {a.asset_category}
                                {a.assigned_employee
                                  ? ` • ${a.assigned_employee}`
                                  : ""}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={a.asset_status} />
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {a.warranty_expiry_date}
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                                {a.days_remaining}d
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
