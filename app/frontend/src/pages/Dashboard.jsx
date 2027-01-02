import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  createApplication,
  deleteApplication,
  getApplications,
  getDashboardAnalytics,
  logoutUser,
  updateApplication,
  updateApplicationStatus,
} from "../services/api";
import "./Dashboard.css";

const statuses = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
];
const PAGE_LIMIT = 8;
const jobTypes = ["Full-time", "Part-time", "Internship", "Contract", "Remote"];

const getInitialApplication = () => {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  return {
    companyName: "",
    jobTitle: "",
    jobLocation: "",
    jobType: "Full-time",
    applicationDate: localDate,
    status: "Applied",
    jobLink: "",
    notes: "",
  };
};

const statusColors = {
  Applied: "#5381e4",
  "Under Review": "#8a70d4",
  Shortlisted: "#e2a844",
  "Interview Scheduled": "#d99b37",
  Selected: "#45a780",
  Rejected: "#d9787e",
};

const RECENT_ACTIVITY_LIMIT = 5;
const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const emptyStatusCounts = statuses.reduce((acc, status) => {
  acc[status] = 0;
  return acc;
}, {});

const emptyAnalytics = {
  totalApplications: 0,
  statusCounts: emptyStatusCounts,
  recentApplications: [],
  interviewStatistics: {
    interviewCount: 0,
    totalApplications: 0,
    interviewPercentage: 0,
    applications: [],
  },
};

const sortOptions = [
  { value: "createdAt", label: "Date added" },
  { value: "applicationDate", label: "Application date" },
  { value: "companyName", label: "Company" },
  { value: "jobTitle", label: "Job title" },
  { value: "status", label: "Status" },
];

