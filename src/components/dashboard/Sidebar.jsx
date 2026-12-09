import React, { useEffect, useState } from "react";
import {
  LayoutGrid,
  Folder,
  ClipboardList,
  Users,
  Shield,
  Building2,
  FileText,
  Settings,
  Plus,
  X,
} from "lucide-react";
import Logo from "../common/Logo";

const NavItem = ({ icon: Icon, label, active = false, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 ${active
        ? "bg-gray-100 dark:bg-white/5 text-gray-900 dark:text-white shadow-sm"
        : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5"
      }`}
  >
    <Icon className={`w-5 h-5 ${active ? "text-primary-brand" : ""}`} />
    <span className={`text-sm font-semibold tracking-tight ${active ? "font-black" : ""}`}>{label}</span>
  </button>
);

const Sidebar = ({ activeTab, setActiveTab, isSidebarOpen, toggleSidebar }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      {/* Backdrop for mobile */}
      <div
        className={`fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm z-[60] lg:hidden transition-opacity duration-500 ease-out ${
          isSidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={toggleSidebar}
      />
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-white dark:bg-[#0b0a19] border-r border-gray-100 dark:border-white/5 flex flex-col py-8 px-6 z-[70] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-2xl shadow-gray-200/50 dark:shadow-black/60 ${
          isSidebarOpen ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0"
        } ${isMounted ? "lg:translate-x-0 lg:opacity-100" : "lg:-translate-x-full lg:opacity-0"}`}
      >
        <div className="flex items-center justify-between mb-10 px-2 lg:block">
          <Logo to="/dashboard" showText size="sm" />
          <button onClick={toggleSidebar} className="lg:hidden p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto custom-scrollbar">
          <NavItem icon={LayoutGrid} label="Dashboard" active={activeTab === "Dashboard"} onClick={() => { setActiveTab("Dashboard"); toggleSidebar(); }} />
          <NavItem icon={Folder} label="My Projects" active={activeTab === "My Projects"} onClick={() => { setActiveTab("My Projects"); toggleSidebar(); }} />
          <NavItem icon={ClipboardList} label="Tasks" active={activeTab === "Tasks"} onClick={() => { setActiveTab("Tasks"); toggleSidebar(); }} />
          <NavItem icon={Users} label="Team Members" active={activeTab === "Team Members"} onClick={() => { setActiveTab("Team Members"); toggleSidebar(); }} />
          <NavItem icon={Shield} label="Roles & Permissions" active={activeTab === "Roles & Permissions"} onClick={() => { setActiveTab("Roles & Permissions"); toggleSidebar(); }} />
          <NavItem icon={Building2} label="Companies" active={activeTab === "Companies"} onClick={() => { setActiveTab("Companies"); toggleSidebar(); }} />
          <NavItem icon={FileText} label="Notes" active={activeTab === "Notes"} onClick={() => { setActiveTab("Notes"); toggleSidebar(); }} />
          <NavItem icon={Settings} label="Settings" active={activeTab === "Settings"} onClick={() => { setActiveTab("Settings"); toggleSidebar(); }} />
        </nav>

        <div className="mt-auto pt-6 border-t border-gray-100 dark:border-white/5">
          <button className="w-full bg-accent-brand text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 mb-4 transition-all active:scale-95 shadow-accent-brand text-sm">
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
