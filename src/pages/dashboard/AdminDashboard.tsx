import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import Header from "@/components/Header";
import LiveMap from "@/components/LiveMap"; // Import new component

type Report = {
  id: number;
  description: string;
  location: string;
  category?: string;
  landmark?: string;
  urgency?: string;
  workername?: string;
  created_at: string;
  status: string;
};

type Worker = {
  id: number;
  name: string;
  email: string;
  availability: boolean;
};

const AdminDashboard: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<number | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");

  const navigate = useNavigate();

  // Redirect if not admin
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || user?.role !== "admin") {
      navigate("/login/admin", { replace: true });
    } else {
      fetchReports();
    }
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/admin/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports(res.data);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    }
  };

  const fetchWorkers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/admin/workers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkers(res.data);
    } catch (err) {
      console.error("Failed to fetch workers", err);
    }
  };

  const handleAssign = async () => {
    try {
      if (!selectedReportId || !selectedWorkerId) {
        alert("⚠️ Please select a worker.");
        return;
      }

      const confirmed = window.confirm("Assign this report to the selected worker?");
      if (!confirmed) return;

      const token = localStorage.getItem("token");
      await api.post(
        "/reports/assign",
        { reportId: selectedReportId, workerId: selectedWorkerId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("✅ Task assigned successfully!");
      setShowModal(false);
      setSelectedWorkerId(null);
      setSelectedReportId(null);
      fetchReports();
    } catch (err) {
      alert("🚫 Assignment failed.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login/admin", { replace: true });
  };

  const filteredByTab = reports.filter((report) =>
    activeTab === "all" ? true : report.status === activeTab
  );

  return (
    <>
      <Header onLogout={handleLogout} />
      <div className="min-h-screen bg-[url('/heroimage.jpg')] bg-cover bg-center bg-no-repeat">
        <div className="min-h-screen bg-black/30 p-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl mx-auto"
          >
            <h1 className="text-4xl font-bold text-center text-white mb-8 drop-shadow-lg">
              Admin Dashboard
            </h1>

            {/* Filter Tabs */}
            <div className="flex justify-center gap-4 mb-8">
              {["pending", "assigned", "completed", "all"].map((status) => (
                <button
                  key={status}
                  onClick={() => setActiveTab(status)}
                  className={`px-4 py-2 rounded-full font-semibold transition shadow-md ${
                    activeTab === status
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                      : "bg-gray-200 text-gray-700 hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-400 hover:text-white"
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            {/* Table */}
            <div className="overflow-x-auto bg-white/90 backdrop-blur-lg p-4 rounded-2xl shadow-xl border border-gray-300 mb-8">
              <table className="w-full table-auto text-sm md:text-base">
                <thead className="bg-purple-600 text-white">
                  <tr>
                    <th className="px-4 py-2">ID</th>
                    <th className="px-4 py-2">Description</th>
                    <th className="px-4 py-2">Location</th>
                    <th className="px-4 py-2">Category</th>
                    <th className="px-4 py-2">Urgency</th>
                    <th className="px-4 py-2">Assigned To</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Submitted</th>
                    <th className="px-4 py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredByTab.map((report, index) => (
                    <tr
                      key={report.id}
                      className={`transition ${
                        index % 2 === 0 ? "bg-gray-50" : "bg-white"
                      } hover:bg-purple-50`}
                    >
                      <td className="border px-4 py-2 font-medium">{report.id}</td>
                      <td className="border px-4 py-2">{report.description}</td>
                      <td className="border px-4 py-2">{report.location}</td>
                      <td className="border px-4 py-2">{report.category || "N/A"}</td>
                      <td className="border px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded-full text-white text-xs ${
                            report.urgency === "High"
                              ? "bg-red-500"
                              : report.urgency === "Urgent"
                              ? "bg-orange-500"
                              : report.urgency === "Moderate"
                              ? "bg-yellow-500"
                              : "bg-green-500"
                          }`}
                        >
                          {report.urgency || "Normal"}
                        </span>
                      </td>
                      <td className="border px-4 py-2 font-medium">
                        {report.workername || <em className="text-gray-400">Unassigned</em>}
                      </td>
                      <td className="border px-4 py-2">
                        <span
                          className={`px-2 py-1 rounded-full text-white text-xs ${
                            report.status === "pending"
                              ? "bg-orange-500"
                              : report.status === "assigned"
                              ? "bg-purple-500"
                              : "bg-green-500"
                          }`}
                        >
                          {report.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="border px-4 py-2">
                        {new Date(report.created_at).toLocaleString()}
                      </td>
                      <td className="border px-4 py-2">
                        {report.status !== "completed" && (
                          <button
                            onClick={() => {
                              setSelectedReportId(report.id);
                              setShowModal(true);
                              fetchWorkers();
                            }}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-md hover:scale-105 transform transition shadow-md text-sm"
                          >
                            Assign
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Live Map */}
            <LiveMap reports={reports} />

            {/* Modal */}
            {showModal && (
              <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
                <div className="bg-white p-6 rounded-xl shadow-2xl max-w-md w-full">
                  <h3 className="text-xl font-bold mb-4 text-purple-700 drop-shadow-md">
                    Assign to Worker
                  </h3>
                  <select
                    onChange={(e) => setSelectedWorkerId(Number(e.target.value))}
                    className="w-full mb-4 px-3 py-2 border rounded-md focus:ring-2 focus:ring-purple-400"
                  >
                    <option value="">-- Choose a worker --</option>
                    {workers.map((worker) => (
                      <option
                        key={worker.id}
                        value={worker.id}
                        disabled={!worker.availability}
                      >
                        {worker.name} ({worker.email}){" "}
                        {worker.availability ? "" : "— Unavailable"}
                      </option>
                    ))}
                  </select>
                  <div className="flex justify-end space-x-3">
                    <button
                      className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded shadow-sm"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded shadow-md hover:scale-105 transform transition"
                      onClick={handleAssign}
                      disabled={!selectedWorkerId}
                    >
                      Assign
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
