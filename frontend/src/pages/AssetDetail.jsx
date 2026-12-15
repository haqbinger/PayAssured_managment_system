import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, UserPlus, UserMinus, Save } from "lucide-react";
import api, { formatINR, getErrorMessage } from "../api/client";
import {
  PageHeader,
  StatusBadge,
  LoadingSpinner,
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
const EDITABLE_STATUSES = ["Available", "Under Maintenance", "Retired"];

export default function AssetDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [asset, setAsset] = useState(null);
  const [activeEmployees, setActiveEmployees] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [assetRes, empRes] = await Promise.all([
        api.get(`/assets/${id}`),
        api.get("/employees", { params: { status: "Active" } }),
      ]);
      const a = assetRes.data;
      setAsset(a);
      setActiveEmployees(empRes.data);
      setForm({
        asset_name: a.asset_name,
        asset_category: a.asset_category,
        brand: a.brand,
        model: a.model,
        serial_number: a.serial_number,
        purchase_date: a.purchase_date,
        purchase_price: a.purchase_price,
        warranty_expiry_date: a.warranty_expiry_date,
        asset_status: a.asset_status,
        notes: a.notes || "",
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const payload = { ...form, purchase_price: Number(form.purchase_price) };
      if (
        payload.asset_status === "Assigned" &&
        asset.asset_status === "Assigned"
      ) {
        delete payload.asset_status;
      }
      const res = await api.patch(`/assets/${id}`, payload);
      setAsset(res.data);
      setSuccess("Asset details updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedEmpId) {
      setError("Select an active employee to assign.");
      return;
    }
    setError("");
    setSuccess("");
    try {
      const res = await api.post(`/assets/${id}/assign`, {
        employee_id: Number(selectedEmpId),
      });
      setAsset(res.data);
      setForm((f) => ({ ...f, asset_status: res.data.asset_status }));
      setSelectedEmpId("");
      setSuccess(`Assigned to ${res.data.assigned_employee?.employee_name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleUnassign = async () => {
    setError("");
    setSuccess("");
    try {
      const res = await api.post(`/assets/${id}/unassign`);
      setAsset(res.data);
      setForm((f) => ({ ...f, asset_status: res.data.asset_status }));
      setSuccess("Asset unassigned and marked Available.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading asset details..." />;
  if (!asset)
    return <AlertBanner type="error" message={error || "Asset not found."} />;

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/assets"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to IT Assets
      </Link>

      <PageHeader
        title={`${asset.asset_code} — ${asset.asset_name}`}
        subtitle={`${asset.brand} ${asset.model} • ${formatINR(asset.purchase_price)}`}
        actions={<StatusBadge status={asset.asset_status} />}
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      <AlertBanner
        type="success"
        message={success}
        onClose={() => setSuccess("")}
      />

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">
          Employee Assignment
        </h2>
        {asset.assigned_employee ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900">
                {asset.assigned_employee.employee_name} (
                {asset.assigned_employee.employee_id})
              </p>
              <p className="text-xs text-slate-500">
                {asset.assigned_employee.department} •{" "}
                {asset.assigned_employee.email}
              </p>
            </div>
            <button
              onClick={handleUnassign}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
            >
              <UserMinus className="h-4 w-4" />
              Unassign Asset
            </button>
          </div>
        ) : asset.asset_status === "Available" ? (
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Select an active employee...</option>
              {activeEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employee_name} ({emp.employee_id} — {emp.department})
                </option>
              ))}
            </select>
            <button
              onClick={handleAssign}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <UserPlus className="h-4 w-4" />
              Assign
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Assets with status <strong>{asset.asset_status}</strong> cannot be
            assigned. Change status to Available first.
          </p>
        )}
      </div>

      {form && (
        <form
          onSubmit={handleUpdate}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            Update Asset Details
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Asset Name
              </label>
              <input
                value={form.asset_name}
                onChange={(e) =>
                  setForm({ ...form, asset_name: e.target.value })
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
                value={form.asset_category}
                onChange={(e) =>
                  setForm({ ...form, asset_category: e.target.value })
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
                Brand
              </label>
              <input
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Model
              </label>
              <input
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Serial Number
              </label>
              <input
                value={form.serial_number}
                onChange={(e) =>
                  setForm({ ...form, serial_number: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Purchase Price (INR)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={form.purchase_price}
                onChange={(e) =>
                  setForm({ ...form, purchase_price: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Purchase Date
              </label>
              <input
                type="date"
                value={form.purchase_date}
                onChange={(e) =>
                  setForm({ ...form, purchase_date: e.target.value })
                }
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Warranty Expiry Date
              </label>
              <input
                type="date"
                value={form.warranty_expiry_date}
                onChange={(e) =>
                  setForm({ ...form, warranty_expiry_date: e.target.value })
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
                value={form.asset_status}
                onChange={(e) =>
                  setForm({ ...form, asset_status: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {asset.asset_status === "Assigned" && (
                  <option value="Assigned">Assigned</option>
                )}
                {EDITABLE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
