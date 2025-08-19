import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  User,
  Settings,
  BarChart3,
  FileText,
  Mail,
  LogOut,
  Home,
  Plus,
  Edit,
  Trash2,
  AlertCircle
} from 'lucide-react'
import { authAPI, portfolioAPI } from '../services/api'

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [adminInfo, setAdminInfo] = useState(null)
  
  // Dashboard data states
  const [dashboardData, setDashboardData] = useState({
    totalProjects: 0,
    totalMessages: 0,
    unreadMessages: 0,
    totalSkills: 0,
    isLoading: true
  })
  const [projects, setProjects] = useState([])
  const [messages, setMessages] = useState([])
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    technologies: '',
    githubUrl: '',
    demoUrl: '',
    category: 'web'
  })

  // Check if user is already logged in on component mount
  useEffect(() => {
    // Check for existing admin session
    const adminLoggedIn = localStorage.getItem('adminLoggedIn')
    const adminData = localStorage.getItem('adminData')

    if (adminLoggedIn === 'true' && adminData) {
      try {
        const parsedAdminData = JSON.parse(adminData)
        setIsLoggedIn(true)
        setAdminInfo(parsedAdminData)
      } catch (error) {
        console.error('Error parsing admin data:', error)
        localStorage.removeItem('adminLoggedIn')
        localStorage.removeItem('adminData')
        setIsLoggedIn(false)
      }
    } else {
      setIsLoggedIn(false)
    }
  }, [])

  // Fetch dashboard data when logged in
  useEffect(() => {
    if (isLoggedIn) {
      fetchDashboardData()
    }
  }, [isLoggedIn])

  const fetchDashboardData = async () => {
    try {
      setDashboardData(prev => ({ ...prev, isLoading: true }))
      
      // Debug authentication
      const token = localStorage.getItem('authToken') || localStorage.getItem('token')
      console.log('Current auth token:', token ? 'Present' : 'Missing')
      console.log('Admin logged in status:', localStorage.getItem('adminLoggedIn'))
      
      // Fetch available data in parallel with individual error handling
      const [projectsRes, messagesRes] = await Promise.allSettled([
        portfolioAPI.getProjects().catch(err => {
          console.warn('Projects API not available:', err.response?.status, err.message);
          return { data: [] };
        }),
        portfolioAPI.getMessages().catch(err => {
          console.warn('Messages API not available:', err.response?.status, err.response?.data, err.message);
          console.error('Full messages error:', err);
          return { data: [] };
        })
      ])

      // Process projects data
      const projectsData = projectsRes.status === 'fulfilled' ? 
        (projectsRes.value?.data || projectsRes.value || []) : []
      setProjects(Array.isArray(projectsData) ? projectsData : [])

      // Process messages data
      console.log('Messages response structure:', messagesRes)
      console.log('Messages response value:', messagesRes.status === 'fulfilled' ? messagesRes.value : 'Rejected')
      
      const messagesData = messagesRes.status === 'fulfilled' ? 
        (messagesRes.value?.data?.messages || messagesRes.value?.data || messagesRes.value || []) : []
      console.log('Processed messages data:', messagesData)
      
      setMessages(Array.isArray(messagesData) ? messagesData : [])
      const unreadCount = Array.isArray(messagesData) ? 
        messagesData.filter(msg => msg.status === 'new' || !msg.readAt).length : 0

      // Update dashboard stats with safe defaults
      setDashboardData({
        totalProjects: Array.isArray(projectsData) ? projectsData.length : 0,
        totalMessages: Array.isArray(messagesData) ? messagesData.length : 0,
        unreadMessages: unreadCount,
        totalSkills: 0, // Skills API not implemented yet
        isLoading: false
      })

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      // Set safe defaults on error
      setDashboardData({
        totalProjects: 0,
        totalMessages: 0,
        unreadMessages: 0,
        totalSkills: 0,
        isLoading: false
      })
    }
  }

  const handleCreateProject = async () => {
    try {
      // Validate required fields
      if (!newProject.title.trim() || !newProject.description.trim()) {
        alert('Please fill in all required fields')
        return
      }

      console.log('Creating project:', newProject)
      
      // Prepare project data for API
      const projectData = {
        ...newProject,
        technologies: newProject.technologies.split(',').map(tech => tech.trim()).filter(tech => tech),
        githubUrl: newProject.githubUrl || undefined,
        demoUrl: newProject.demoUrl || undefined
      }
      
      // Call API to create project
      await portfolioAPI.createProject(projectData)
      
      // Show success message
      alert('Project created successfully!')
      
      // Reset form
      setNewProject({
        title: '',
        description: '',
        technologies: '',
        githubUrl: '',
        demoUrl: '',
        category: 'web'
      })
      setShowProjectForm(false)
      
      // Refresh dashboard data to show new project
      fetchDashboardData()
    } catch (error) {
      console.error('Error creating project:', error)
      const errorMessage = error.response?.data?.message || 'Failed to create project. Please try again.'
      alert(errorMessage)
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const profileData = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        bio: formData.get('bio')
      }

      console.log('Updating profile:', profileData)
      
      const response = await authAPI.updateProfile(profileData)
      
      // Update local admin info
      setAdminInfo(response.data || response)
      localStorage.setItem('adminData', JSON.stringify(response.data || response))
      
      alert('Profile updated successfully!')
    } catch (error) {
      console.error('Error updating profile:', error)
      const errorMessage = error.response?.data?.message || 'Failed to update profile. Please try again.'
      alert(errorMessage)
    }
  }

  const handleChangePassword = () => {
    // For now, just show a placeholder
    alert('Password change functionality will be implemented soon!')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      // Use the API login service
      const response = await authAPI.login(loginData)
      
      if (response && response.data && response.data.token) {
        const adminData = response.data.admin || response.data.user
        
        setIsLoggedIn(true)
        setAdminInfo(adminData)
        setLoginData({ email: '', password: '' })
        
        // Store in localStorage for persistence
        localStorage.setItem('adminLoggedIn', 'true')
        localStorage.setItem('adminData', JSON.stringify(adminData))
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('loginType', response.loginType)
      } else {
        setError('Invalid credentials. Please try again.')
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    // Use authAPI logout for proper cleanup
    authAPI.logout()
    
    // Clear local admin session data
    localStorage.removeItem('adminLoggedIn')
    localStorage.removeItem('adminData')
    
    // Reset component state
    setIsLoggedIn(false)
    setAdminInfo(null)
    setLoginData({ email: '', password: '' })
    setActiveTab('overview')
    setError('')
    
    // Navigate back to home page
    window.location.href = '/'
  }

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'projects', label: 'Projects', icon: FileText },
    { id: 'messages', label: 'Messages', icon: Mail },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  // Dynamic stats based on real data
  const stats = [
    { 
      label: 'Total Projects', 
      value: dashboardData.isLoading ? '...' : (dashboardData.totalProjects || 0).toString(), 
      change: (dashboardData.totalProjects || 0) > 0 ? `${dashboardData.totalProjects} project${dashboardData.totalProjects !== 1 ? 's' : ''}` : 'No projects yet' 
    },
    { 
      label: 'Messages', 
      value: dashboardData.isLoading ? '...' : (dashboardData.totalMessages || 0).toString(), 
      change: (dashboardData.unreadMessages || 0) > 0 ? `${dashboardData.unreadMessages} unread` : 'All read' 
    },
    { 
      label: 'Skills', 
      value: dashboardData.isLoading ? '...' : (dashboardData.totalSkills || 0).toString(), 
      change: 'API not implemented yet' 
    },
    { 
      label: 'Profile Status', 
      value: adminInfo ? 'Active' : 'Inactive', 
      change: adminInfo?.role || 'No role' 
    },
  ]

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-dark-800 p-8 rounded-xl max-w-md w-full"
        >
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Admin Login</h1>
            <p className="text-gray-400">Access your portfolio dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-red-600/20 border border-red-600/30 rounded-lg p-4 flex items-center gap-3">
                <AlertCircle size={20} className="text-red-400" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-white font-medium mb-2">Email</label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                placeholder="Enter your email"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">Password</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                placeholder="Enter your password"
                required
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a href="/" className="text-primary-400 hover:text-primary-300 transition-colors">
              ← Back to Portfolio
            </a>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Sidebar */}
      <motion.div
        initial={{ x: -250 }}
        animate={{ x: 0 }}
        className="w-64 bg-dark-800 border-r border-gray-700 flex flex-col min-h-screen"
      >
        <div className="p-6">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gradient">Admin Dashboard</h2>
            {adminInfo && (
              <div className="mt-4 p-3 bg-dark-700 rounded-lg">
                <p className="text-white font-medium">{adminInfo.firstName} {adminInfo.lastName}</p>
                <p className="text-gray-400 text-sm">{adminInfo.email}</p>
                <p className="text-primary-400 text-xs capitalize">{adminInfo.role}</p>
              </div>
            )}
          </div>

          <nav className="space-y-2">
            {sidebarItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                whileHover={{ x: 5 }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-dark-700'
                }`}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </motion.button>
            ))}
          </nav>
        </div>

        {/* Logout button at the bottom */}
        <div className="mt-auto p-6 border-t border-gray-700">
          <motion.button
            onClick={handleLogout}
            whileHover={{ x: 5 }}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-400 transition-colors rounded-lg hover:bg-dark-700"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white capitalize">{activeTab}</h1>
            <p className="text-gray-400">Manage your portfolio content</p>
          </div>
          <div className="flex gap-4">
            <a href="/" className="btn-secondary flex items-center gap-2">
              <Home size={20} />
              View Portfolio
            </a>
            <motion.button
              onClick={handleLogout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-secondary flex items-center gap-2 text-red-400 hover:text-red-300 border-red-600/30 hover:border-red-500/50"
            >
              <LogOut size={20} />
              Logout
            </motion.button>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass-effect p-6 rounded-xl"
                >
                  <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
                  <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
                  <p className="text-primary-400 text-xs">{stat.change}</p>
                </motion.div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="glass-effect p-6 rounded-xl">
              <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab('projects')}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus size={20} />
                  Add Project
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab('profile')}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Edit size={20} />
                  Edit Profile
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab('messages')}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Mail size={20} />
                  Check Messages
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'projects' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-white">Manage Projects</h3>
              <div className="flex gap-3">
                <motion.button 
                  onClick={fetchDashboardData}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Settings size={20} />
                  Refresh Data
                </motion.button>
                <motion.button 
                  onClick={() => setShowProjectForm(!showProjectForm)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus size={20} />
                  {showProjectForm ? 'Cancel' : 'Add New Project'}
                </motion.button>
              </div>
            </div>

            {/* Project Creation Form */}
            {showProjectForm && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-effect p-6 rounded-xl border border-primary-500/20"
              >
                <h4 className="text-white font-semibold mb-4">Add New Project</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white font-medium mb-2">Project Title</label>
                    <input
                      type="text"
                      placeholder="Enter project title"
                      value={newProject.title}
                      onChange={(e) => setNewProject({...newProject, title: e.target.value})}
                      className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">Technologies</label>
                    <input
                      type="text"
                      placeholder="React, Node.js, MongoDB..."
                      value={newProject.technologies}
                      onChange={(e) => setNewProject({...newProject, technologies: e.target.value})}
                      className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-white font-medium mb-2">Description</label>
                    <textarea
                      rows="3"
                      placeholder="Describe your project..."
                      value={newProject.description}
                      onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                      className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none resize-none"
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">GitHub URL</label>
                    <input
                      type="url"
                      placeholder="https://github.com/username/repo"
                      value={newProject.githubUrl}
                      onChange={(e) => setNewProject({...newProject, githubUrl: e.target.value})}
                      className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">Live Demo URL</label>
                    <input
                      type="url"
                      placeholder="https://your-project.com"
                      value={newProject.demoUrl}
                      onChange={(e) => setNewProject({...newProject, demoUrl: e.target.value})}
                      className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary flex items-center gap-2"
                    onClick={handleCreateProject}
                  >
                    <Plus size={20} />
                    Create Project
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowProjectForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </motion.button>
                </div>
              </motion.div>
            )}

            <div className="glass-effect p-6 rounded-xl">
              {dashboardData.isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400 mx-auto mb-4"></div>
                  <p className="text-gray-400">Loading projects...</p>
                </div>
              ) : projects.length > 0 ? (
                <div className="space-y-4">
                  <h4 className="text-white font-semibold mb-4">Your Projects ({projects.length})</h4>
                  <div className="grid gap-4">
                    {projects.slice(0, 5).map((project, index) => (
                      <div key={project._id || index} className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                        <div>
                          <h5 className="text-white font-medium">{project.title || 'Untitled Project'}</h5>
                          <p className="text-gray-400 text-sm">{project.description ? project.description.substring(0, 100) + '...' : 'No description'}</p>
                          <p className="text-primary-400 text-xs mt-1">
                            {project.technologies ? project.technologies.slice(0, 3).join(', ') : 'No technologies listed'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-2 text-blue-400 hover:text-blue-300">
                            <Edit size={16} />
                          </button>
                          <button className="p-2 text-red-400 hover:text-red-300">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {projects.length > 5 && (
                    <p className="text-gray-400 text-center mt-4">
                      And {projects.length - 5} more project{projects.length - 5 !== 1 ? 's' : ''}...
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">No projects found</p>
                  <p className="text-gray-500 text-sm">
                    Create your first project to get started with your portfolio.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'messages' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-white">Contact Messages</h3>
              <button 
                onClick={fetchDashboardData}
                className="btn-secondary flex items-center gap-2"
              >
                <Mail size={20} />
                Refresh Messages
              </button>
            </div>
            
            <div className="glass-effect p-6 rounded-xl">
              {dashboardData.isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400 mx-auto mb-4"></div>
                  <p className="text-gray-400">Loading messages...</p>
                </div>
              ) : messages.length > 0 ? (
                <div className="space-y-4">
                  <h4 className="text-white font-semibold mb-4">
                    Your Messages ({messages.length}) 
                    {dashboardData.unreadMessages > 0 && (
                      <span className="ml-2 text-red-400">• {dashboardData.unreadMessages} unread</span>
                    )}
                  </h4>
                  <div className="space-y-3">
                    {messages.slice(0, 5).map((message, index) => (
                      <div 
                        key={message._id || index} 
                        className={`p-4 rounded-lg border-l-4 ${
                          message.status === 'read' || message.readAt
                            ? 'bg-dark-700 border-gray-600' 
                            : 'bg-dark-600 border-primary-400'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h5 className="text-white font-medium">{message.name || 'Anonymous'}</h5>
                            <p className="text-gray-400 text-sm">{message.email || 'No email provided'}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {message.status === 'new' && !message.readAt && (
                              <span className="w-2 h-2 bg-red-400 rounded-full"></span>
                            )}
                            <span className="text-gray-500 text-xs">
                              {message.createdAt ? new Date(message.createdAt).toLocaleDateString() : 'No date'}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-300 text-sm mb-2">
                          <strong>Subject:</strong> {message.subject || 'No subject'}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {message.message ? 
                            (message.message.length > 100 ? 
                              message.message.substring(0, 100) + '...' : 
                              message.message
                            ) : 
                            'No message content'
                          }
                        </p>
                      </div>
                    ))}
                  </div>
                  {messages.length > 5 && (
                    <p className="text-gray-400 text-center mt-4">
                      And {messages.length - 5} more message{messages.length - 5 !== 1 ? 's' : ''}...
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Mail size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">No messages found</p>
                  <p className="text-gray-500 text-sm">
                    Messages from your contact form will appear here.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-semibold text-white">Profile Settings</h3>
            
            <div className="glass-effect p-6 rounded-xl">
              {adminInfo ? (
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
                      <User size={32} className="text-white" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-lg">
                        {adminInfo.firstName} {adminInfo.lastName}
                      </h4>
                      <p className="text-gray-400">{adminInfo.email}</p>
                      <p className="text-primary-400 text-sm capitalize">{adminInfo.role}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-white font-medium mb-2">First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        defaultValue={adminInfo.firstName}
                        required
                        className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        defaultValue={adminInfo.lastName}
                        required
                        className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-white font-medium mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        defaultValue={adminInfo.email}
                        required
                        className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-white font-medium mb-2">Bio</label>
                      <textarea
                        name="bio"
                        rows="4"
                        placeholder="Tell us about yourself..."
                        className="w-full px-4 py-3 bg-dark-700 border border-gray-600 rounded-lg text-white focus:border-primary-500 focus:outline-none resize-none"
                        defaultValue={adminInfo.bio || ''}
                      ></textarea>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn-primary flex items-center gap-2"
                    >
                      <User size={20} />
                      Update Profile
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn-secondary flex items-center gap-2"
                      onClick={handleChangePassword}
                    >
                      <Settings size={20} />
                      Change Password
                    </motion.button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-8">
                  <User size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No profile information available</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-semibold text-white">Settings</h3>
            
            <div className="glass-effect p-6 rounded-xl">
              <p className="text-gray-400 text-center py-8">
                Application settings would go here:
                <br />• Change password
                <br />• Email notifications
                <br />• Privacy settings
                <br />• Theme preferences
                <br />• Backup/Export data
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
