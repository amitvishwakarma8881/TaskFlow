import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LayoutGrid,
  ListChecks,
  Clock,
  CheckCircle2,
  AlertOctagon,
  Search,
} from "lucide-react";
import api from "../utils/api";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import ProjectCard from "../components/ProjectCard";

function UserDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const tabs = [
    { key: "overview", label: "Overview", icon: LayoutGrid },
    { key: "tasks", label: "My Tasks", icon: ListChecks },
  ];

  const loadAll = async () => {
    try {
      const [projRes, statsRes] = await Promise.all([
        api.get("/projects/mine", { params: { status: statusFilter, search } }),
        api.get("/projects/stats"),
      ]);
      setProjects(projRes.data);
      setStats(statsRes.data);
    } catch (err) {
      toast.error("Failed to load your tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  useEffect(() => {
    const delay = setTimeout(() => loadAll(), 300);
    return () => clearTimeout(delay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/projects/${id}/status`, { status });
      toast.success("Status updated");
      loadAll();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleAddComment = async (id, text) => {
    try {
      await api.post(`/projects/${id}/comments`, { text });
      loadAll();
    } catch (err) {
      toast.error("Failed to add comment");
    }
  };

  return (
    <div className="flex">
      <Sidebar tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} title="Member Workspace" />

      <main className="flex-1 p-6 lg:p-8 max-w-[1400px] mx-auto w-full">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            {activeTab === "overview" ? "My Dashboard" : "My Tasks"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {activeTab === "overview"
              ? "Here's what's on your plate today"
              : "Track and update the status of your assigned tasks"}
          </p>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard icon={ListChecks} label="Assigned to Me" value={stats.total} color="bg-primary-500" />
            <StatCard icon={Clock} label="Pending" value={stats.pending} color="bg-amber-500" />
            <StatCard icon={LayoutGrid} label="In Progress" value={stats.inProgress} color="bg-blue-500" />
            <StatCard icon={CheckCircle2} label="Completed" value={stats.completed} color="bg-emerald-500" />
          </div>
        )}

        {stats?.overdue > 0 && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-100 rounded-lg px-4 py-3 mb-6 text-sm">
            <AlertOctagon size={18} />
            You have {stats.overdue} overdue task{stats.overdue > 1 ? "s" : ""}. Please review them below.
          </div>
        )}

        {activeTab === "tasks" && (
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search my tasks..."
                className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        )}

        {loading ? (
          <p className="text-gray-500 text-center py-10">Loading your tasks...</p>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">No tasks assigned to you yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {(activeTab === "overview" ? projects.slice(0, 6) : projects).map((p) => (
              <ProjectCard
                key={p._id}
                project={p}
                isAdmin={false}
                onStatusChange={handleStatusChange}
                onAddComment={handleAddComment}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default UserDashboard;
