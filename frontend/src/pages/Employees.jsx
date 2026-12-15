import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Edit2, Laptop, X, Download } from "lucide-react";
import api, { getErrorMessage, exportToCSV } from "../api/client";
import {
  PageHeader,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  AlertBanner,
} from "../components/UI";

const EMPTY_FORM = {
  employee_id: "",
  employee_name: "",
  email: "",
  department: "",
  employment_status: "Active",
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [selectedEmp, setSelectedEmp] = useState(null);
  const [empAssets, setEmpAssets] = useState([]);
  const [loadingAssets, setLoadingAssets] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (departmentFilter) params.department = departmentFilter;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get("/employees", { params });
      setEmployees(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [departmentFilter, statusFilter]);

  const departments = [...new Set(employees.map((e) => e.department))].sort();

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError("");
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      employee_id: emp.employee_id,
      employee_name: emp.employee_name,
      email: emp.email,
      department: emp.department,
      employment_status: emp.employment_status,
    });
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      if (editingId) {
        await api.patch(`/employees/${editingId}`, form);
        setSuccess("Employee updated successfully.");
      } else {
        await api.post("/employees", form);
        setSuccess("Employee created successfully.");
      }
      setShowForm(false);
      fetchEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const viewAssignedAssets = async (emp) => {
    setSelectedEmp(emp);
    setLoadingAssets(true);
    try {
      const res = await api.get("/assets", {
        params: { assigned_employee_id: emp.id },
      });
      setEmpAssets(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingAssets(false);
    }
  };

  const handleExport = () => {
    const headers = ["Employee ID", "Name", "Email", "Department", "Status"];
    const rows = employees.map((e) => [
      e.employee_id,
      e.employee_name,
      e.email,
      e.department,
      e.employment_status,
    ]);
    exportToCSV("employees.csv", headers, rows);
  };

  return (
    <div>
      <PageHeader
        title="Employee Management"
        subtitle="Manage staff directory, departments, and active status for asset assignment"
        actions={
          <>
            <button
              onClick={handleExport}
              disabled={employees.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Employee
            </button>
          </>
        }
      />

      <AlertBanner type="error" message={error} onClose={() => setError("")} />
      <AlertBanner
        type="success"
        message={success}
        onClose={() => setSuccess("")}
      />

      <div className="mb-5 flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {showForm && (
        <div className="mb-6 rounded-xl border border-indigo-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              {editingId ? "Edit Employee" : "Create New Employee"}
            </h2>
            <button
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Employee ID *
              </label>
              <input
                required
                value={form.employee_id}
                onChange={(e) =>
                  setForm({ ...form, employee_id: e.target.value })
                }
                placeholder="e.g. EMP-007"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Employee Name *
              </label>
              <input
                required
                value={form.employee_name}
                onChange={(e) =>
                  setForm({ ...form, employee_name: e.target.value })
                }
                placeholder="e.g. Kabir Mehta"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="kabir.mehta@techcorp.in"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Department *
              </label>
              <input
                required
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                placeholder="e.g. Engineering"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Employment Status *
              </label>
              <select
                value={form.employment_status}
                onChange={(e) =>
                  setForm({ ...form, employment_status: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Update" : "Create"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading employees..." />
      ) : employees.length === 0 ? (
        <EmptyState
          title="No employees found"
          description="Add an employee or clear your filters."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      {emp.employee_id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {emp.employee_name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{emp.email}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {emp.department}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={emp.employment_status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => viewAssignedAssets(emp)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Laptop className="h-3.5 w-3.5" /> Assets
                        </button>
                        <button
                          onClick={() => openEdit(emp)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                        >
                          <Edit2 className="h-3.5 w-3.5" /> Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-lg">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Assets Assigned to {selectedEmp.employee_name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedEmp.employee_id} • {selectedEmp.department}
                </p>
              </div>
              <button
                onClick={() => setSelectedEmp(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingAssets ? (
              <LoadingSpinner label="Fetching assigned assets..." />
            ) : empAssets.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No IT assets currently assigned.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {empAssets.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div>
                      <Link
                        to={`/assets/${a.id}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {a.asset_code} — {a.asset_name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {a.asset_category} • {a.brand} {a.model}
                      </p>
                    </div>
                    <StatusBadge status={a.asset_status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
