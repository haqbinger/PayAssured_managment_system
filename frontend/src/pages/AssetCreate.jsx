import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { PageHeader, AlertBanner } from "../components/UI";

const CATEGORIES = [
  "Laptop",
  "Desktop",
  "Mobile Phone",
  "Monitor",
  "Networking Equipment",
  "Accessories",
  "Other",
];

export default function AssetCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    asset_code: "",
    asset_name: "",
    asset_category: "Laptop",
    brand: "",
    model: "",
    serial_number: "",
    purchase_date: "",
    purchase_price: "",
    warranty_expiry_date: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (Number(form.purchase_price) <= 0) {
      setError("Purchase price must be greater than zero.");
      return;
    }
    if (form.warranty_expiry_date < form.purchase_date) {
      setError("Warranty expiry date cannot be earlier than purchase date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/assets", {
        ...form,
        purchase_price: Number(form.purchase_price),
      });
      navigate(`/assets/${res.data.id}`, {
        state: { message: "IT asset created successfully." },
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
        to="/assets"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to IT Assets
      </Link>

      <PageHeader
        title="Register New IT Asset"
        subtitle="New assets are created with status 'Available' by default."
      />
      <AlertBanner type="error" message={error} onClose={() => setError("")} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Asset ID *
            </label>
            <input
              name="asset_code"
              required
              value={form.asset_code}
              onChange={handleChange}
              placeholder="e.g. AST-111"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Asset Name *
            </label>
            <input
              name="asset_name"
              required
              value={form.asset_name}
              onChange={handleChange}
              placeholder="e.g. MacBook Pro 16"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Category *
            </label>
            <select
              name="asset_category"
              value={form.asset_category}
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
              Brand *
            </label>
            <input
              name="brand"
              required
              value={form.brand}
              onChange={handleChange}
              placeholder="e.g. Apple"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Model *
            </label>
            <input
              name="model"
              required
              value={form.model}
              onChange={handleChange}
              placeholder="e.g. MBP16-M3"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Serial Number *
            </label>
            <input
              name="serial_number"
              required
              value={form.serial_number}
              onChange={handleChange}
              placeholder="e.g. SN-99281"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Purchase Date *
            </label>
            <input
              type="date"
              name="purchase_date"
              required
              value={form.purchase_date}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Purchase Price (INR) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              name="purchase_price"
              required
              value={form.purchase_price}
              onChange={handleChange}
              placeholder="e.g. 125000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Warranty Expiry Date *
            </label>
            <input
              type="date"
              name="warranty_expiry_date"
              required
              value={form.warranty_expiry_date}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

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
            to="/assets"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Asset"}
          </button>
        </div>
      </form>
    </div>
  );
}
