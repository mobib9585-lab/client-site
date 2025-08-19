import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, AlertTriangle, Home } from 'lucide-react'

const ProtectedAdminRoute = ({ children }) => {
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAdminAccess = () => {
      const token = localStorage.getItem('authToken')
      const loginType = localStorage.getItem('loginType')
      const adminData = localStorage.getItem('adminData')

      if (!token) {
        console.log('No auth token found - redirecting to home')
        window.location.href = '/'
        return
      }

      // Parse admin data to check role
      let userData = null
      try {
        userData = adminData ? JSON.parse(adminData) : null
      } catch (e) {
        console.error('Error parsing admin data:', e)
        setIsLoading(false)
        return
      }

      // Check if user is admin
      const isAdmin = loginType === 'admin' || userData?.role === 'admin'

      if (isAdmin) {
        setIsAuthorized(true)
      } else {
        console.log('User is not an admin')
      }
      
      setIsLoading(false)
    }

    // Add a small delay to ensure localStorage is populated after login
    const timer = setTimeout(checkAdminAccess, 100)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Verifying admin access...</p>
        </motion.div>
      </div>
    )
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-dark-800 p-8 rounded-xl max-w-md w-full text-center"
        >
          <div className="mb-6">
            <AlertTriangle size={48} className="text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
            <p className="text-gray-400">
              You don't have permission to access the admin dashboard.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-red-600/20 border border-red-600/30 rounded-lg">
              <div className="flex items-center gap-3">
                <Shield size={20} className="text-red-400" />
                <p className="text-red-400 text-sm">Admin privileges required</p>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              <p>If you believe this is an error, please:</p>
              <ul className="mt-2 space-y-1 text-left">
                <li>• Ensure you're logged in with admin credentials</li>
                <li>• Contact the system administrator</li>
                <li>• Try logging out and logging back in</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <a 
                href="/" 
                className="btn-secondary flex items-center gap-2 flex-1"
              >
                <Home size={18} />
                Back to Portfolio
              </a>
              <button
                onClick={() => {
                  localStorage.clear()
                  window.location.href = '/admin'
                }}
                className="btn-primary flex-1"
              >
                Try Again
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return children
}

export default ProtectedAdminRoute
