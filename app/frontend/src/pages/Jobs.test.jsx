import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Jobs from "./Jobs";

const mockGetJobListings = vi.fn();
const mockGetJobListing = vi.fn();
const mockGetApplications = vi.fn();
const mockCreateApplication = vi.fn();

vi.mock("../services/api", () => ({
  getJobListings: (...args) => mockGetJobListings(...args),
  getJobListing: (...args) => mockGetJobListing(...args),
  getApplications: (...args) => mockGetApplications(...args),
  createApplication: (...args) => mockCreateApplication(...args),
  logoutUser: vi.fn(),
}));

const sampleJobs = [
  {
    _id: "job-1",
    slug: "junior-frontend-engineer-northstar",
    title: "Junior Frontend Engineer",
    company: "Northstar",
    location: "Bengaluru, India",
    jobType: "Full-time",
    description: "Build accessible, responsive product experiences with React.",
    eligibilityRequirements: [
      "0-2 years of frontend experience",
      "Strong JavaScript and CSS skills",
      "Familiar with code reviews",
    ],
    jobLink: "https://example.com/jobs/northstar-frontend",
    postedDate: "2026-12-28T09:00:00.000Z",
  },
  {
    _id: "job-2",
    slug: "product-design-intern-fieldwork",
    title: "Product Design Intern",
    company: "Fieldwork",
    location: "Remote",
    jobType: "Internship",
    description: "Prototype clear, useful product workflows with senior designers.",
    eligibilityRequirements: [
      "Currently pursuing a design-related degree",
      "Portfolio of user-centered work",
    ],
    jobLink: "https://example.com/jobs/fieldwork-design-intern",
    postedDate: "2026-12-26T09:00:00.000Z",
  },
];

describe("Jobs discovery page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem(
      "user",
      JSON.stringify({ name: "Sonali Rao", email: "sonali@example.com" })
    );
    mockGetApplications.mockResolvedValue({
      success: true,
      applications: [],
    });
  });

  it("renders job cards, filters by job type, opens details, and adds a job to tracker", async () => {
    mockGetJobListings.mockResolvedValue({
      success: true,
      jobs: sampleJobs,
      totalJobs: 2,
      totalPages: 1,
      currentPage: 1,
      limit: 6,
    });
    mockGetJobListing.mockResolvedValue({
      success: true,
      job: sampleJobs[0],
    });
    mockCreateApplication.mockResolvedValue({ success: true });

    render(
      <MemoryRouter>
        <Jobs />
      </MemoryRouter>
    );

    expect(await screen.findByText("Junior Frontend Engineer")).toBeTruthy();
    expect(screen.getByText("Product Design Intern")).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/filter by job type/i), {
      target: { value: "Internship" },
    });

    await waitFor(() => {
      expect(mockGetJobListings).toHaveBeenLastCalledWith(
        expect.objectContaining({ jobType: "Internship", page: 1 }),
        expect.any(AbortSignal)
      );
    });

    const viewButtons = screen.getAllByRole("button", { name: /view details/i });
    fireEvent.click(viewButtons[0]);

    expect(
      await screen.findByRole("heading", { name: /junior frontend engineer/i })
    ).toBeTruthy();
    expect(screen.getByText("Familiar with code reviews")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /add to application tracker/i })
    );

    await waitFor(() => {
      expect(mockCreateApplication).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: "Northstar",
          jobTitle: "Junior Frontend Engineer",
          jobLocation: "Bengaluru, India",
          jobType: "Full-time",
          status: "Applied",
          jobLink: "https://example.com/jobs/northstar-frontend",
        })
      );
    });
  });
});
