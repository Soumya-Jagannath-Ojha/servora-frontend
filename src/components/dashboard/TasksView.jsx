import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchTasks, createTask, updateTask, deleteTask } from "../../store/slices/taskSlice";

const TasksView = () => {
  const dispatch = useDispatch();
  const { projects } = useSelector((state) => state.projects);
  const { tasks, loading } = useSelector((state) => state.tasks);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      const p = projects[0].project || projects[0];
      setSelectedProjectId(p._id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (selectedProjectId) {
      dispatch(fetchTasks(selectedProjectId));
    }
  }, [dispatch, selectedProjectId]);

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !selectedProjectId) return;
    dispatch(createTask({ 
      projectId: selectedProjectId, 
      taskData: { title: newTaskTitle, status: 'todo' } 
    })).then(() => {
      setNewTaskTitle("");
      setIsTaskModalOpen(false);
    });
  };

  const handleToggleStatus = (task) => {
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    dispatch(updateTask({
      projectId: selectedProjectId,
      taskId: task._id,
      taskData: { ...task, status: newStatus }
    }));
  };

  const handleDeleteTask = (taskId) => {
    if(window.confirm("Are you sure you want to delete this task?")) {
      dispatch(deleteTask({ projectId: selectedProjectId, taskId }));
    }
  };

  return (
    <div className="space-y-10 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">Tasks</h2>
          <p className="text-[11px] text-gray-500 font-bold mt-1">Manage project tasks and subtasks</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {projects.length > 0 && (
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="h-11 bg-white dark:bg-[#151426] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-xl px-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>Select Project</option>
              {projects.map(p => {
                const proj = p.project || p;
                return (
                  <option key={proj._id} value={proj._id}>{proj.name}</option>
                );
              })}
            </select>
          )}

          <button 
            onClick={() => setIsTaskModalOpen(true)}
            className="h-11 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md shadow-blue-500/20 shrink-0"
            disabled={!selectedProjectId}
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {!selectedProjectId ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 border border-dashed border-gray-100 dark:border-white/5 rounded-3xl">
          <span className="material-symbols-outlined text-6xl mb-4 animate-float">folder</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Select a Project</h2>
          <p className="text-xs text-center max-w-xs mt-1 text-gray-400">Please select a project to view its tasks.</p>
        </div>
      ) : loading && tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 border border-dashed border-gray-100 dark:border-white/5 rounded-3xl">
          <span className="material-symbols-outlined text-6xl mb-4 animate-float">assignment</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">No Tasks Found</h2>
          <p className="text-xs text-center max-w-xs mt-1 text-gray-400">Create a task to get started.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#151426] rounded-3xl border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm">
          <div className="grid grid-cols-12 text-[10px] font-black text-gray-400 uppercase tracking-widest p-5 border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5">
            <div className="col-span-6 sm:col-span-8">Task Name</div>
            <div className="col-span-3 sm:col-span-2 text-center">Status</div>
            <div className="col-span-3 sm:col-span-2 text-right">Actions</div>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {tasks.map(task => (
              <div key={task._id} className="grid grid-cols-12 items-center p-5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                <div className="col-span-6 sm:col-span-8 flex items-center gap-4">
                   <button 
                      onClick={() => handleToggleStatus(task)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${task.status === 'completed' ? 'bg-blue-500 border-blue-500 text-white' : 'border-gray-300 dark:border-white/20'}`}
                    >
                      {task.status === 'completed' && <span className="material-symbols-outlined text-[14px] font-black">done</span>}
                    </button>
                    <p className={`text-sm font-bold transition-all ${task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white group-hover:text-blue-500'}`}>
                      {task.title}
                    </p>
                </div>
                <div className="col-span-3 sm:col-span-2 flex justify-center">
                   <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                      task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' 
                      : task.status === 'in_progress' ? 'bg-blue-500/10 text-blue-500' 
                      : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {task.status || 'todo'}
                    </span>
                </div>
                <div className="col-span-3 sm:col-span-2 flex justify-end">
                   <button onClick={() => handleDeleteTask(task._id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                     <span className="material-symbols-outlined text-lg">delete</span>
                   </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" onClick={() => setIsTaskModalOpen(false)}></div>
          <div className="relative bg-white dark:bg-[#0b0a19] rounded-3xl w-full max-w-md p-6 shadow-2xl animate-scale-up border border-gray-100 dark:border-white/10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">Create Task</h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateTask}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest mb-2">Task Title</label>
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Enter task title..."
                    className="w-full h-12 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    autoFocus
                  />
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
                  disabled={!newTaskTitle.trim() || loading}
                  className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white text-sm font-black rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                >
                  {loading ? 'Creating...' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksView;
