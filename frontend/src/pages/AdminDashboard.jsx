import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LayoutGrid,
  PlusCircle,
  Users as UsersIcon,
  ListChecks,
  Clock,
  CheckCircle2,
  AlertOctagon,
  Search,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import api from "../utils/api";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import ProjectCard from "../components/ProjectCard";
import ProjectModal from "../components/ProjectModal";

const COLORS = ["#f59e0b", "#3b82f6", "#10b981"];

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const tabs = [
    { key: "overview", label: "Overview", icon: LayoutGrid },
    { key: "projects", label: "All Projects", icon: ListChecks },
    { key: "team", label: "Team", icon: UsersIcon },
  ];

  const loadAll = async () => {
    try {
      const [projRes, userRes, statsRes] = await Promise.all([
        api.get("/projects", { params: { status: statusFilter, search } }),
        api.get("/users"),
        api.get("/projects/stats"),
      ]);
      setProjects(projRes.data);
      setUsers(userRes.data);
      setStats(statsRes.data);
    } catch (err) {
      toast.error("Failed to load dashboard data");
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

  const handleCreateOrUpdate = async (form) => {
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject._id}`, form);
        toast.success("Project updated");
      } else {
        await api.post("/projects", form);
        toast.success("Project created");
      }
      setModalOpen(false);
      setEditingProject(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project? This cannot be undone.")) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success("Project deleted");
      loadAll();
    } catch (err) {
      toast.error("Failed to delete project");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/projects/${id}/status`, { status });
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

  const pieData = stats
    ? [
        { name: "Pending", value: stats.pending },
        { name: "In Progress", value: stats.inProgress },
        { name: "Completed", value: stats.completed },
      ]
    : [];

  const teamLoad = users.map((u) => ({
    name: u.name.split(" ")[0],
    tasks: projects.filter((p) => (p.assignedTo?._id || p.assignedTo) === u._id).length,
  }));

  return (
    <div className="flex">
      <Sidebar tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} title="Admin Console" />

      <main className="flex-1 p-6 lg:p-8 max-w-[1400px] mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "projects" && "All Projects"}
              {activeTab === "team" && "Team Members"}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {activeTab === "overview" && "A snapshot of everything happening across your projects"}
              {activeTab === "projects" && "Create, assign, and manage all projects"}
              {activeTab === "team" && "View workload distribution across your team"}
            </p>
          </div>
          {activeTab === "projects" && (
            <button
              onClick={() => {
                setEditingProject(null);
                setModalOpen(true);
              }}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-4 py-2.5 rounded-lg transition"
            >
              <PlusCircle size={18} />
              New Project
            </button>
          )}
        </div>

        {stats && (activeTab === "overview" || activeTab === "projects") && (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
            <StatCard icon={ListChecks} label="Total Projects" value={stats.total} color="bg-primary-500" />
            <StatCard icon={Clock} label="Pending" value={stats.pending} color="bg-amber-500" />
            <StatCard icon={LayoutGrid} label="In Progress" value={stats.inProgress} color="bg-blue-500" />
            <StatCard icon={CheckCircle2} label="Completed" value={stats.completed} color="bg-emerald-500" />
            <StatCard icon={AlertOctagon} label="Overdue" value={stats.overdue} color="bg-red-500" />
            <StatCard icon={UsersIcon} label="Team Size" value={users.length} color="bg-purple-500" />
          </div>
        )}

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4">Project Status Breakdown</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4">Tasks per Team Member</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={teamLoad}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="tasks" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {(activeTab === "overview" || activeTab === "projects") && (
          <>
            {activeTab === "projects" && (
              <div className="flex flex-col sm:flex-row gap-3 mb-5">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search projects..."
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
              <p className="text-gray-500 text-center py-10">Loading projects...</p>
            ) : projects.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">No projects found. Create your first one!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {(activeTab === "overview" ? projects.slice(0, 6) : projects).map((p) => (
                  <ProjectCard
                    key={p._id}
                    project={p}
                    isAdmin
                    onEdit={(proj) => {
                      setEditingProject(proj);
                      setModalOpen(true);
                    }}
                    onDelete={handleDelete}
                    onAddComment={handleAddComment}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === "team" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {users.map((u) => {
              const userProjects = projects.filter(
                (p) => (p.assignedTo?._id || p.assignedTo) === u._id
              );
              const completed = userProjects.filter((p) => p.status === "completed").length;
              return (
                <div key={u._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: u.avatarColor }}
                    >
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 border-t border-gray-100 pt-3">
                    <span>Total: <b>{userProjects.length}</b></span>
                    <span>Completed: <b>{completed}</b></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleCreateOrUpdate}
        users={users}
        initialData={editingProject}
      />
    </div>
  );
}

export default AdminDashboard;
