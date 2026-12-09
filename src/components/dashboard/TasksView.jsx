import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Search,
  SlidersHorizontal,
  Plus,
  Trash2,
  Folder,
  Users,
  Clock,
  X,
} from "lucide-react";
import {
  fetchAllProjectTasks,
  createTask,
  deleteTask,
} from "../../store/slices/taskSlice";
import { apiUrl } from "../../utils/config";
import { TableRowsSkeleton } from "../common/Skeletons";
import Pagination from "../common/Pagination";
import TaskDetailModal from "./TaskDetailModal";

const TASK_STATUS_OPTIONS = [
  "All",
  "Todo",
  "In Progress",
  "Completed",
  "Approved",
  "Rejected",
  "On Hold",
];

const getStatusBadge = (status) => {
  switch (status) {
    case "Completed":
    case "Approved":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
    case "In Progress":
      return "bg-blue-500/15 text-blue-700 dark:text-blue-400";
    case "Rejected":
      return "bg-red-500/15 text-red-700 dark:text-red-400";
    case "On Hold":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-400";
    default:
      return "bg-gray-200/80 dark:bg-white/10 text-gray-700 dark:text-gray-300";
  }
};

const getPriorityStyle = (priority) => {
  switch (priority) {
    case "Critical":
      return "text-red-600 dark:text-red-400";
    case "High":
      return "text-amber-600 dark:text-amber-400";
    case "Medium":
      return "text-blue-600 dark:text-blue-400";
    default:
      return "text-gray-500 dark:text-gray-400";
  }
};

