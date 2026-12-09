import React from "react";

export const ProjectsGridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="glass-card p-6 rounded-[32px] border border-gray-100 dark:border-white/10 space-y-6"
      >
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl skeleton" />
          <div className="h-6 w-16 rounded-full skeleton" />
        </div>
        <div className="space-y-2.5">
          <div className="h-5 w-2/3 rounded-lg skeleton" />
          <div className="h-3.5 w-full rounded-lg skeleton" />
          <div className="h-3.5 w-4/5 rounded-lg skeleton" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <div className="h-3 w-32 rounded skeleton" />
            <div className="h-3 w-8 rounded skeleton" />
          </div>
          <div className="h-2 w-full rounded-full skeleton" />
        </div>
        <div className="pt-3 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
          <div className="w-8 h-8 rounded-full skeleton" />
          <div className="h-4 w-10 rounded skeleton" />
        </div>
      </div>
    ))}
  </div>
);

export const TableRowsSkeleton = ({ rows = 5 }) => (
  <div className="bg-white dark:bg-[#151426] rounded-3xl border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm">
    <div className="grid grid-cols-12 gap-4 p-5 border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5">
      <div className="col-span-6 h-3 rounded skeleton" />
      <div className="col-span-3 h-3 rounded skeleton" />
      <div className="col-span-3 h-3 rounded skeleton" />
    </div>
    <div className="divide-y divide-gray-100 dark:divide-white/5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="grid grid-cols-12 items-center gap-4 p-5">
          <div className="col-span-6 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl skeleton shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-3/4 rounded skeleton" />
              <div className="h-3 w-1/2 rounded skeleton" />
            </div>
          </div>
          <div className="col-span-3 flex justify-center">
            <div className="h-6 w-20 rounded-full skeleton" />
          </div>
          <div className="col-span-3 flex justify-end gap-2">
            <div className="w-8 h-8 rounded-lg skeleton" />
            <div className="w-8 h-8 rounded-lg skeleton" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const CardsGridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="bg-white dark:bg-[#151426] p-6 rounded-[32px] border border-gray-100 dark:border-white/5 space-y-4 shadow-sm"
      >
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl skeleton" />
          <div className="h-6 w-16 rounded-lg skeleton" />
        </div>
        <div className="space-y-2.5">
          <div className="h-5 w-3/4 rounded-lg skeleton" />
          <div className="h-3.5 w-full rounded-lg skeleton" />
          <div className="h-3.5 w-5/6 rounded-lg skeleton" />
        </div>
        <div className="pt-3 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
          <div className="h-3 w-24 rounded skeleton" />
          <div className="h-3 w-12 rounded skeleton" />
        </div>
      </div>
    ))}
  </div>
);

export const FullPageSkeleton = () => (
  <div className="min-h-screen w-full bg-[var(--color-bg-light)] dark:bg-[#0b0a19] flex items-center justify-center p-6">
    <div className="w-full max-w-md glass-card p-8 rounded-[32px] border border-gray-100 dark:border-white/10 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl skeleton shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-5 w-2/3 rounded-lg skeleton" />
          <div className="h-3.5 w-1/2 rounded-lg skeleton" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full rounded-lg skeleton" />
        <div className="h-4 w-5/6 rounded-lg skeleton" />
        <div className="h-4 w-4/6 rounded-lg skeleton" />
      </div>
      <div className="h-11 w-full rounded-2xl skeleton" />
    </div>
  </div>
);
