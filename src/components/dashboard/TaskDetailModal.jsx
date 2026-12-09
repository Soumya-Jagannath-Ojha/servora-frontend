import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Check,
  Calendar,
  Flag,
  Clock,
  Users,
  Plus,
  Trash2,
  Folder,
  ChevronDown,
  ChevronRight,
  ListChecks,
  Paperclip,
} from "lucide-react";
import {
  fetchTaskDetails,
  updateTask,
  deleteTask,
  createSubtask,
  updateSubtask,
  deleteSubtask,
} from "../../store/slices/taskSlice";
import toast from "react-hot-toast";

const STATUS_OPTIONS = ["Todo", "In Progress", "Completed", "Approved", "Rejected", "On Hold"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Critical"];

const getStatusStyle = (status) => {
  switch (status) {
    case "Completed":
    case "Approved":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    case "In Progress":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
    case "Rejected":
      return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
    case "On Hold":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    default:
      return "bg-gray-500/10 text-gray-600 dark:text-gray-300 border-gray-500/20";
  }
};

const getPriorityStyle = (priority) => {
  switch (priority) {
    case "Critical":
      return "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20";
    case "High":
      return "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20";
    case "Medium":
      return "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20";
    default:
      return "text-gray-500 dark:text-gray-400 bg-gray-500/10 border-gray-500/20";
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

const TaskDetailModal = ({ task, project, members = [], onClose }) => {
  const dispatch = useDispatch();
  const { subtasksMap, selectedTaskDetails, detailsLoading } = useSelector((state) => state.tasks);

  const [isEntered, setIsEntered] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Todo");
  const [priority, setPriority] = useState("Low");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [plannedHours, setPlannedHours] = useState("");
  const [assignedIds, setAssignedIds] = useState([]);
  const [checklist, setChecklist] = useState([]);

  const [assigneeMenuOpen, setAssigneeMenuOpen] = useState(false);
  const [subtasksExpanded, setSubtasksExpanded] = useState(true);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [newChecklistTitle, setNewChecklistTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const assigneeRef = useRef(null);

  const projectId =
    project?._id ||
    (typeof task?.project === "object" ? task.project?._id : task?.project);
  const activeTask =
    selectedTaskDetails?._id === task?._id ? { ...task, ...selectedTaskDetails } : task;
  const projectName =
    project?.name ||
    (typeof activeTask?.project === "object" ? activeTask.project?.name : "");
  const subtasks = task?._id ? subtasksMap[task._id] || activeTask?.subtasks || [] : [];

  useEffect(() => {
    if (!task) {
      setIsEntered(false);
      return;
    }
    const frame = requestAnimationFrame(() => setIsEntered(true));
    if (projectId && task._id) {
      dispatch(fetchTaskDetails({ projectId, taskId: task._id }));
    }
    return () => cancelAnimationFrame(frame);
  }, [dispatch, task?._id, projectId]);

  useEffect(() => {
    if (!activeTask) return;
    setTitle(activeTask.title || "");
    setDescription(activeTask.description || "");
    setStatus(activeTask.status || "Todo");
    setPriority(activeTask.priority || "Low");
    setStartDate(
      activeTask.startDate ? new Date(activeTask.startDate).toISOString().split("T")[0] : ""
    );
    setEndDate(
      activeTask.endDate ? new Date(activeTask.endDate).toISOString().split("T")[0] : ""
    );
    setPlannedHours(activeTask.plannedHours ?? "");
    const ids = Array.isArray(activeTask.assignedTo)
      ? activeTask.assignedTo.map((u) => (typeof u === "object" ? u._id : u)).filter(Boolean)
      : [];
    setAssignedIds(ids);
    setChecklist(Array.isArray(activeTask.checklist) ? activeTask.checklist : []);
  }, [
    activeTask?._id,
    activeTask?.title,
    activeTask?.description,
    activeTask?.status,
    activeTask?.priority,
    activeTask?.startDate,
    activeTask?.endDate,
    activeTask?.plannedHours,
    activeTask?.assignedTo,
    activeTask?.checklist,
  ]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (assigneeRef.current && !assigneeRef.current.contains(e.target)) {
        setAssigneeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!task) return null;

  const persistUpdate = async (patch) => {
    if (!projectId || !task._id) return;
    setSaving(true);
    try {
      await dispatch(
        updateTask({
          projectId,
          taskId: task._id,
          taskData: patch,
        })
      ).unwrap();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to update task");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAssignee = (memberId) => {
    const exists = assignedIds.includes(memberId);
    const updated = exists
      ? assignedIds.filter((id) => id !== memberId)
      : [...assignedIds, memberId];
    setAssignedIds(updated);
    persistUpdate({ assignedTo: updated });
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim() || !projectId) return;
    try {
      await dispatch(
        createSubtask({
          projectId,
          taskId: task._id,
          subtaskData: { title: newSubtaskTitle.trim(), status: "Todo" },
        })
      ).unwrap();
      setNewSubtaskTitle("");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to add subtask");
    }
  };

  const handleToggleSubtask = (st) => {
    const nextStatus = st.status === "Completed" ? "Todo" : "Completed";
    dispatch(
      updateSubtask({
        projectId,
        taskId: task._id,
        subTaskId: st._id || st.subTaskId,
        subtaskData: { status: nextStatus },
      })
    );
  };

  const handleDeleteSubtask = (st) => {
    dispatch(
      deleteSubtask({
        projectId,
        taskId: task._id,
        subTaskId: st._id || st.subTaskId,
      })
    );
  };

  const handleToggleChecklist = (idx) => {
    const updated = checklist.map((item, i) =>
      i === idx ? { ...item, isCompleted: !item.isCompleted } : item
    );
    setChecklist(updated);
    persistUpdate({ checklist: updated });
  };

  const handleAddChecklist = (e) => {
    e.preventDefault();
    if (!newChecklistTitle.trim()) return;
    const updated = [...checklist, { title: newChecklistTitle.trim(), isCompleted: false }];
    setChecklist(updated);
    setNewChecklistTitle("");
    persistUpdate({ checklist: updated });
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this task and its subtasks?")) return;
    await dispatch(deleteTask({ projectId, taskId: task._id }));
    toast.success("Task deleted");
    onClose();
  };

  const assignedMembers = members.filter((m) => assignedIds.includes(m._id));
  const completedSubtasks = subtasks.filter((st) => st.status === "Completed").length;
  const subtaskProgress =
    subtasks.length > 0 ? Math.round((completedSubtasks / subtasks.length) * 100) : 0;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex justify-center items-center p-4 bg-black/60 backdrop-blur-sm font-sans transition-opacity duration-200 ease-out ${
        isEntered ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div
        className={`w-full max-w-3xl max-h-[90vh] bg-white dark:bg-[#121124] rounded-[32px] border border-gray-100 dark:border-white/10 shadow-2xl relative z-10 flex flex-col overflow-hidden transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
          isEntered ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-3"
        }`}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 px-7 pt-6 pb-4 border-b border-gray-100 dark:border-white/5 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5">
            {projectName && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold border border-blue-500/20">
                <Folder className="w-3.5 h-3.5" />
                {projectName}
              </span>
            )}
            {saving && (
              <span className="text-[11px] font-semibold text-blue-500">Saving...</span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDelete}
              title="Delete task"
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div data-lenis-prevent className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-7 space-y-7">
          {/* Task Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (title.trim() && title.trim() !== activeTask.title) {
                  persistUpdate({ title: title.trim() });
                }
              }}
              className="w-full bg-transparent text-2xl font-semibold text-gray-900 dark:text-white focus:outline-none border-b border-transparent focus:border-blue-500/40 pb-1 transition-colors"
            />
          </div>

          {/* 2-Column Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50/70 dark:bg-white/[0.03] p-5 rounded-2xl border border-gray-100 dark:border-white/5">
            {/* Status */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Status
              </span>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  persistUpdate({ status: e.target.value });
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border outline-none cursor-pointer transition-colors ${getStatusStyle(
                  status
                )}`}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-white dark:bg-[#121124] text-gray-900 dark:text-white">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Assignees */}
            <div className="flex items-center justify-between gap-3 relative" ref={assigneeRef}>
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <Users className="w-3.5 h-3.5" />
                Assignees
              </span>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {assignedMembers.map((m) => (
                  <span
                    key={m._id}
                    title={m.fullName || m.username}
                    className="w-7 h-7 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#121124]"
                  >
                    {getInitials(m)}
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setAssigneeMenuOpen((prev) => !prev)}
                  className="h-7 px-2.5 rounded-full bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 text-[11px] font-semibold text-gray-700 dark:text-gray-200 hover:border-blue-500/40 flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>{assignedMembers.length > 0 ? "Edit" : "Assign"}</span>
                </button>
              </div>

              {assigneeMenuOpen && (
                <div className="absolute right-0 top-9 w-64 bg-white dark:bg-[#16152c] border border-gray-100 dark:border-white/10 rounded-2xl shadow-xl p-2 z-30 max-h-56 overflow-y-auto custom-scrollbar">
                  <p className="px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Assign Team Members
                  </p>
                  {members.length === 0 ? (
                    <p className="px-2.5 py-2 text-xs text-gray-400">No workspace members found</p>
                  ) : (
                    members.map((m) => {
                      const selected = assignedIds.includes(m._id);
                      return (
                        <button
                          key={m._id}
                          type="button"
                          onClick={() => handleToggleAssignee(m._id)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            selected
                              ? "bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400"
                              : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-6 h-6 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                              {getInitials(m)}
                            </span>
                            <span className="truncate">{m.fullName || m.username || m.email}</span>
                          </div>
                          {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Dates */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-2 shrink-0">
                <Calendar className="w-3.5 h-3.5" />
                Dates
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    persistUpdate({ startDate: e.target.value || null });
                  }}
                  className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-2 py-1 text-[11px] font-semibold text-gray-700 dark:text-gray-200 outline-none focus:border-blue-500"
                />
                <span className="text-gray-400 text-xs">→</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    persistUpdate({ endDate: e.target.value || null });
                  }}
                  className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-2 py-1 text-[11px] font-semibold text-gray-700 dark:text-gray-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Priority */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <Flag className="w-3.5 h-3.5" />
                Priority
              </span>
              <select
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  persistUpdate({ priority: e.target.value });
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border outline-none cursor-pointer transition-colors ${getPriorityStyle(
                  priority
                )}`}
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-white dark:bg-[#121124] text-gray-900 dark:text-white">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Planned Hours */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                Planned Hours
              </span>
              <input
                type="number"
                min="0"
                value={plannedHours}
                onChange={(e) => setPlannedHours(e.target.value)}
                onBlur={() => {
                  const num = plannedHours === "" ? undefined : Number(plannedHours);
                  if (num !== activeTask.plannedHours) {
                    persistUpdate({ plannedHours: num });
                  }
                }}
                placeholder="0 hrs"
                className="w-24 text-right bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-2.5 py-1 text-xs font-semibold text-gray-800 dark:text-gray-200 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => {
                if (description !== (activeTask.description || "")) {
                  persistUpdate({ description });
                }
              }}
              rows={3}
              placeholder="Add task details..."
              className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-4 text-sm text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none"
            />
          </div>

          {/* Subtasks */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setSubtasksExpanded((prev) => !prev)}
              className="w-full flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                {subtasksExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
                  Subtasks ({subtasks.length})
                </span>
              </div>
              {subtasks.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-300"
                      style={{ width: `${subtaskProgress}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-gray-400">
                    {completedSubtasks}/{subtasks.length}
                  </span>
                </div>
              )}
            </button>

            {subtasksExpanded && (
              <div className="space-y-2 pl-1">
                {detailsLoading && subtasks.length === 0 ? (
                  <div className="space-y-2">
                    <div className="h-10 rounded-xl skeleton" />
                    <div className="h-10 rounded-xl skeleton" />
                  </div>
                ) : (
                  subtasks.map((st) => {
                    const done = st.status === "Completed";
                    return (
                      <div
                        key={st._id || st.subTaskId}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleToggleSubtask(st)}
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              done
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "border-gray-300 dark:border-white/20 hover:border-blue-500"
                            }`}
                          >
                            {done && <Check className="w-3 h-3" />}
                          </button>
                          <span
                            className={`text-xs font-semibold truncate ${
                              done ? "line-through text-gray-400" : "text-gray-800 dark:text-gray-200"
                            }`}
                          >
                            {st.title}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubtask(st)}
                          className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}

                <form onSubmit={handleAddSubtask} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    placeholder="Add a subtask..."
                    className="flex-1 h-10 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 text-xs font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!newSubtaskTitle.trim()}
                    className="h-10 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    Add
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Checklist */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
              <ListChecks className="w-4 h-4" />
              <span>Checklist ({checklist.length})</span>
            </div>
            {checklist.length > 0 && (
              <div className="space-y-2">
                {checklist.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleToggleChecklist(idx)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 text-left"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                        item.isCompleted
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-gray-300 dark:border-white/20"
                      }`}
                    >
                      {item.isCompleted && <Check className="w-3 h-3" />}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        item.isCompleted ? "line-through text-gray-400" : "text-gray-800 dark:text-gray-200"
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={handleAddChecklist} className="flex gap-2">
              <input
                type="text"
                value={newChecklistTitle}
                onChange={(e) => setNewChecklistTitle(e.target.value)}
                placeholder="Add checklist item..."
                className="flex-1 h-10 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 text-xs font-semibold text-gray-900 dark:text-white outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!newChecklistTitle.trim()}
                className="h-10 px-4 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 disabled:opacity-40 text-gray-800 dark:text-white text-xs font-bold rounded-xl transition-colors"
              >
                Add
              </button>
            </form>
          </div>

          {/* Attachments */}
          {Array.isArray(activeTask.attachments) && activeTask.attachments.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
                <Paperclip className="w-4 h-4" />
                <span>Attachments ({activeTask.attachments.length})</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeTask.attachments.map((att, idx) => (
                  <a
                    key={idx}
                    href={att.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Attachment {idx + 1}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TaskDetailModal;
