import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Dashboard from "./Dashboard";

const mockGetDashboardAnalytics = vi.fn();
const mockGetApplications = vi.fn();
const mockUpdateApplication = vi.fn();

vi.mock("../services/api", () => ({
  getDashboardAnalytics: (...args) => mockGetDashboardAnalytics(...args),
  getApplications: (...args) => mockGetApplications(...args),
  createApplication: vi.fn(),
  updateApplication: (...args) => mockUpdateApplication(...args),
  updateApplicationStatus: vi.fn(),
  deleteApplication: vi.fn(),
  logoutUser: vi.fn(),
}));

const sampleAnalytics = {
  success: true,
  totalApplications: 4,
  statusCounts: {
    Applied: 1,
    "Under Review": 1,
    "Interview Scheduled": 1,
    Selected: 1,
    Rejected: 0,
  },
  recentApplications: [
    {
      _id: "app-1",
      companyName: "Northstar",
      jobTitle: "Frontend Engineer",
      jobLocation: "Remote",
      status: "Interview Scheduled",
      applicationDate: "2026-12-20T00:00:00.000Z",
      createdAt: "2026-12-20T00:00:00.000Z",
    },
    {
      _id: "app-2",
      companyName: "Acme Corp",
      jobTitle: "Product Analyst",
      jobLocation: "Bengaluru",
      status: "Applied",
      applicationDate: "2026-12-18T00:00:00.000Z",
      createdAt: "2026-12-18T00:00:00.000Z",
    },
  ],
  interviewStatistics: {
    interviewCount: 1,
    totalApplications: 4,
    interviewPercentage: 25,
    applications: [
      {
        _id: "app-1",
        companyName: "Northstar",
        jobTitle: "Frontend Engineer",
        status: "Interview Scheduled",
      },
    ],
  },
};

const sampleApplicationsResponse = {
  success: true,
  applications: sampleAnalytics.recentApplications,
  totalApplications: 4,
  totalPages: 1,
  currentPage: 1,
  limit: 8,
  hasNextPage: false,
  hasPreviousPage: false,
};

describe("Dashboard overview analytics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem(
      "user",
      JSON.stringify({ name: "Sonali Rao", email: "sonali@example.com" })
    );
  });

  it("renders summary cards, status distribution chart, and recent activity from analytics API", async () => {
    mockGetDashboardAnalytics.mockResolvedValue(sampleAnalytics);
    mockGetApplications.mockResolvedValue(sampleApplicationsResponse);

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(mockGetDashboardAnalytics).toHaveBeenCalledTimes(1);
    });

    expect(await screen.findByText("25% interview rate")).toBeTruthy();
    expect(screen.getByText("25% offer rate")).toBeTruthy();
    expect(
      screen.getByRole("img", {
        name: /application status distribution across 4 applications/i,
      })
    ).toBeTruthy();
    expect(screen.getByText("Interview pipeline")).toBeTruthy();
    expect(screen.getByText(/1 active · 25%/i)).toBeTruthy();
    expect(screen.getAllByText("Frontend Engineer").length).toBeGreaterThan(0);

    // Clicking a status distribution row filters the applications API call
    fireEvent.click(
      screen.getByRole("button", {
        name: /Interview Scheduled\s*1\s*25%/i,
      })
    );

    await waitFor(() => {
      expect(mockGetApplications).toHaveBeenLastCalledWith(
        expect.objectContaining({
          status: "Interview Scheduled",
          page: 1,
        }),
        expect.any(AbortSignal)
      );
    });
  });

  it("renders empty states when the user has no applications", async () => {
    mockGetDashboardAnalytics.mockResolvedValue({
      success: true,
      totalApplications: 0,
      statusCounts: {
        Applied: 0,
        "Under Review": 0,
        "Interview Scheduled": 0,
        Selected: 0,
        Rejected: 0,
      },
      recentApplications: [],
      interviewStatistics: {
        interviewCount: 0,
        totalApplications: 0,
        interviewPercentage: 0,
        applications: [],
      },
    });
    mockGetApplications.mockResolvedValue({
      success: true,
      applications: [],
      totalApplications: 0,
      totalPages: 0,
      currentPage: 1,
      limit: 8,
      hasNextPage: false,
      hasPreviousPage: false,
    });

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    expect(await screen.findByText("Your progress starts here")).toBeTruthy();
    expect(screen.getByText("No recent activity yet")).toBeTruthy();
    expect(screen.getByText("No applications yet")).toBeTruthy();
  });

  it("opens edit modal and updates application details", async () => {
    mockGetDashboardAnalytics.mockResolvedValue(sampleAnalytics);
    mockGetApplications.mockResolvedValue(sampleApplicationsResponse);
    mockUpdateApplication.mockResolvedValue({ success: true });

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    const editButton = await screen.findByRole("button", {
      name: /edit frontend engineer at northstar/i,
    });
    fireEvent.click(editButton);

    expect(
      screen.getByRole("heading", { name: /edit application/i })
    ).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/location/i), {
      target: { value: "Bengaluru, India" },
    });
    fireEvent.change(screen.getByLabelText(/notes/i), {
      target: { value: "Prepare React system design notes" },
    });
    fireEvent.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(mockUpdateApplication).toHaveBeenCalledWith(
        "app-1",
        expect.objectContaining({
          companyName: "Northstar",
          jobTitle: "Frontend Engineer",
          jobLocation: "Bengaluru, India",
          notes: "Prepare React system design notes",
        })
      );
    });
  });
});
