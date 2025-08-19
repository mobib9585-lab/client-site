import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken')
      window.location.href = '/admin'
    }
    return Promise.reject(error)
  }
)

// Auth API calls
export const authAPI = {
  login: async (credentials) => {
    // Try admin login first (since user login endpoint doesn't exist yet)
    let loginType = 'admin'
    let response

    try {
      response = await api.post('/api/v1/admin/login', credentials)
      loginType = 'admin'
    } catch (adminError) {
      console.log('Admin login failed, trying user login...')
      // If admin login fails, try user login
      try {
        response = await api.post('/api/v1/user/login', credentials)
        loginType = 'user'
        console.log('User login successful')
      } catch (userError) {
        console.log('Both admin and user login failed')
        // Return the admin error as it's more likely what the user intended
        throw adminError
      }
    }

    // Store authentication data
    if (response.data.success && response.data.data?.token) {
      localStorage.setItem('authToken', response.data.data.token)
      localStorage.setItem('adminData', JSON.stringify(response.data.data.admin))
      localStorage.setItem('loginType', loginType)

      // Set the token for future requests
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.data.token}`

      return {
        ...response.data,
        loginType // Include login type in response
      }
    } else {
      throw new Error('Invalid response format')
    }
  },

  register: async (userData) => {
    // Use admin registration endpoint as workaround - it works and creates admins
    // This is a temporary solution until user registration routing is fixed
    const response = await api.post('/api/v1/admin/register', {
      ...userData,
      role: 'admin' // Admin endpoint only accepts 'admin' role
    })
    return response.data
  },

  logout: () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('adminData')
    localStorage.removeItem('loginType')

    // Remove authorization header
    delete api.defaults.headers.common['Authorization']

    console.log('User logged out successfully')
  },

  getProfile: async () => {
    // Try user profile first, then admin profile
    try {
      const response = await api.get('/api/v1/user/profile')
      return response.data
    } catch (userError) {
      try {
        const response = await api.get('/api/v1/admin/profile')
        return response.data
      } catch (adminError) {
        throw userError
      }
    }
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/api/v1/admin/profile', profileData)
    return response.data
  },

  changePassword: async (passwordData) => {
    const response = await api.put('/api/v1/admin/change-password', passwordData)
    return response.data
  }
}

// Portfolio API calls
export const portfolioAPI = {
  // Projects
  getProjects: async (params = {}) => {
    const response = await api.get('/api/v1/portfolio/projects', { params })
    return response.data
  },

  getProject: async (id) => {
    const response = await api.get(`/api/v1/portfolio/projects/${id}`)
    return response.data
  },

  createProject: async (projectData) => {
    const response = await api.post('/api/v1/portfolio/projects', projectData)
    return response.data
  },

  updateProject: async (id, projectData) => {
    const response = await api.put(`/api/v1/portfolio/projects/${id}`, projectData)
    return response.data
  },

  deleteProject: async (id) => {
    const response = await api.delete(`/api/v1/portfolio/projects/${id}`)
    return response.data
  },

  // Skills
  getSkills: async () => {
    const response = await api.get('/api/v1/portfolio/skills')
    return response.data
  },

  createSkill: async (skillData) => {
    const response = await api.post('/api/v1/portfolio/skills', skillData)
    return response.data
  },

  updateSkill: async (id, skillData) => {
    const response = await api.put(`/api/v1/portfolio/skills/${id}`, skillData)
    return response.data
  },

  deleteSkill: async (id) => {
    const response = await api.delete(`/api/v1/portfolio/skills/${id}`)
    return response.data
  },

  // Experience
  getExperience: async () => {
    const response = await api.get('/api/v1/portfolio/experience')
    return response.data
  },

  createExperience: async (experienceData) => {
    const response = await api.post('/api/v1/portfolio/experience', experienceData)
    return response.data
  },

  updateExperience: async (id, experienceData) => {
    const response = await api.put(`/api/v1/portfolio/experience/${id}`, experienceData)
    return response.data
  },

  deleteExperience: async (id) => {
    const response = await api.delete(`/api/v1/portfolio/experience/${id}`)
    return response.data
  },

  // Contact messages (Admin endpoints)
  getMessages: async (params = {}) => {
    const response = await api.get('/api/v1/portfolio/admin/messages', { params })
    return response.data
  },

  getMessage: async (id) => {
    const response = await api.get(`/api/v1/portfolio/admin/messages/${id}`)
    return response.data
  },

  markMessageAsRead: async (id) => {
    const response = await api.patch(`/api/v1/portfolio/admin/messages/${id}/read`)
    return response.data
  },

  deleteMessage: async (id) => {
    const response = await api.delete(`/api/v1/portfolio/admin/messages/${id}`)
    return response.data
  },

  // Submit contact form (public endpoint)
  submitContactForm: async (formData) => {
    const response = await api.post('/api/v1/portfolio/contact', formData)
    return response.data
  },

  // Settings
  getSettings: async () => {
    const response = await api.get('/api/v1/portfolio/settings')
    return response.data
  },

  updateSettings: async (settingsData) => {
    const response = await api.put('/api/v1/portfolio/settings', settingsData)
    return response.data
  }
}

// File upload API
export const uploadAPI = {
  uploadFile: async (file, type = 'general') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)

    const response = await api.post('/api/v1/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  deleteFile: async (fileId) => {
    const response = await api.delete(`/api/v1/upload/${fileId}`)
    return response.data
  }
}

// Analytics API (if needed)
export const analyticsAPI = {
  getDashboardStats: async () => {
    const response = await api.get('/api/v1/admin/dashboard-stats')
    return response.data
  },

  getVisitorStats: async (period = '30d') => {
    const response = await api.get('/api/v1/analytics/visitors', {
      params: { period }
    })
    return response.data
  }
}

// Health check
export const healthAPI = {
  check: async () => {
    const response = await api.get('/health')
    return response.data
  }
}

// Export the main api instance for custom requests
export default api
