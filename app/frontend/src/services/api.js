import axios from "axios";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach authentication token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/")
    ) {
      originalRequest._retry = true;
      try {
        const refreshResponse = await api.post("/auth/refresh");
        localStorage.setItem("token", refreshResponse.data.token);
        originalRequest.headers.Authorization =
          `Bearer ${refreshResponse.data.token}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;

const request = async (path, options) => {
  const url = `${API_BASE}${path}`;
  const method = options.method || "GET";

  console.info("[CareerPulse API] Request started", { method, url });

  let response;
  try {
    response = await fetch(url, { ...options, credentials: "include" });
  } catch (error) {
    console.error("[CareerPulse API] Could not reach the backend", {
      method,
      url,
      message: error.message,
      hint: "Check that the backend is running and /api/health is available.",
    });
    throw new Error(
      "Unable to connect to the server. Check that the backend is running and try again.",
      { cause: error }
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    console.error("[CareerPulse API] Backend returned invalid JSON", {
      method,
      url,
      status: response.status,
      message: error.message,
    });
    throw new Error("The server returned an invalid response. Please try again.", {
      cause: error,
    });
  }

  if (!response.ok) {
    const message = data.message || `Request failed with status ${response.status}`;
    console.error("[CareerPulse API] Request rejected", {
      method,
      url,
      status: response.status,
      message,
    });
    throw new Error(message);
  }

  console.debug("[CareerPulse API] Request succeeded", {
    method,
    url,
    status: response.status,
  });
  return data;
};

export const registerUser = async (userData) => {
  return request("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });
};

export const loginUser = async (credentials) => {
  return request("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
};

export const getCurrentUser = async (token) => {
  return request("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getApplications = async (params = {}, signal) => {
  const response = await api.get("/applications", { params, signal });
  return response.data;
};

export const getJobListings = async (params = {}, signal) => {
  const response = await api.get("/jobs", { params, signal });
  return response.data;
};

export const getJobListing = async (jobId) => {
  const response = await api.get(`/jobs/${encodeURIComponent(jobId)}`);
  return response.data;
};

export const getDashboardAnalytics = async (limit = 5, signal) => {
  const response = await api.get("/applications/analytics", {
    params: { limit },
    signal,
  });
  return response.data;
};

export const createApplication = async (applicationData) => {
  const response = await api.post("/applications", applicationData);
  return response.data;
};

export const updateApplication = async (applicationId, applicationData) => {
  const response = await api.put(`/applications/${applicationId}`, applicationData);
  return response.data;
};

export const updateApplicationStatus = async (applicationId, status) => {
  return updateApplication(applicationId, { status });
};

export const deleteApplication = async (applicationId) => {
  const response = await api.delete(`/applications/${applicationId}`);
  return response.data;
};

export const logoutUser = async () => {
  await request("/auth/logout", { method: "POST" });
};

export const forgotPassword = async (email) => {
  return request("/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
};

export const resetPassword = async (token, password) => {
  return request("/auth/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });
};
