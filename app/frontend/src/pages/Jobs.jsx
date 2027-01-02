import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  createApplication,
  getApplications,
  getJobListing,
  getJobListings,
  logoutUser,
} from "../services/api";
import "./Dashboard.css";
import "./Jobs.css";

const jobTypes = ["Full-time", "Part-time", "Internship", "Contract", "Remote"];
const PAGE_LIMIT = 6;

const formatDate = (date) => {
  if (!date) return "Recently posted";

  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? "Recently posted"
    : parsedDate.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

const getTodayInputDate = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const getApiError = (requestError, fallback) =>
  requestError.response?.data?.message || fallback;

const getSafeExternalUrl = (url) => {
  if (!url || typeof url !== "string") return "";

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
};

const getJobKey = (company, title) =>
  `${(company || "").trim().toLowerCase()}::${(title || "").trim().toLowerCase()}`;

function Jobs() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    totalJobs: 0,
    totalPages: 0,
    currentPage: 1,
    limit: PAGE_LIMIT,
  });

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const [trackedKeys, setTrackedKeys] = useState(() => new Set());
  const [trackedLinks, setTrackedLinks] = useState(() => new Set());
  const [addingIds, setAddingIds] = useState({});
  const [actionMessage, setActionMessage] = useState(null);

  const [selectedJob, setSelectedJob] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Load existing tracked applications to indicate which discovered jobs are already saved
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getApplications({ page: 1, limit: 100 }, controller.signal)
      .then((data) => {
        if (!active) return;

        const items = Array.isArray(data.applications) ? data.applications : [];
        const keys = new Set();
        const links = new Set();

        items.forEach((app) => {
          keys.add(getJobKey(app.companyName, app.jobTitle));
          if (app.jobLink) links.add(app.jobLink.trim());
        });

        setTrackedKeys(keys);
        setTrackedLinks(links);
      })
      .catch(() => {
        // Non-blocking: user can still browse and add jobs if tracker lookup fails.
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  // Close job details modal on Escape
  useEffect(() => {
    if (!selectedJob) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedJob(null);
        setDetailsError("");
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [selectedJob]);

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

  // Fetch jobs from backend Job Discovery API
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const params = { page, limit: PAGE_LIMIT };
    if (searchQuery) params.search = searchQuery;
    if (locationFilter) params.location = locationFilter;
    if (jobTypeFilter) params.jobType = jobTypeFilter;

    getJobListings(params, controller.signal)
      .then((data) => {
        if (!active) return;

        const items = Array.isArray(data.jobs) ? data.jobs : [];
        setJobs(items);
        setPagination({
          totalJobs: data.totalJobs ?? items.length,
          totalPages: data.totalPages ?? 0,
          currentPage: data.currentPage ?? page,
          limit: data.limit ?? PAGE_LIMIT,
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
          getApiError(
            requestError,
            "We couldn't load job listings right now. Please try again."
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
  }, [page, searchQuery, locationFilter, jobTypeFilter, refreshTick]);

  const isJobTracked = (job) => {
    if (!job) return false;
    const key = getJobKey(job.company, job.title);
    const link = (job.jobLink || "").trim();
    return trackedKeys.has(key) || (Boolean(link) && trackedLinks.has(link));
  };

  const triggerReload = () => {
    setLoading(true);
    setError("");
    setRefreshTick((tick) => tick + 1);
  };

  const handleJobTypeChange = (event) => {
    setLoading(true);
    setError("");
    setJobTypeFilter(event.target.value);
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
    setJobTypeFilter("");
    setPage(1);
  };

  const handleViewDetails = async (job) => {
    setSelectedJob(job);
    setDetailsError("");
    const jobIdentifier = job._id || job.slug;
    if (!jobIdentifier) return;

    setDetailsLoading(true);
    try {
      const data = await getJobListing(jobIdentifier);
      if (data?.job) {
        setSelectedJob(data.job);
      }
    } catch (requestError) {
      setDetailsError(
        getApiError(
          requestError,
          "Showing cached details because the latest listing could not be loaded."
        )
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleAddToTracker = async (job) => {
    const jobId = job._id || job.slug || getJobKey(job.company, job.title);
    if (!job || isJobTracked(job) || addingIds[jobId]) return;

    setActionMessage(null);
    setAddingIds((prev) => ({ ...prev, [jobId]: true }));

    try {
      await createApplication({
        companyName: (job.company || "").trim(),
        jobTitle: (job.title || "").trim(),
        jobLocation: (job.location || "").trim(),
        jobType: jobTypes.includes(job.jobType) ? job.jobType : "Full-time",
        applicationDate: getTodayInputDate(),
        status: "Applied",
        jobLink: (job.jobLink || "").trim(),
        notes: "",
      });

      setTrackedKeys((prev) => {
        const next = new Set(prev);
        next.add(getJobKey(job.company, job.title));
        return next;
      });
      if (job.jobLink) {
        setTrackedLinks((prev) => {
          const next = new Set(prev);
          next.add(job.jobLink.trim());
          return next;
        });
      }

      setActionMessage({
        type: "success",
        text: `Added "${job.title}" at ${job.company} to your application tracker.`,
      });
    } catch (requestError) {
      setActionMessage({
        type: "error",
        text: getApiError(
          requestError,
          "Could not add this job to your tracker. Please try again."
        ),
      });
    } finally {
      setAddingIds((prev) => {
        const next = { ...prev };
        delete next[jobId];
        return next;
      });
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

  const hasActiveFilters = Boolean(searchQuery || locationFilter || jobTypeFilter);
  const startItem =
    pagination.totalJobs === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.currentPage * pagination.limit,
    pagination.totalJobs
  );

  const selectedJobKey = selectedJob
    ? selectedJob._id || selectedJob.slug || getJobKey(selectedJob.company, selectedJob.title)
    : "";
  const selectedJobTracked = isJobTracked(selectedJob);
  const selectedJobSafeLink = getSafeExternalUrl(selectedJob?.jobLink);

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link className="dashboard-brand" to="/dashboard" aria-label="CareerPulse home">
          <span className="brand-mark">C</span>
          <span>Career<span>Pulse</span></span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <Link className="dashboard-nav-link" to="/dashboard">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
              <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
            </svg>
            Overview
          </Link>
          <Link className="dashboard-nav-link active" to="/jobs" aria-current="page">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2" />
            </svg>
            Discover jobs
          </Link>
          <Link className="dashboard-nav-link" to="/dashboard#applications">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5h10M7 8.5h10M7 12.5h6M5 2.5h14a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2-3-2-2 2v-19a1 1 0 0 1 1-1Z" />
            </svg>
            Applications
          </Link>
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
          <span>Workspace <span className="breadcrumb-divider">/</span> Discover jobs</span>
          <Link className="topbar-profile-link" to="/dashboard#applications">
            View tracker <span aria-hidden="true">↗</span>
          </Link>
        </header>

        <div className="dashboard-content">
          <section className="jobs-hero">
            <div>
              <p className="eyebrow">JOB DISCOVERY</p>
              <h1>Find your next opportunity</h1>
              <p>
                Search curated roles, review eligibility requirements, and save promising matches directly to your application tracker.
              </p>
            </div>
            <div className="jobs-hero-stat">
              <strong>{loading && pagination.totalJobs === 0 ? "—" : pagination.totalJobs}</strong>
              <span>{pagination.totalJobs === 1 ? "Open role" : "Open roles"}</span>
            </div>
          </section>

          <section className="dashboard-panel jobs-panel" aria-labelledby="jobs-heading">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">EXPLORE ROLES</p>
                <h2 id="jobs-heading">Available job listings</h2>
              </div>
              {loading && <span className="loading-label">Loading…</span>}
            </div>

            <div className="jobs-toolbar" role="search" aria-label="Search and filter job listings">
              <div className="toolbar-search">
                <label htmlFor="job-search" className="sr-only">
                  Search jobs by title or company
                </label>
                <input
                  id="job-search"
                  type="search"
                  className="toolbar-input"
                  placeholder="Search by job title or company…"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                />
              </div>

              <div className="toolbar-filters">
                <label htmlFor="job-location-filter" className="sr-only">
                  Filter by location
                </label>
                <input
                  id="job-location-filter"
                  type="search"
                  className="toolbar-input toolbar-location"
                  placeholder="Location…"
                  value={locationInput}
                  onChange={(event) => setLocationInput(event.target.value)}
                />

                <label htmlFor="job-type-filter" className="sr-only">
                  Filter by job type
                </label>
                <select
                  id="job-type-filter"
                  className="toolbar-select"
                  value={jobTypeFilter}
                  onChange={handleJobTypeChange}
                >
                  <option value="">All job types</option>
                  {jobTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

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

            {error && (
              <div className="dashboard-error" role="alert">
                <span>{error}</span>
                <button type="button" onClick={triggerReload} disabled={loading}>
                  Try again
                </button>
              </div>
            )}

            {actionMessage && (
              <div
                className={`tracker-feedback tracker-feedback-${actionMessage.type}`}
                role={actionMessage.type === "error" ? "alert" : "status"}
              >
                <span>
                  {actionMessage.text}{" "}
                  {actionMessage.type === "success" && (
                    <Link className="feedback-link" to="/dashboard#applications">
                      Open tracker
                    </Link>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setActionMessage(null)}
                  aria-label="Dismiss message"
                >
                  ×
                </button>
              </div>
            )}

            {loading && jobs.length === 0 ? (
              <p className="panel-message">Loading job listings…</p>
            ) : jobs.length === 0 ? (
              <div className="panel-empty recent-empty">
                <span className="empty-icon" aria-hidden="true">⌕</span>
                <strong>
                  {hasActiveFilters ? "No matching jobs found" : "No job listings available"}
                </strong>
                <p>
                  {hasActiveFilters
                    ? "Try broadening your search, location, or job type filter."
                    : "New opportunities will appear here as soon as they are published."}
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
              </div>
            ) : (
              <>
                <div className={`jobs-grid${loading ? " is-loading" : ""}`}>
                  {jobs.map((job) => {
                    const jobId = job._id || job.slug || getJobKey(job.company, job.title);
                    const tracked = isJobTracked(job);
                    const isAdding = Boolean(addingIds[jobId]);
                    const requirements = Array.isArray(job.eligibilityRequirements)
                      ? job.eligibilityRequirements
                      : [];
                    const previewRequirements = requirements.slice(0, 2);
                    const extraCount = Math.max(0, requirements.length - previewRequirements.length);

                    return (
                      <article className="job-card" key={jobId}>
                        <div className="job-card-header">
                          <span className="company-avatar job-card-avatar" aria-hidden="true">
                            {(job.company || "?").slice(0, 1).toUpperCase()}
                          </span>
                          <div className="job-card-meta">
                            <h3>{job.title}</h3>
                            <p className="job-card-company">
                              {job.company} · {job.location}
                            </p>
                          </div>
                          <span className="job-type-badge">{job.jobType}</span>
                        </div>

                        <p className="job-card-description">{job.description}</p>

                        {previewRequirements.length > 0 && (
                          <ul className="job-card-requirements" aria-label="Eligibility highlights">
                            {previewRequirements.map((req) => (
                              <li key={req}>{req}</li>
                            ))}
                            {extraCount > 0 && (
                              <li className="requirement-more">+{extraCount} more</li>
                            )}
                          </ul>
                        )}

                        <div className="job-card-footer">
                          <time className="job-card-date" dateTime={job.postedDate || undefined}>
                            Posted {formatDate(job.postedDate)}
                          </time>
                          <div className="job-card-actions">
                            <button
                              type="button"
                              className="job-details-button"
                              onClick={() => handleViewDetails(job)}
                            >
                              View details
                            </button>
                            <button
                              type="button"
                              className={`job-track-button${tracked ? " is-tracked" : ""}`}
                              disabled={tracked || isAdding}
                              onClick={() => handleAddToTracker(job)}
                            >
                              {tracked ? "Added to tracker" : isAdding ? "Adding…" : "Add to tracker"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {pagination.totalPages > 1 && (
                  <nav className="tracker-pagination" aria-label="Job listings pagination">
                    <span className="pagination-summary">
                      Showing {startItem}–{endItem} of {pagination.totalJobs}
                    </span>
                    <div className="pagination-controls">
                      <button
                        type="button"
                        className="pagination-button"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={pagination.currentPage <= 1 || loading}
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
                        disabled={pagination.currentPage >= pagination.totalPages || loading}
                      >
                        Next
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </section>

          <footer className="dashboard-footer">
            Discovered a great fit? Save it to your tracker to stay on top of every stage.
          </footer>
        </div>
      </main>

      {selectedJob && (
        <div
          className="application-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedJob(null);
              setDetailsError("");
            }
          }}
        >
          <section
            className="application-modal job-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-details-heading"
          >
            <header className="application-modal-header">
              <div>
                <p className="eyebrow">{selectedJob.company}</p>
                <h2 id="job-details-heading">{selectedJob.title}</h2>
                <div className="job-details-meta-row">
                  <span>{selectedJob.location}</span>
                  <span className="job-type-badge">{selectedJob.jobType}</span>
                  <time dateTime={selectedJob.postedDate || undefined}>
                    Posted {formatDate(selectedJob.postedDate)}
                  </time>
                </div>
              </div>
              <button
                type="button"
                className="application-modal-close"
                onClick={() => {
                  setSelectedJob(null);
                  setDetailsError("");
                }}
                aria-label="Close job details"
              >
                ×
              </button>
            </header>

            {detailsLoading && (
              <p className="job-details-note">Refreshing listing details…</p>
            )}
            {detailsError && (
              <p className="application-form-error" role="alert">
                {detailsError}
              </p>
            )}

            <div className="job-details-body">
              <div className="job-details-section">
                <h3>About the role</h3>
                <p>{selectedJob.description}</p>
              </div>

              {Array.isArray(selectedJob.eligibilityRequirements) &&
                selectedJob.eligibilityRequirements.length > 0 && (
                  <div className="job-details-section">
                    <h3>Eligibility requirements</h3>
                    <ul className="job-details-list">
                      {selectedJob.eligibilityRequirements.map((requirement) => (
                        <li key={requirement}>{requirement}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>

            <div className="application-form-actions job-details-actions">
              {selectedJobSafeLink && (
                <a
                  className="job-external-link"
                  href={selectedJobSafeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Apply on company site <span aria-hidden="true">↗</span>
                </a>
              )}
              <button
                type="button"
                className="application-form-cancel"
                onClick={() => {
                  setSelectedJob(null);
                  setDetailsError("");
                }}
              >
                Close
              </button>
              <button
                type="button"
                className={`add-application-button${selectedJobTracked ? " is-tracked-solid" : ""}`}
                disabled={selectedJobTracked || Boolean(addingIds[selectedJobKey])}
                onClick={() => handleAddToTracker(selectedJob)}
              >
                {selectedJobTracked
                  ? "Added to tracker"
                  : addingIds[selectedJobKey]
                    ? "Adding…"
                    : "Add to application tracker"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Jobs;
