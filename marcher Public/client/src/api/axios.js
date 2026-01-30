import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Debug: Log all requests
api.interceptors.request.use(
  config => {
    console.log('📤 Request:', config.method.toUpperCase(), config.baseURL + config.url)
    console.log('📦 Payload:', config.data)
    return config
  },
  error => Promise.reject(error)
)

// Debug: Log all responses
api.interceptors.response.use(
  response => {
    console.log('📥 Response:', response.status, response.data)
    return response
  },
  error => {
    console.error('❌ Error:', error.response?.status, error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export default api
