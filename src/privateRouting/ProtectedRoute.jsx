import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

const ProtectedRoute = ({children}) => {
    const { isAuthenticated, authChecked } = useSelector((state) => state.auth);
    const location = useLocation();

    if (isAuthenticated) {
        return children;
    }

    if (!authChecked) {
        // If we are navigating to dashboard, show a full-page layout skeleton
        if (location.pathname.startsWith('/dashboard')) {
            return (
                <div className="flex min-h-screen bg-[var(--color-bg-light)] dark:bg-[var(--color-bg-dark)]">
                    {/* Sidebar Skeleton */}
                    <div className="hidden lg:flex flex-col w-72 bg-white dark:bg-[#13112c] border-r border-gray-200 dark:border-white/10 p-6 space-y-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl skeleton"></div>
                            <div className="h-6 w-32 skeleton rounded-lg"></div>
                        </div>
                        <div className="space-y-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <div className="w-6 h-6 rounded-md skeleton"></div>
                                    <div className="h-4 w-24 skeleton rounded-md"></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Content Area Skeleton */}
                    <div className="flex-1 min-w-0 min-h-screen flex flex-col">
                        {/* Header Skeleton */}
                        <header className="h-20 border-b border-gray-200 dark:border-white/10 flex items-center justify-between px-6 md:px-12 bg-[var(--color-bg-light)] dark:bg-[var(--color-bg-dark)]">
                            <div className="h-10 w-64 skeleton rounded-xl hidden md:block"></div>
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full skeleton"></div>
                                <div className="w-10 h-10 rounded-full skeleton"></div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full skeleton"></div>
                                    <div className="h-4 w-24 skeleton rounded-md hidden md:block"></div>
                                </div>
                            </div>
                        </header>

                        {/* Content Skeleton */}
                        <div className="p-4 sm:p-6 md:p-12 space-y-10 max-w-[1600px] w-full mx-auto">
                            <div className="space-y-4">
                                <div className="h-10 w-64 skeleton rounded-xl"></div>
                                <div className="h-14 w-80 skeleton rounded-2xl"></div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-36 skeleton rounded-[32px] border border-gray-200 dark:border-white/10"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        // Generic fallback skeleton for other protected routes
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-bg-light)] dark:bg-[var(--color-bg-dark)]">
                <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                <p className="mt-4 text-xs font-black text-gray-500 uppercase tracking-widest animate-pulse">Initializing Session...</p>
            </div>
        );
    }

    return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default ProtectedRoute