const formatDate = (date) => {
  if (!date) return "Date not set";

  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? "Date not set"
    : parsedDate.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

const getApplicationError = (requestError, fallback) =>
  requestError.response?.data?.message || fallback;

const getStatusSlug = (status) =>
  (status || "applied").toLowerCase().replaceAll(" ", "-");

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState(emptyAnalytics);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState("");
  const [pagination, setPagination] = useState({
    totalApplications: 0,
    totalPages: 0,
    currentPage: 1,
    limit: PAGE_LIMIT,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState(null);
  const [updatingIds, setUpdatingIds] = useState({});
  const [deletingIds, setDeletingIds] = useState({});
  const [refreshTick, setRefreshTick] = useState(0);
  const [isAddApplicationOpen, setIsAddApplicationOpen] = useState(false);
  const [newApplication, setNewApplication] = useState(getInitialApplication);
  const [isCreatingApplication, setIsCreatingApplication] = useState(false);
  const [createApplicationError, setCreateApplicationError] = useState("");
  const [editingApplication, setEditingApplication] = useState(null);
  const [editApplicationForm, setEditApplicationForm] = useState(getInitialApplication);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editApplicationError, setEditApplicationError] = useState("");

  useEffect(() => {
    if (!isAddApplicationOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !isCreatingApplication) {
        setIsAddApplicationOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isAddApplicationOpen, isCreatingApplication]);

  useEffect(() => {
    if (!editingApplication) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !isSavingEdit) {
        setEditingApplication(null);
        setEditApplicationError("");
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [editingApplication, isSavingEdit]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSearch = searchInput.trim();
      if (nextSearch !== searchQuery) {
        setLoading(true);
        setSearchQuery(nextSearch);
        setPage(1);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, searchQuery]);

  // Debounce location input
  useEffect(() => {
    const timer = setTimeout(() => {
      const nextLocation = locationInput.trim();
      if (nextLocation !== locationFilter) {
        setLoading(true);
        setLocationFilter(nextLocation);
        setPage(1);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [locationInput, locationFilter]);

  // Fetch dashboard analytics from backend analytics API
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getDashboardAnalytics(RECENT_ACTIVITY_LIMIT, controller.signal)
      .then((data) => {
        if (!active) return;

        const nextStatusCounts = {
          ...emptyStatusCounts,
          ...(data.statusCounts || data.applicationsByStatus || {}),
        };
        const nextTotal =
          typeof data.totalApplications === "number"
            ? data.totalApplications
            : Object.values(nextStatusCounts).reduce((sum, count) => sum + count, 0);
        const interviewStats = data.interviewStatistics || {};
        const interviewCount =
          typeof interviewStats.interviewCount === "number"
            ? interviewStats.interviewCount
            : data.interviewStats?.interviewCount ??
              nextStatusCounts["Interview Scheduled"];
        const interviewPercentage =
          typeof interviewStats.interviewPercentage === "number"
            ? interviewStats.interviewPercentage
            : data.interviewStats?.interviewPercentage ??
              (nextTotal === 0 ? 0 : Number(((interviewCount / nextTotal) * 100).toFixed(2)));

        setAnalytics({
          totalApplications: nextTotal,
          statusCounts: nextStatusCounts,
          recentApplications: Array.isArray(data.recentApplications)
            ? data.recentApplications
            : [],
          interviewStatistics: {
            interviewCount,
            totalApplications: nextTotal,
            interviewPercentage,
            applications: Array.isArray(interviewStats.applications)
              ? interviewStats.applications
              : [],
          },
        });
        setAnalyticsError("");
      })
      .catch((requestError) => {
        if (
          !active ||
          requestError.code === "ERR_CANCELED" ||
          requestError.name === "CanceledError" ||
          requestError.name === "AbortError"
        ) {
          return;
        }

        setAnalyticsError(
          getApplicationError(
            requestError,
            "We couldn't load dashboard analytics. Please try again."
          )
        );
      })
      .finally(() => {
        if (active) setAnalyticsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshTick]);

  // Fetch applications from backend API whenever filters, sort, pagination, or refresh changes
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const params = {
      page,
      limit: PAGE_LIMIT,
      sortBy,
      sortOrder,
    };

    if (searchQuery) params.search = searchQuery;
    if (statusFilter) params.status = statusFilter;
    if (locationFilter) params.location = locationFilter;

    getApplications(params, controller.signal)
      .then((data) => {
        if (!active) return;

        const items = Array.isArray(data.applications) ? data.applications : [];

        setApplications(items);
        setPagination({
          totalApplications: data.totalApplications ?? items.length,
          totalPages: data.totalPages ?? 0,
          currentPage: data.currentPage ?? page,
          limit: data.limit ?? PAGE_LIMIT,
          hasNextPage: Boolean(data.hasNextPage),
          hasPreviousPage: Boolean(data.hasPreviousPage),
        });
        setError("");
      })
      .catch((requestError) => {
        if (
          !active ||
          requestError.code === "ERR_CANCELED" ||
          requestError.name === "CanceledError" ||
          requestError.name === "AbortError"
        ) {
          return;
        }

        setError(
          getApplicationError(
            requestError,
            "We couldn't load your applications. Please try again."
          )
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [page, searchQuery, statusFilter, locationFilter, sortBy, sortOrder, refreshTick]);

  const triggerReload = () => {
    setLoading(true);
    setAnalyticsLoading(true);
    setError("");
    setAnalyticsError("");
    setRefreshTick((tick) => tick + 1);
  };

  const handleStatusFilterChange = (nextStatus) => {
    setLoading(true);
    setError("");
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleSortByChange = (nextSortBy) => {
    setLoading(true);
    setError("");
    setSortBy(nextSortBy);
    setPage(1);
  };

  const handleSortOrderToggle = () => {
    setLoading(true);
    setError("");
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setError("");
    setPage(nextPage);
  };

  const handleClearFilters = () => {
    setLoading(true);
    setError("");
    setSearchInput("");
    setSearchQuery("");
    setLocationInput("");
    setLocationFilter("");
    setStatusFilter("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const handleStatusUpdate = async (application, nextStatus) => {
    if (!application?._id || nextStatus === application.status) return;

    const applicationId = application._id;
    setActionMessage(null);
    setUpdatingIds((prev) => ({ ...prev, [applicationId]: true }));

    try {
      await updateApplicationStatus(applicationId, nextStatus);
      setActionMessage({
        type: "success",
        text: `Updated "${application.jobTitle}" at ${application.companyName} to ${nextStatus}.`,
      });
      setLoading(true);
      setAnalyticsLoading(true);
      setRefreshTick((tick) => tick + 1);
    } catch (requestError) {
      setActionMessage({
        type: "error",
        text: getApplicationError(
          requestError,
          "Could not update application status. Please try again."
        ),
      });
    } finally {
      setUpdatingIds((prev) => {
        const next = { ...prev };
        delete next[applicationId];
        return next;
      });
    }
  };

  const handleDeleteApplication = async (application) => {
    if (!window.confirm(`Delete "${application.jobTitle}" at ${application.companyName}?`)) {
      return;
    }

    setActionMessage(null);
    setDeletingIds((previous) => ({ ...previous, [application._id]: true }));

    try {
      await deleteApplication(application._id);
      setActionMessage({
        type: "success",
        text: `Deleted "${application.jobTitle}" at ${application.companyName}.`,
      });
      setLoading(true);
      setAnalyticsLoading(true);
      setRefreshTick((tick) => tick + 1);
    } catch (requestError) {
      setActionMessage({
        type: "error",
        text: getApplicationError(
          requestError,
          "Could not delete the application. Please try again."
        ),
      });
    } finally {
      setDeletingIds((previous) => {
        const next = { ...previous };
        delete next[application._id];
        return next;
      });
    }
  };

  const handleOpenEditApplication = (application) => {
    const rawDate = application.applicationDate
      ? new Date(application.applicationDate)
      : null;
    const formattedDate =
      rawDate && !Number.isNaN(rawDate.getTime())
        ? rawDate.toISOString().slice(0, 10)
        : "";

    setEditingApplication(application);
    setEditApplicationForm({
      companyName: application.companyName || "",
      jobTitle: application.jobTitle || "",
      jobLocation: application.jobLocation || "",
      jobType: jobTypes.includes(application.jobType)
        ? application.jobType
        : "Full-time",
      applicationDate: formattedDate,
      status: statuses.includes(application.status)
        ? application.status
        : "Applied",
      jobLink: application.jobLink || "",
      notes: application.notes || "",
    });
    setEditApplicationError("");
  };

  const handleCloseEditApplication = () => {
    if (isSavingEdit) return;
    setEditingApplication(null);
    setEditApplicationError("");
  };

  const handleEditApplicationChange = (event) => {
    const { name, value } = event.target;
    setEditApplicationForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSaveApplicationEdit = async (event) => {
    event.preventDefault();
    if (!editingApplication?._id) return;

    setEditApplicationError("");
    setIsSavingEdit(true);

    const payload = {
      companyName: editApplicationForm.companyName.trim(),
      jobTitle: editApplicationForm.jobTitle.trim(),
      jobLocation: editApplicationForm.jobLocation.trim(),
      jobType: editApplicationForm.jobType,
      status: editApplicationForm.status,
      jobLink: editApplicationForm.jobLink.trim(),
      notes: editApplicationForm.notes.trim(),
    };
    if (editApplicationForm.applicationDate) {
      payload.applicationDate = editApplicationForm.applicationDate;
    }

    try {
      await updateApplication(editingApplication._id, payload);
      setEditingApplication(null);
      setActionMessage({
        type: "success",
        text: `Updated "${payload.jobTitle}" at ${payload.companyName}.`,
      });
      setLoading(true);
      setAnalyticsLoading(true);
      setRefreshTick((tick) => tick + 1);
    } catch (requestError) {
      setEditApplicationError(
        getApplicationError(
          requestError,
          "Could not save changes to this application. Please try again."
        )
      );
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleOpenAddApplication = () => {
    setNewApplication(getInitialApplication());
    setCreateApplicationError("");
    setIsAddApplicationOpen(true);
  };

  const handleCloseAddApplication = () => {
    if (isCreatingApplication) return;
    setIsAddApplicationOpen(false);
    setCreateApplicationError("");
  };

  const handleNewApplicationChange = (event) => {
    const { name, value } = event.target;
    setNewApplication((previous) => ({ ...previous, [name]: value }));
  };

  const handleCreateApplication = async (event) => {
    event.preventDefault();
    setCreateApplicationError("");
    setIsCreatingApplication(true);

    try {
      await createApplication({
        ...newApplication,
        companyName: newApplication.companyName.trim(),
        jobTitle: newApplication.jobTitle.trim(),
        jobLocation: newApplication.jobLocation.trim(),
        jobLink: newApplication.jobLink.trim(),
        notes: newApplication.notes.trim(),
      });

      setIsAddApplicationOpen(false);
      setNewApplication(getInitialApplication());
      setActionMessage({
        type: "success",
        text: "Application added successfully.",
      });
      setLoading(true);
      setAnalyticsLoading(true);
      setRefreshTick((tick) => tick + 1);
    } catch (requestError) {
      setCreateApplicationError(
        getApplicationError(
          requestError,
          "Could not add this application. Please try again."
        )
      );
    } finally {
      setIsCreatingApplication(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local auth state even if the server is unreachable.
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const hasActiveFilters = Boolean(searchQuery || statusFilter || locationFilter);
  const {
    totalApplications: totalAllApplications,
    statusCounts,
    recentApplications,
    interviewStatistics,
  } = analytics;
  const inProgress = statusCounts.Applied + statusCounts["Under Review"];
  const maxStatusCount = Math.max(1, ...Object.values(statusCounts));
  const offerRate =
    totalAllApplications === 0
      ? 0
      : Number(((statusCounts.Selected / totalAllApplications) * 100).toFixed(1));
  const interviewRate = interviewStatistics.interviewPercentage;

  const donutSegments = statuses.reduce((segments, status) => {
    const count = statusCounts[status];
    if (count <= 0 || totalAllApplications === 0) return segments;

    const length = (count / totalAllApplications) * DONUT_CIRCUMFERENCE;
    const prevEnd = segments.length > 0 ? segments[segments.length - 1].end : 0;
    segments.push({
      status,
      count,
      percentage: Math.round((count / totalAllApplications) * 100),
      length,
      offset: prevEnd,
      end: prevEnd + length,
      color: statusColors[status],
    });
    return segments;
  }, []);

  const startItem =
    pagination.totalApplications === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.currentPage * pagination.limit,
    pagination.totalApplications
  );

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link className="dashboard-brand" to="/dashboard" aria-label="CareerPulse home">
          <span className="brand-mark">C</span>
          <span>Career<span>Pulse</span></span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <Link className="dashboard-nav-link active" to="/dashboard" aria-current="page">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
            </svg>
            Overview
          </Link>
          <Link className="dashboard-nav-link" to="/jobs">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2" />
            </svg>
            Discover jobs
          </Link>
          <a className="dashboard-nav-link" href="#applications">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5h10M7 8.5h10M7 12.5h6M5 2.5h14a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2-3-2-2 2v-19a1 1 0 0 1 1-1Z" />
            </svg>
            Applications
          </a>
          <Link className="dashboard-nav-link" to="/profile">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20c.7-3.1 3.3-5 7-5s6.3 1.9 7 5" />
            </svg>
            My profile
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </span>
            <span className="sidebar-user-copy">
              <strong>{user?.name || "Career seeker"}</strong>
              <small>{user?.email || "Your workspace"}</small>
            </span>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 17l5-5-5-5M15 12H3m9-8h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7" />
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <span>Workspace <span className="breadcrumb-divider">/</span> Overview</span>
          <Link className="topbar-profile-link" to="/profile">Manage profile <span aria-hidden="true">↗</span></Link>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-welcome">
            <div className="welcome-copy">
              <p className="eyebrow">YOUR CAREER, IN FOCUS</p>
              <h1>Good to see you, {user?.name?.split(" ")[0] || "there"}.</h1>
              <p>Every opportunity starts with a single step. Keep your momentum going.</p>
              <Link className="welcome-action" to="/profile">
                Update your profile <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-spark">✦</div>
              <div className="art-card">
                <span className="art-card-icon">↗</span>
                <span className="art-card-lines"><i /><i /><i /></span>
              </div>
            </div>
          </section>

          <section className="dashboard-section" aria-labelledby="activity-heading">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR PROGRESS</p>
                <h2 id="activity-heading">Application overview</h2>
              </div>
              {(loading || analyticsLoading) && (
                <span className="loading-label">Refreshing…</span>
              )}
            </div>

            {(error || analyticsError) && (
              <div className="dashboard-error" role="alert">
                <span>{analyticsError || error}</span>
                <button onClick={triggerReload} disabled={loading || analyticsLoading}>
                  Try again
                </button>
              </div>
            )}

            <div className="stats-grid" aria-live="polite">
              <article className="stat-card">
                <span className="stat-icon stat-icon-blue" aria-hidden="true">↗</span>
                <span className="stat-label">Applications</span>
                <strong className="stat-value">
                  {analyticsLoading && totalAllApplications === 0 ? "—" : totalAllApplications}
                </strong>
                <span className="stat-note">Total tracked</span>
              </article>
              <article className="stat-card">
                <span className="stat-icon stat-icon-violet" aria-hidden="true">◷</span>
                <span className="stat-label">In progress</span>
                <strong className="stat-value">
                  {analyticsLoading && totalAllApplications === 0 ? "—" : inProgress}
                </strong>
                <span className="stat-note">Applied or under review</span>
              </article>
              <article className="stat-card">
                <span className="stat-icon stat-icon-amber" aria-hidden="true">✦</span>
                <span className="stat-label">Interviews</span>
                <strong className="stat-value">
                  {analyticsLoading && totalAllApplications === 0
                    ? "—"
                    : interviewStatistics.interviewCount}
                </strong>
                <span className="stat-note">
                  {totalAllApplications === 0
                    ? "Keep preparing"
                    : `${interviewRate}% interview rate`}
                </span>
              </article>
              <article className="stat-card">
                <span className="stat-icon stat-icon-green" aria-hidden="true">✓</span>
                <span className="stat-label">Offers</span>
                <strong className="stat-value">
                  {analyticsLoading && totalAllApplications === 0 ? "—" : statusCounts.Selected}
                </strong>
                <span className="stat-note">
                  {totalAllApplications === 0
                    ? "Selected opportunities"
                    : `${offerRate}% offer rate`}
                </span>
              </article>
            </div>
          </section>

          <div className="dashboard-analytics-grid">
            <section className="dashboard-panel status-panel" aria-labelledby="status-heading">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">AT A GLANCE</p>
                  <h2 id="status-heading">Status distribution</h2>
                </div>
                {statusFilter && (
                  <button
                    type="button"
                    className="panel-reset-link"
                    onClick={() => handleStatusFilterChange("")}
                  >
                    Show all
                  </button>
                )}
              </div>
              {analyticsLoading && totalAllApplications === 0 ? (
                <p className="panel-message">Loading your status…</p>
              ) : totalAllApplications === 0 ? (
                <div className="panel-empty">
                  <span className="empty-icon" aria-hidden="true">◎</span>
                  <strong>Your progress starts here</strong>
                  <p>Track applications to see your status distribution chart.</p>
                </div>
              ) : (
                <div className="status-chart-layout">
                  <div className="status-donut-wrapper">
                    <svg
                      className="status-donut-chart"
                      viewBox="0 0 140 140"
                      role="img"
                      aria-label={`Application status distribution across ${totalAllApplications} applications`}
                    >
                      <title>Application status distribution</title>
                      <circle
                        className="donut-track"
                        cx="70"
                        cy="70"
                        r={DONUT_RADIUS}
                        fill="none"
                        strokeWidth="16"
                      />
                      <g transform="rotate(-90 70 70)">
                        {donutSegments.map((segment) => {
                          const isActive = statusFilter === segment.status;
                          return (
                            <circle
                              key={segment.status}
                              className={`donut-segment${isActive ? " is-active" : ""}`}
                              cx="70"
                              cy="70"
                              r={DONUT_RADIUS}
                              fill="none"
                              stroke={segment.color}
                              strokeWidth={isActive ? 19 : 16}
                              strokeDasharray={`${segment.length} ${DONUT_CIRCUMFERENCE}`}
                              strokeDashoffset={-segment.offset}
                              onClick={() =>
                                handleStatusFilterChange(isActive ? "" : segment.status)
                              }
                            >
                              <title>
                                {segment.status}: {segment.count} ({segment.percentage}%)
                              </title>
                            </circle>
                          );
                        })}
                      </g>
                    </svg>
                    <div className="status-donut-center" aria-hidden="true">
                      <strong>{totalAllApplications}</strong>
                      <span>Total</span>
                    </div>
                  </div>

                  <div className="status-list">
                    {statuses.map((status) => {
                      const slug = getStatusSlug(status);
                      const isActive = statusFilter === status;
                      const count = statusCounts[status];
                      const share =
                        totalAllApplications === 0
                          ? 0
                          : Math.round((count / totalAllApplications) * 100);

                      return (
                        <button
                          type="button"
                          className={`status-row status-row-button${isActive ? " is-active" : ""}`}
                          key={status}
                          onClick={() =>
                            handleStatusFilterChange(isActive ? "" : status)
                          }
                          aria-pressed={isActive}
                        >
                          <span className={`status-dot status-dot-${slug}`} />
                          <span className="status-name">{status}</span>
                          <span className="status-count">
                            {count}
                            <small className="status-share">{share}%</small>
                          </span>
                          <span className="status-track" aria-hidden="true">
                            <span
                              className={`status-fill status-fill-${slug}`}
                              style={{ width: `${(count / maxStatusCount) * 100}%` }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            <section className="dashboard-panel activity-panel" id="recent-activity" aria-labelledby="recent-activity-heading">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">LATEST UPDATES</p>
                  <h2 id="recent-activity-heading">Recent activity</h2>
                </div>
                <span className="recent-count">
                  Latest {RECENT_ACTIVITY_LIMIT}
                </span>
              </div>

              {analyticsLoading && recentApplications.length === 0 ? (
                <p className="panel-message">Loading recent activity…</p>
              ) : recentApplications.length === 0 ? (
                <div className="panel-empty">
                  <span className="empty-icon" aria-hidden="true">◷</span>
                  <strong>No recent activity yet</strong>
                  <p>Applications you add will appear here with their latest status.</p>
                </div>
              ) : (
                <div className="activity-content">
                  <ul className="activity-list">
                    {recentApplications.map((item) => {
                      const slug = getStatusSlug(item.status);
                      return (
                        <li
                          className="activity-item"
                          key={item._id || `${item.companyName}-${item.jobTitle}`}
                        >
                          <span className="company-avatar" aria-hidden="true">
                            {(item.companyName || "?").slice(0, 1).toUpperCase()}
                          </span>
                          <div className="activity-copy">
                            <strong>{item.jobTitle}</strong>
                            <span>
                              {item.companyName}
                              {item.jobLocation ? ` · ${item.jobLocation}` : ""}
                            </span>
                          </div>
                          <span className={`application-status status-badge-${slug}`}>
                            {item.status || "Applied"}
                          </span>
                          <time
                            className="application-date"
                            dateTime={item.createdAt || item.applicationDate || undefined}
                          >
                            {formatDate(item.applicationDate || item.createdAt)}
                          </time>
                        </li>
                      );
                    })}
                  </ul>

                  {interviewStatistics.interviewCount > 0 && (
                    <div className="interview-highlight">
                      <div className="interview-highlight-header">
                        <span className="interview-highlight-title">
                          Interview pipeline
                        </span>
                        <span className="interview-highlight-rate">
                          {interviewStatistics.interviewCount} active · {interviewRate}%
                        </span>
                      </div>
                      {interviewStatistics.applications.length > 0 && (
                        <p className="interview-highlight-roles">
                          {interviewStatistics.applications
                            .slice(0, 3)
                            .map((role) => `${role.jobTitle} (${role.companyName})`)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          <section className="dashboard-panel tracker-panel" id="applications" aria-labelledby="recent-heading">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">APPLICATION TRACKER</p>
                  <h2 id="recent-heading">Your applications</h2>
                </div>
                <div className="tracker-heading-actions">
                  <span className="recent-count">
                    {pagination.totalApplications} {pagination.totalApplications === 1 ? "result" : "results"}
                  </span>
                  <button
                    type="button"
                    className="add-application-button"
                    onClick={handleOpenAddApplication}
                  >
                    <span aria-hidden="true">+</span>
                    Add application
                  </button>
                </div>
              </div>

              <div className="tracker-toolbar" role="search" aria-label="Search and filter applications">
                <div className="toolbar-search">
                  <label htmlFor="application-search" className="sr-only">
                    Search applications by company or job title
                  </label>
                  <input
                    id="application-search"
                    type="search"
                    className="toolbar-input"
                    placeholder="Search company or job title…"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                  />
                </div>

                <div className="toolbar-filters">
                  <label htmlFor="application-status-filter" className="sr-only">
                    Filter by status
                  </label>
                  <select
                    id="application-status-filter"
                    className="toolbar-select"
                    value={statusFilter}
                    onChange={(event) => handleStatusFilterChange(event.target.value)}
                  >
                    <option value="">All statuses</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="application-location-filter" className="sr-only">
                    Filter by location
                  </label>
                  <input
                    id="application-location-filter"
                    type="search"
                    className="toolbar-input toolbar-location"
                    placeholder="Location…"
                    value={locationInput}
                    onChange={(event) => setLocationInput(event.target.value)}
                  />

                  <label htmlFor="application-sort-by" className="sr-only">
                    Sort applications by
                  </label>
                  <select
                    id="application-sort-by"
                    className="toolbar-select"
                    value={sortBy}
                    onChange={(event) => handleSortByChange(event.target.value)}
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        Sort: {option.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="toolbar-icon-button"
                    onClick={handleSortOrderToggle}
                    aria-label={
                      sortOrder === "asc"
                        ? "Sort ascending. Click to sort descending."
                        : "Sort descending. Click to sort ascending."
                    }
                    title={sortOrder === "asc" ? "Ascending" : "Descending"}
                  >
                    {sortOrder === "asc" ? "↑" : "↓"}
                  </button>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="toolbar-clear-button"
                      onClick={handleClearFilters}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {actionMessage && (
                <div
                  className={`tracker-feedback tracker-feedback-${actionMessage.type}`}
                  role={actionMessage.type === "error" ? "alert" : "status"}
                >
                  <span>{actionMessage.text}</span>
                  <button
                    type="button"
                    onClick={() => setActionMessage(null)}
                    aria-label="Dismiss message"
                  >
                    ×
                  </button>
                </div>
              )}

              {loading && applications.length === 0 ? (
                <p className="panel-message">Loading your applications…</p>
              ) : applications.length === 0 ? (
                <div className="panel-empty recent-empty">
                  <span className="empty-icon" aria-hidden="true">▤</span>
                  <strong>
                    {hasActiveFilters
                      ? "No matching applications"
                      : "No applications yet"}
                  </strong>
                  <p>
                    {hasActiveFilters
                      ? "Try adjusting your search or filter criteria."
                      : "Your tracked opportunities will appear here."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="empty-action-button"
                      onClick={handleClearFilters}
                    >
                      Clear filters
                    </button>
                  )}
                  {!hasActiveFilters && (
                    <button
                      type="button"
                      className="empty-add-application-button"
                      onClick={handleOpenAddApplication}
                    >
                      <span aria-hidden="true">+</span>
                      Add your first application
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className={`application-list${loading ? " is-loading" : ""}`}>
                    {applications.map((application) => {
                      const slug = getStatusSlug(application.status);
                      const isUpdating = Boolean(updatingIds[application._id]);
                      const isDeleting = Boolean(deletingIds[application._id]);

                      return (
                        <article className="application-row" key={application._id}>
                          <span className="company-avatar" aria-hidden="true">
                            {(application.companyName || "?").slice(0, 1).toUpperCase()}
                          </span>
                          <div className="application-copy">
                            <strong>{application.jobTitle}</strong>
                            <span>
                              {application.companyName}
                              {application.jobLocation ? ` · ${application.jobLocation}` : ""}
                              {application.jobType ? ` · ${application.jobType}` : ""}
                            </span>
                          </div>
                          <div className="application-status-control">
                            <label
                              htmlFor={`status-${application._id}`}
                              className="sr-only"
                            >
                              Update status for {application.jobTitle} at {application.companyName}
                            </label>
                            <select
                              id={`status-${application._id}`}
                              className={`application-status-select status-badge-${slug}`}
                              value={application.status || "Applied"}
                              disabled={isUpdating}
                              onChange={(event) =>
                                handleStatusUpdate(application, event.target.value)
                              }
                            >
                              {statuses.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                            {isUpdating && (
                              <span className="status-saving" aria-live="polite">
                                Saving…
                              </span>
                            )}
                          </div>
                          <time className="application-date" dateTime={application.applicationDate || undefined}>
                            {formatDate(application.applicationDate)}
                          </time>
                          <div className="application-row-actions">
                            <button
                              type="button"
                              className="application-edit-button"
                              onClick={() => handleOpenEditApplication(application)}
                              disabled={isDeleting || isUpdating}
                              aria-label={`Edit ${application.jobTitle} at ${application.companyName}`}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="application-delete-button"
                              onClick={() => handleDeleteApplication(application)}
                              disabled={isDeleting || isUpdating}
                              aria-label={`Delete ${application.jobTitle} at ${application.companyName}`}
                            >
                              {isDeleting ? "Deleting…" : "Delete"}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {pagination.totalPages > 1 && (
                    <nav className="tracker-pagination" aria-label="Applications pagination">
                      <span className="pagination-summary">
                        Showing {startItem}–{endItem} of {pagination.totalApplications}
                      </span>
                      <div className="pagination-controls">
                        <button
                          type="button"
                          className="pagination-button"
                          onClick={() => handlePageChange(page - 1)}
                          disabled={!pagination.hasPreviousPage || loading}
                        >
                          Previous
                        </button>
                        <span className="pagination-page">
                          Page {pagination.currentPage} of {pagination.totalPages}
                        </span>
                        <button
                          type="button"
                          className="pagination-button"
                          onClick={() => handlePageChange(page + 1)}
                          disabled={!pagination.hasNextPage || loading}
                        >
                          Next
                        </button>
                      </div>
                    </nav>
                  )}
                </>
              )}
            </section>
          <footer className="dashboard-footer">A little progress each day adds up to big results.</footer>
        </div>
      </main>

      {isAddApplicationOpen && (
        <div
          className="application-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseAddApplication();
          }}
        >
          <section
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-application-heading"
          >
            <header className="application-modal-header">
              <div>
                <p className="eyebrow">APPLICATION TRACKER</p>
                <h2 id="add-application-heading">Add an application</h2>
              </div>
              <button
                type="button"
                className="application-modal-close"
                onClick={handleCloseAddApplication}
                disabled={isCreatingApplication}
                aria-label="Close add application form"
              >
                ×
              </button>
            </header>

            <form className="application-form" onSubmit={handleCreateApplication}>
              {createApplicationError && (
                <p className="application-form-error" role="alert">
                  {createApplicationError}
                </p>
              )}

              <div className="application-form-grid">
                <label className="application-form-field">
                  Company name <span aria-hidden="true">*</span>
                  <input
                    autoFocus
                    name="companyName"
                    value={newApplication.companyName}
                    onChange={handleNewApplicationChange}
                    placeholder="e.g. Northstar"
                    maxLength={120}
                    required
                  />
                </label>
                <label className="application-form-field">
                  Job title <span aria-hidden="true">*</span>
                  <input
                    name="jobTitle"
                    value={newApplication.jobTitle}
                    onChange={handleNewApplicationChange}
                    placeholder="e.g. Product Designer"
                    maxLength={120}
                    required
                  />
                </label>
                <label className="application-form-field">
                  Location
                  <input
                    name="jobLocation"
                    value={newApplication.jobLocation}
                    onChange={handleNewApplicationChange}
                    placeholder="e.g. Remote"
                    maxLength={120}
                  />
                </label>
                <label className="application-form-field">
                  Job type
                  <select
                    name="jobType"
                    value={newApplication.jobType}
                    onChange={handleNewApplicationChange}
                  >
                    {jobTypes.map((jobType) => (
                      <option key={jobType} value={jobType}>{jobType}</option>
                    ))}
                  </select>
                </label>
                <label className="application-form-field">
                  Application date
                  <input
                    type="date"
                    name="applicationDate"
                    value={newApplication.applicationDate}
                    onChange={handleNewApplicationChange}
                  />
                </label>
                <label className="application-form-field">
                  Status
                  <select
                    name="status"
                    value={newApplication.status}
                    onChange={handleNewApplicationChange}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
                <label className="application-form-field application-form-wide">
                  Job link
                  <input
                    type="url"
                    name="jobLink"
                    value={newApplication.jobLink}
                    onChange={handleNewApplicationChange}
                    placeholder="https://example.com/job"
                    maxLength={2048}
                  />
                </label>
                <label className="application-form-field application-form-wide">
                  Notes
                  <textarea
                    name="notes"
                    value={newApplication.notes}
                    onChange={handleNewApplicationChange}
                    placeholder="Add a reminder or details about this role"
                    rows={3}
                    maxLength={2000}
                  />
                </label>
              </div>

              <div className="application-form-actions">
                <button
                  type="button"
                  className="application-form-cancel"
                  onClick={handleCloseAddApplication}
                  disabled={isCreatingApplication}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="add-application-button"
                  disabled={isCreatingApplication}
                >
                  {isCreatingApplication ? "Saving…" : "Add application"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {editingApplication && (
        <div
          className="application-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseEditApplication();
          }}
        >
          <section
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-application-heading"
          >
            <header className="application-modal-header">
              <div>
                <p className="eyebrow">APPLICATION TRACKER</p>
                <h2 id="edit-application-heading">Edit application</h2>
              </div>
              <button
                type="button"
                className="application-modal-close"
                onClick={handleCloseEditApplication}
                disabled={isSavingEdit}
                aria-label="Close edit application form"
              >
                ×
              </button>
            </header>

            <form className="application-form" onSubmit={handleSaveApplicationEdit}>
              {editApplicationError && (
                <p className="application-form-error" role="alert">
                  {editApplicationError}
                </p>
              )}

              <div className="application-form-grid">
                <label className="application-form-field">
                  Company name <span aria-hidden="true">*</span>
                  <input
                    autoFocus
                    name="companyName"
                    value={editApplicationForm.companyName}
                    onChange={handleEditApplicationChange}
                    maxLength={120}
                    required
                  />
                </label>
                <label className="application-form-field">
                  Job title <span aria-hidden="true">*</span>
                  <input
                    name="jobTitle"
                    value={editApplicationForm.jobTitle}
                    onChange={handleEditApplicationChange}
                    maxLength={120}
                    required
                  />
                </label>
                <label className="application-form-field">
                  Location
                  <input
                    name="jobLocation"
                    value={editApplicationForm.jobLocation}
                    onChange={handleEditApplicationChange}
                    maxLength={120}
                  />
                </label>
                <label className="application-form-field">
                  Job type
                  <select
                    name="jobType"
                    value={editApplicationForm.jobType}
                    onChange={handleEditApplicationChange}
                  >
                    {jobTypes.map((jobType) => (
                      <option key={jobType} value={jobType}>{jobType}</option>
                    ))}
                  </select>
                </label>
                <label className="application-form-field">
                  Application date
                  <input
                    type="date"
                    name="applicationDate"
                    value={editApplicationForm.applicationDate}
                    onChange={handleEditApplicationChange}
                  />
                </label>
                <label className="application-form-field">
                  Status
                  <select
                    name="status"
                    value={editApplicationForm.status}
                    onChange={handleEditApplicationChange}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
                <label className="application-form-field application-form-wide">
                  Job link
                  <input
                    type="url"
                    name="jobLink"
                    value={editApplicationForm.jobLink}
                    onChange={handleEditApplicationChange}
                    placeholder="https://example.com/job"
                    maxLength={2048}
                  />
                </label>
                <label className="application-form-field application-form-wide">
                  Notes
                  <textarea
                    name="notes"
                    value={editApplicationForm.notes}
                    onChange={handleEditApplicationChange}
                    placeholder="Add interview prep notes, contact details, or reminders"
                    rows={3}
                    maxLength={2000}
                  />
                </label>
              </div>

              <div className="application-form-actions">
                <button
                  type="button"
                  className="application-form-cancel"
                  onClick={handleCloseEditApplication}
                  disabled={isSavingEdit}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="add-application-button"
                  disabled={isSavingEdit}
                >
                  {isSavingEdit ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
