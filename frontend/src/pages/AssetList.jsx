import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Download } from "lucide-react";
import api, { formatINR, getErrorMessage, exportToCSV } from "../api/client";
import {
  PageHeader,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  AlertBanner,
} from "../components/UI";

const CATEGORIES = [
  "Laptop",
  "Desktop",
  "Mobile Phone",
  "Monitor",
  "Networking Equipment",
  "Accessories",
  "Other",
];
const STATUSES = ["Available", "Assigned", "Under Maintenance", "Retired"];

export default function AssetList() {
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [assignedEmployeeId, setAssignedEmployeeId] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");

  const fetchEmployees = async () => {
    try {
      const res = await api.get("/employees");
      setEmployees(res.data);
    } catch {
      // ignore
    }
  };

  const fetchAssets = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (status) params.status = status;
      if (assignedEmployeeId) params.assigned_employee_id = assignedEmployeeId;
      if (sortBy) {
        params.sort_by = sortBy;
        params.sort_order = sortOrder;
      }
      const res = await api.get("/assets", { params });
      setAssets(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchAssets, 250);
    return () => clearTimeout(timer);
  }, [search, category, status, assignedEmployeeId, sortBy, sortOrder]);

  const handleExport = () => {
    const headers = [
      "Asset ID",
      "Asset Name",
      "Category",
      "Brand",
      "Model",
      "Serial Number",
      "Purchase Date",
      "Purchase Price (INR)",
      "Warranty Expiry",
      "Status",
      "Assigned Employee",
    ];
    const rows = assets.map((a) => [
      a.asset_code,
      a.asset_name,
      a.asset_category,
      a.brand,
      a.model,
      a.serial_number,
      a.purchase_date,
      a.purchase_price,
      a.warranty_expiry_date,
      a.asset_status,
      a.assigned_employee ? a.assigned_employee.employee_name : "Unassigned",
    ]);
    exportToCSV("it_assets.csv", headers, rows);
  };

  return (
    <div>
      <PageHeader
        title="IT Assets"
        subtitle="Manage company-owned hardware, assignments, and warranties"
        actions={
          <>
            <button
              onClick={handleExport}
              disabled={assets.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <Link
              to="/assets/new"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Asset
            </Link>
          </>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, Asset ID, serial..."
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

        <select
          value={assignedEmployeeId}
          onChange={(e) => setAssignedEmployeeId(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Employees</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.employee_name} ({e.employee_id})
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Sort: Default</option>
            <option value="purchase_price">Price</option>
            <option value="purchase_date">Purchase Date</option>
          </select>
          {sortBy && (
            <button
              onClick={() =>
                setSortOrder((o) => (o === "asc" ? "desc" : "asc"))
              }
              className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {sortOrder.toUpperCase()}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading IT assets..." />
      ) : assets.length === 0 ? (
        <EmptyState
          title="No IT assets found"
          description="Add a new asset or adjust your filters."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Asset ID</th>
                  <th className="px-4 py-3">Asset Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Purchase Price</th>
                  <th className="px-4 py-3">Assigned Employee</th>
                  <th className="px-4 py-3">Warranty Expiry</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assets.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-600">
                      <Link to={`/assets/${a.id}`} className="hover:underline">
                        {a.asset_code}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <Link
                        to={`/assets/${a.id}`}
                        className="hover:text-indigo-600"
                      >
                        {a.asset_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.asset_category}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{a.brand}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {formatINR(a.purchase_price)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.assigned_employee ? (
                        a.assigned_employee.employee_name
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.warranty_expiry_date}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.asset_status} />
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