const getInitials = (member) => {
  const name = member?.fullName || member?.username || member?.email || "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const TasksView = () => {
  const dispatch = useDispatch();
  const { projects = [] } = useSelector((state) => state.projects);
  const { tasks = [], pagination = {}, loading } = useSelector((state) => state.tasks);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedProjectFilter, setSelectedProjectFilter] = useState("ALL");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  const [members, setMembers] = useState([]);
  const [detailTarget, setDetailTarget] = useState(null); // { task, project }

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [targetProjectId, setTargetProjectId] = useState("");
  const [newTaskForm, setNewTaskForm] = useState({
    title: "",
    description: "",
    plannedHours: "",
    priority: "Low",
    status: "Todo",
    startDate: "",
    endDate: "",
    checklist: [],
    assignedTo: [],
  });
  const [newChecklistItem, setNewChecklistItem] = useState("");

  const normalizedProjects = useMemo(
    () => projects.map((item) => item.project || item).filter((p) => p?._id),
    [projects]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    dispatch(
      fetchAllProjectTasks({
        page,
        limit: 10,
        search: debouncedSearch,
        projectId: selectedProjectFilter,
        status: selectedStatusFilter,
      })
    );
  }, [dispatch, page, debouncedSearch, selectedProjectFilter, selectedStatusFilter]);

  useEffect(() => {
    if (normalizedProjects.length > 0 && !targetProjectId) {
      setTargetProjectId(normalizedProjects[0]._id);
    }
  }, [normalizedProjects, targetProjectId]);

  useEffect(() => {
    const loadMembers = async () => {
      try {
        const res = await axios.get(`${apiUrl}/api/v1/workspace/members`, {
          withCredentials: true,
        });
        if (res.data?.success) {
          setMembers(res.data.data?.members || []);
        }
      } catch (err) {
        console.error("Failed to load workspace members:", err);
      }
    };
    loadMembers();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Map tasks with their resolved project object
  const filteredTasks = useMemo(() => {
    return tasks.map((task) => {
      const pid = typeof task.project === "object" ? task.project?._id : task.project;
      const fallbackProject = normalizedProjects.find((p) => p._id === pid);
      const proj =
        typeof task.project === "object" && task.project?.name
          ? task.project
          : fallbackProject || { _id: pid, name: "Project" };
      return { task, project: proj };
    });
  }, [tasks, normalizedProjects]);

  const activeFilterCount =
    (selectedProjectFilter !== "ALL" ? 1 : 0) +
    (selectedStatusFilter !== "All" ? 1 : 0);

  const openCreateModal = () => {
    setTargetProjectId(
      selectedProjectFilter !== "ALL"
        ? selectedProjectFilter
        : normalizedProjects[0]?._id || ""
    );
    setIsTaskModalOpen(true);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskForm.title.trim() || !targetProjectId) return;

    const payload = {
      ...newTaskForm,
      plannedHours: newTaskForm.plannedHours ? Number(newTaskForm.plannedHours) : undefined,
    };

    try {
      await dispatch(
        createTask({
          projectId: targetProjectId,
          taskData: payload,
        })
      ).unwrap();
      toast.success("Task created");
      setNewTaskForm({
        title: "",
        description: "",
        plannedHours: "",
        priority: "Low",
        status: "Todo",
        startDate: "",
        endDate: "",
        checklist: [],
        assignedTo: [],
      });
      setIsTaskModalOpen(false);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to create task");
    }
  };

  const handleToggleAssigneeInForm = (memberId) => {
    setNewTaskForm((prev) => {
      const exists = prev.assignedTo.includes(memberId);
      return {
        ...prev,
        assignedTo: exists
          ? prev.assignedTo.filter((id) => id !== memberId)
          : [...prev.assignedTo, memberId],
      };
    });
  };

  const handleAddChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setNewTaskForm((prev) => ({
        ...prev,
        checklist: [...prev.checklist, { title: newChecklistItem.trim(), isCompleted: false }],
      }));
      setNewChecklistItem("");
    }
  };

  const handleRemoveChecklistItem = (index) => {
    setNewTaskForm((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((_, i) => i !== index),
    }));
  };

  const handleDeleteTask = (e, projectId, taskId) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this task?")) {
      dispatch(deleteTask({ projectId, taskId }));
    }
  };

  

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold dark:text-white tracking-tight">
            Tasks
          </h2>
          <p className="text-[11px] text-gray-500 font-semibold mt-1">
            {pagination.total ?? filteredTasks.length}{" "}
            {(pagination.total ?? filteredTasks.length) === 1 ? "task" : "tasks"} across{" "}
            {normalizedProjects.length}{" "}
            {normalizedProjects.length === 1 ? "project" : "projects"}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={normalizedProjects.length === 0}
          className="h-11 px-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-black rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md shadow-blue-500/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Task</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by project or task name..."
            className="w-full h-11 pl-10 pr-9 bg-white dark:bg-[#151426] border border-gray-200 dark:border-white/10 rounded-full text-xs font-semibold text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Button + Popover */}
        <div className="relative" ref={filterRef}>
          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            className={`h-11 px-4 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all shadow-sm ${
              activeFilterCount > 0 || filterOpen
                ? "bg-blue-50 dark:bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400"
                : "bg-white dark:bg-[#151426] border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {filterOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#151426] border border-gray-100 dark:border-white/10 rounded-2xl shadow-xl shadow-gray-200/60 dark:shadow-black/60 p-4 space-y-4 z-30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-gray-400">
                  Filter Tasks
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProjectFilter("ALL");
                      setSelectedStatusFilter("All");
                      setPage(1);
                    }}
                    className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Project Dropdown */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Project
                </label>
                <select
                  value={selectedProjectFilter}
                  onChange={(e) => {
                    setSelectedProjectFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-10 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3 text-xs font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500"
                >
                  <option value="ALL" className="bg-white dark:bg-[#151426]">
                    All Projects
                  </option>
                  {normalizedProjects.map((proj) => (
                    <option
                      key={proj._id}
                      value={proj._id}
                      className="bg-white dark:bg-[#151426]"
                    >
                      {proj.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Dropdown */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Task Status
                </label>
                <select
                  value={selectedStatusFilter}
                  onChange={(e) => {
                    setSelectedStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-10 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3 text-xs font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500"
                >
                  {TASK_STATUS_OPTIONS.map((status) => (
                    <option
                      key={status}
                      value={status}
                      className="bg-white dark:bg-[#151426]"
                    >
                      {status === "All" ? "All Statuses" : status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tasks Table */}
      {normalizedProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 border border-dashed border-gray-200 dark:border-white/10 rounded-3xl">
          <Folder className="w-12 h-12 mb-3 text-gray-300 dark:text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            No Projects Found
          </h3>
          <p className="text-xs text-center max-w-xs mt-1 text-gray-400">
            Create a project first to start adding and assigning tasks.
          </p>
        </div>
      ) : loading ? (
        <TableRowsSkeleton rows={6} />
      ) : filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 bg-white dark:bg-[#151426] border border-gray-100 dark:border-white/5 rounded-3xl">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            No tasks match your search or filters
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Try clearing your search or adjusting the project/status filter.
          </p>
          {(searchQuery || activeFilterCount > 0) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedProjectFilter("ALL");
                setSelectedStatusFilter("All");
                setPage(1);
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
            >
              Clear Search & Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-[#151426] rounded-3xl border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-white/[0.03] border-b border-gray-100 dark:border-white/5 text-[11px] font-bold text-gray-500 dark:text-gray-400">
                  <th className="py-3.5 pl-6 pr-4">Project</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Assignee</th>
                  <th className="py-3.5 px-4">Due date</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 pl-4 pr-6 text-right">
                    <button
                      type="button"
                      onClick={openCreateModal}
                      title="Create Task"
                      className="w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center justify-center transition-colors shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {filteredTasks.map(({ task, project }) => {
                  const assignees = Array.isArray(task.assignedTo) ? task.assignedTo : [];
                  return (
                    <tr
                      key={task._id}
                      onClick={() => setDetailTarget({ task, project })}
                      className="hover:bg-gray-50/80 dark:hover:bg-white/[0.03] transition-colors cursor-pointer group"
                    >
                      {/* Project */}
                      <td className="py-4 pl-6 pr-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300">
                          <Folder className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate max-w-[160px]">{project.name}</span>
                        </span>
                      </td>

                      {/* Task Name */}
                      <td className="py-4 px-4">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {task.title}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap ${getStatusBadge(
                            task.status
                          )}`}
                        >
                          {task.status || "Todo"}
                        </span>
                      </td>

                      {/* Assignee */}
                      <td className="py-4 px-4">
                        {assignees.length > 0 ? (
                          <div className="flex -space-x-2">
                            {assignees.slice(0, 3).map((person, idx) => {
                              const memberObj =
                                typeof person === "object"
                                  ? person
                                  : members.find((m) => m._id === person);
                              return (
                                <span
                                  key={memberObj?._id || idx}
                                  title={
                                    memberObj?.fullName || memberObj?.username || "Assignee"
                                  }
                                  className="w-7 h-7 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#151426]"
                                >
                                  {getInitials(memberObj)}
                                </span>
                              );
                            })}
                            {assignees.length > 3 && (
                              <span className="w-7 h-7 rounded-full bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#151426]">
                                +{assignees.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                            <Users className="w-3.5 h-3.5" />
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* Due Date */}
                      <td className="py-4 px-4 text-xs font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">
                        {task.endDate
                          ? new Date(task.endDate).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>

                      {/* Priority */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${getPriorityStyle(
                            task.priority
                          )}`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {task.priority || "Low"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 pl-4 pr-6 text-right">
                        <button
                          type="button"
                          onClick={(e) => handleDeleteTask(e, project._id, task._id)}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <Pagination pagination={pagination} onPageChange={(newPage) => setPage(newPage)} />
        </>
      )}

      {/* Create Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 dark:bg-black/60 backdrop-blur-sm"
            onClick={() => setIsTaskModalOpen(false)}
          />
          <div className="relative bg-white dark:bg-[#0b0a19] rounded-3xl w-full max-w-2xl p-6 shadow-2xl animate-scale-in border border-gray-100 dark:border-white/10 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold dark:text-white">Create Task</h3>
              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTask}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                    Project *
                  </label>
                  <select
                    value={targetProjectId}
                    onChange={(e) => setTargetProjectId(e.target.value)}
                    required
                    className="w-full h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="" disabled>
                      Select Project
                    </option>
                    {normalizedProjects.map((proj) => (
                      <option
                        key={proj._id}
                        value={proj._id}
                        className="bg-white dark:bg-[#121124]"
                      >
                        {proj.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    value={newTaskForm.title}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                    placeholder="Enter task title..."
                    className="w-full h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    autoFocus
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                    Description
                  </label>
                  <textarea
                    value={newTaskForm.description}
                    onChange={(e) =>
                      setNewTaskForm({ ...newTaskForm, description: e.target.value })
                    }
                    placeholder="Enter task description..."
                    rows={3}
                    className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                {/* Assign To */}
                <div>
                  <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                    Assign To
                  </label>
                  {members.length === 0 ? (
                    <p className="text-xs text-gray-400">No workspace members available.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {members.map((m) => {
                        const selected = newTaskForm.assignedTo.includes(m._id);
                        return (
                          <button
                            key={m._id}
                            type="button"
                            onClick={() => handleToggleAssigneeInForm(m._id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-all ${
                              selected
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-blue-500/40"
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                                selected
                                  ? "bg-white/20 text-white"
                                  : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                              }`}
                            >
                              {getInitials(m)}
                            </span>
                            <span>{m.fullName || m.username || m.email}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                      Status
                    </label>
                    <select
                      value={newTaskForm.status}
                      onChange={(e) => setNewTaskForm({ ...newTaskForm, status: e.target.value })}
                      className="w-full h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                      Priority
                    </label>
                    <select
                      value={newTaskForm.priority}
                      onChange={(e) => setNewTaskForm({ ...newTaskForm, priority: e.target.value })}
                      className="w-full h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                      Planned Hours
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newTaskForm.plannedHours}
                      onChange={(e) =>
                        setNewTaskForm({ ...newTaskForm, plannedHours: e.target.value })
                      }
                      placeholder="e.g. 10"
                      className="w-full h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={newTaskForm.startDate}
                      onChange={(e) =>
                        setNewTaskForm({ ...newTaskForm, startDate: e.target.value })
                      }
                      className="w-full h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={newTaskForm.endDate}
                      onChange={(e) => setNewTaskForm({ ...newTaskForm, endDate: e.target.value })}
                      className="w-full h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold dark:text-white uppercase tracking-widest mb-2">
                    Checklist
                  </label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={newChecklistItem}
                      onChange={(e) => setNewChecklistItem(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && (e.preventDefault(), handleAddChecklistItem())
                      }
                      placeholder="Add checklist item..."
                      className="flex-1 h-11 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-semibold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddChecklistItem}
                      className="h-11 px-4 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 rounded-xl text-sm font-semibold transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  {newTaskForm.checklist.length > 0 && (
                    <ul className="space-y-2">
                      {newTaskForm.checklist.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between bg-gray-50 dark:bg-white/5 p-3 rounded-xl border border-gray-200 dark:border-white/5 text-sm"
                        >
                          <span>{item.title}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveChecklistItem(idx)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="flex-1 h-12 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-900 dark:text-white text-sm font-black rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTaskForm.title.trim() || !targetProjectId || loading}
                  className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white text-sm font-black rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                >
                  {loading ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={detailTarget?.task}
        project={detailTarget?.project}
        members={members}
        onClose={() => setDetailTarget(null)}
      />
    </div>
  );
};

export default TasksView;
