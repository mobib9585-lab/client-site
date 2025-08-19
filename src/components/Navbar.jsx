import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Menu, X, Home, User, Code, Briefcase, Mail, Award, LogIn, LogOut, Settings, ChevronDown, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const { user, isAuthenticated, logout } = useAuth()

  // Check if user is admin
  const isAdmin = user?.role === 'admin' || localStorage.getItem('loginType') === 'admin'

  const handleAdminDashboard = () => {
    navigate('/admin') 
    setShowUserMenu(false)
  }

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10
      setScrolled(isScrolled)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    { name: 'Home', href: '#home', icon: Home },
    { name: 'About', href: '#about', icon: User },
    { name: 'Skills', href: '#skills', icon: Code },
    { name: 'Projects', href: '#projects', icon: Briefcase },
    { name: 'Experience', href: '#experience', icon: Award },
    { name: 'Contact', href: '#contact', icon: Mail },
  ]

  const scrollToSection = (href) => {
    const element = document.querySelector(href)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
    setIsOpen(false)
  }

  const handleAdminLogin = () => {
    navigate('/admin')
  }

  const handleLogout = () => {
    logout()
    setShowUserMenu(false)
  }

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-menu')) {
        setShowUserMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showUserMenu])

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-dark-900/95 backdrop-blur-md border-b border-white/10' 
          : 'bg-transparent'
      }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 px-4">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => scrollToSection('#home')}
          >
            <img 
              src="/logo.png" 
              alt="Logo" 
              className="h-10 w-10 rounded-full bg-white border border-gray-300 p-1 shadow object-contain" 
              style={{ display: 'block' }} 
            />
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <motion.button
                key={item.name}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => scrollToSection(item.href)}
                className="flex items-center space-x-2 text-gray-300 hover:text-primary-400 transition-colors duration-300"
              >
                <item.icon size={18} />
                <span>{item.name}</span>
              </motion.button>
            ))}

            {/* Authentication Section */}
            {isAuthenticated ? (
              <div className="relative user-menu">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 text-gray-300 hover:text-primary-400 transition-colors duration-300 bg-dark-700 px-3 py-2 rounded-lg"
                >
                  <User size={18} />
                  <span>{user?.firstName || 'User'}</span>
                  <ChevronDown size={16} className={`transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </motion.button>

                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-48 bg-dark-800 border border-gray-700 rounded-lg shadow-lg py-2"
                    >
                      <div className="px-4 py-2 border-b border-gray-700">
                        <p className="text-white font-medium">{user?.firstName} {user?.lastName}</p>
                        <p className="text-gray-400 text-sm">{user?.email}</p>
                        {isAdmin && (
                          <p className="text-primary-400 text-xs font-medium mt-1">Admin</p>
                        )}
                      </div>
                      {isAdmin && (
                        <button
                          onClick={handleAdminDashboard}
                          className="w-full text-left px-4 py-2 text-gray-300 hover:text-primary-400 hover:bg-dark-700 transition-colors flex items-center space-x-2"
                        >
                          <Shield size={16} />
                          <span>Admin Dashboard</span>
                        </button>
                      )}
                      <button
                        onClick={() => {/* Add profile functionality */}}
                        className="w-full text-left px-4 py-2 text-gray-300 hover:text-white hover:bg-dark-700 transition-colors flex items-center space-x-2"
                      >
                        <Settings size={16} />
                        <span>Profile</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-gray-300 hover:text-red-400 hover:bg-dark-700 transition-colors flex items-center space-x-2"
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  handleAdminLogin()
                }}
                className="btn-primary flex items-center space-x-2"
              >
                <LogIn size={18} />
                <span>Admin Login</span>
              </motion.button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-primary-400 transition-colors duration-300"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{
            opacity: isOpen ? 1 : 0,
            height: isOpen ? 'auto' : 0
          }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden bg-dark-800/95 backdrop-blur-md border-t border-white/10"
        >
          <div className="px-4 py-4 space-y-4">
            {navItems.map((item) => (
              <motion.button
                key={item.name}
                whileHover={{ x: 10 }}
                onClick={() => scrollToSection(item.href)}
                className="flex items-center space-x-3 text-gray-300 hover:text-primary-400 transition-colors duration-300 w-full text-left"
              >
                <item.icon size={20} />
                <span>{item.name}</span>
              </motion.button>
            ))}

            {/* Mobile Authentication */}
            <div className="border-t border-gray-700 pt-4 mt-4">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="px-3 py-2 bg-dark-700 rounded-lg">
                    <p className="text-white font-medium">{user?.firstName} {user?.lastName}</p>
                    <p className="text-gray-400 text-sm">{user?.email}</p>
                    {isAdmin && (
                      <p className="text-primary-400 text-xs font-medium mt-1">Admin</p>
                    )}
                  </div>
                  {isAdmin && (
                    <motion.button
                      whileHover={{ x: 10 }}
                      onClick={() => {
                        handleAdminDashboard()
                        setIsOpen(false)
                      }}
                      className="flex items-center space-x-3 text-gray-300 hover:text-primary-400 transition-colors duration-300 w-full text-left"
                    >
                      <Shield size={20} />
                      <span>Admin Dashboard</span>
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ x: 10 }}
                    onClick={() => {/* Add profile functionality */}}
                    className="flex items-center space-x-3 text-gray-300 hover:text-primary-400 transition-colors duration-300 w-full text-left"
                  >
                    <Settings size={20} />
                    <span>Profile</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ x: 10 }}
                    onClick={handleLogout}
                    className="flex items-center space-x-3 text-gray-300 hover:text-red-400 transition-colors duration-300 w-full text-left"
                  >
                    <LogOut size={20} />
                    <span>Logout</span>
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  whileHover={{ x: 10 }}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleAdminLogin()
                    setIsOpen(false)
                  }}
                  className="flex items-center space-x-3 text-primary-400 hover:text-primary-300 transition-colors duration-300 w-full text-left font-medium"
                >
                  <LogIn size={20} />
                  <span>Admin Login</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </div>


    </motion.nav>
  )
}

export default Navbar
