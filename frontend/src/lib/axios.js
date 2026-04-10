import axios from "axios"

const serverUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:8000"

const api = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

// Add response interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || "Something went wrong"
    // You can add global toast or logout logic here if needed
    return Promise.reject(error)
  }
)

export default api
export { serverUrl }
