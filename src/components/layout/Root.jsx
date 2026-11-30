import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useTheme } from '../../context/ThemeContext'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useDispatch, useSelector } from 'react-redux'
import { setUser, clearAuth } from '../../store/slices/authSlice'
import axios from 'axios'
import { apiUrl } from '../../utils/config'
import Logo from '../common/Logo'

function Root() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { isDark, toggleTheme } = useTheme()
  const { isAuthenticated } = useSelector((state) => state.auth)
  const location = useLocation()
  const dispatch = useDispatch()

  useEffect(() => {
    const checkUserSetupStatus = async () => {
      try {
        const res = await axios.post(`${apiUrl}/api/v1/auth/current-user`, {}, { withCredentials: true });
        const user = res.data?.data?.user;
        if (user) {
          dispatch(setUser(user));
        } else {
          dispatch(clearAuth());
        }
      } catch (err) {
        console.error(err);
        dispatch(clearAuth());
      }
    };
    checkUserSetupStatus();
  }, [dispatch]);

  useEffect(() => {
    if (location.pathname.startsWith('/dashboard')) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    })

    let rafId
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)

    return () => {
      lenis.destroy()
      cancelAnimationFrame(rafId)
    }
  }, [location.pathname])

  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/solutions', label: 'Solutions' },
    { path: '/pricing', label: 'Pricing' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
  ]

  const isDashboard = location.pathname.startsWith('/dashboard')

  if (isDashboard) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0f0d24]">
        <Toaster position="top-center" reverseOrder={false} />
        <Outlet />
      </div>
    )
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Toaster position="top-center" reverseOrder={false} />
      {/* Main content container - soft-edged, centered like ChronoTask */}
      <div className="min-h-screen mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between py-6">
          <Logo to={isAuthenticated ? "/dashboard" : "/"} showText size="sm" />

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className={`text-sm font-medium transition-colors ${location.pathname === path
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-900 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400'
                  }`}

              >
                {label}
              </Link>
            ))}
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
              >
                Login
              </Link>
            )}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun preview-icon"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon preview-icon"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>
              )}
            </button>
            {!isAuthenticated && (
              <Link
                to="/signup"
                className="px-5 py-2.5 rounded-lg bg-gray-100 dark:bg-white/10 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-gray-300 font-medium text-sm hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
              >
                Get demo
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? '☀️' : '🌙'}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-white/10 space-y-2 animate-slide-up">
            {navLinks.map(({ path, label }) => (
              <Link key={path} to={path} className={`block py-2 ${location.pathname === path ? 'text-blue-600' : 'text-gray-600 dark:text-gray-400'}`}>
                {label}
              </Link>
            ))}

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="block py-3 text-center rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="block py-3 text-center rounded-lg bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 font-medium text-gray-900 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                  Login
                </Link>
                <Link to="/signup" className="block mt-2 py-3 text-center rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">
                  Get demo
                </Link>
              </>
            )}
          </div>
        )}

        <main className="relative">
          <Outlet />
        </main>

        <footer className="py-16 border-t border-gray-200 dark:border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <Logo to={isAuthenticated ? "/dashboard" : "/"} showText size="sm" />
            <div className="flex gap-8 text-sm text-gray-600 dark:text-gray-500">
              <Link to="/" className="hover:text-gray-900 dark:hover:text-gray-300 transition-colors">Home</Link>
              <Link to="/about" className="hover:text-gray-900 dark:hover:text-gray-300 transition-colors">About</Link>
              <Link to="/pricing" className="hover:text-gray-900 dark:hover:text-gray-300 transition-colors">Pricing</Link>
              <Link to="/contact" className="hover:text-gray-900 dark:hover:text-gray-300 transition-colors">Contact</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-white/10 text-center text-gray-500 dark:text-gray-500 text-sm">
            © {new Date().getFullYear()} Servora. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  )
}

export default Root
