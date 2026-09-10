import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchNotes, createNote, updateNote, deleteNote } from "../../store/slices/noteSlice";

const NotesView = () => {
  const dispatch = useDispatch();
  const { projects } = useSelector((state) => state.projects);
  const { notes, loading } = useSelector((state) => state.notes);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");

  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      const p = projects[0].project || projects[0];
      setSelectedProjectId(p._id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (selectedProjectId) {
      dispatch(fetchNotes(selectedProjectId));
    }
  }, [dispatch, selectedProjectId]);

  const handleCreateNote = (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteContent.trim() || !selectedProjectId) return;
    dispatch(createNote({ 
      projectId: selectedProjectId, 
      noteData: { title: newNoteTitle, content: newNoteContent } 
    })).then(() => {
      setNewNoteTitle("");
      setNewNoteContent("");
      setIsNoteModalOpen(false);
    });
  };

  const handleDeleteNote = (noteId) => {
    if(window.confirm("Are you sure you want to delete this note?")) {
      dispatch(deleteNote({ projectId: selectedProjectId, noteId }));
    }
  };

  return (
    <div className="space-y-10 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">Notes</h2>
          <p className="text-[11px] text-gray-500 font-bold mt-1">Keep track of important project documentation</p>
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
            onClick={() => setIsNoteModalOpen(true)}
            className="h-11 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md shadow-emerald-500/20 shrink-0"
            disabled={!selectedProjectId}
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>Create Note</span>
          </button>
        </div>
      </div>

      {!selectedProjectId ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 border border-dashed border-gray-100 dark:border-white/5 rounded-3xl">
          <span className="material-symbols-outlined text-6xl mb-4 animate-float">folder</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Select a Project</h2>
          <p className="text-xs text-center max-w-xs mt-1 text-gray-400">Please select a project to view its notes.</p>
        </div>
      ) : loading && notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 border border-dashed border-gray-100 dark:border-white/5 rounded-3xl">
          <span className="material-symbols-outlined text-6xl mb-4 animate-float">description</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">No Notes Found</h2>
          <p className="text-xs text-center max-w-xs mt-1 text-gray-400">Create a note to start documenting.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map(note => (
            <div key={note._id} className="bg-white dark:bg-[#151426] p-6 rounded-[32px] border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-md transition-shadow group relative">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-emerald-500">sticky_note_2</span>
                </div>
                <button onClick={() => handleDeleteNote(note._id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100">
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>
              </div>
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 line-clamp-1">{note.title}</h3>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 line-clamp-4 leading-relaxed">{note.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* Create Note Modal */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" onClick={() => setIsNoteModalOpen(false)}></div>
          <div className="relative bg-white dark:bg-[#0b0a19] rounded-3xl w-full max-w-md p-6 shadow-2xl animate-scale-up border border-gray-100 dark:border-white/10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">Create Note</h3>
              <button onClick={() => setIsNoteModalOpen(false)} className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateNote}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest mb-2">Note Title</label>
                  <input
                    type="text"
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    placeholder="Enter note title..."
                    className="w-full h-12 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 text-sm font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest mb-2">Content</label>
                  <textarea
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="Write your note here..."
                    className="w-full h-32 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4 text-sm font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all resize-none custom-scrollbar"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsNoteModalOpen(false)}
                  className="flex-1 h-12 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-900 dark:text-white text-sm font-black rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newNoteTitle.trim() || !newNoteContent.trim() || loading}
                  className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                >
                  {loading ? 'Saving...' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesView;
