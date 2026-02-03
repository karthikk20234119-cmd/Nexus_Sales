import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Wrapper component for tests that need routing
function TestWrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter>{children}</BrowserRouter>;
}

describe("UI Components", () => {
  describe("Button", () => {
    it("should render button with text", () => {
      render(<Button>Click me</Button>);
      expect(screen.getByRole("button")).toHaveTextContent("Click me");
    });

    it("should render button with different variants", () => {
      const { rerender } = render(<Button variant="default">Default</Button>);
      expect(screen.getByRole("button")).toBeInTheDocument();

      rerender(<Button variant="outline">Outline</Button>);
      expect(screen.getByRole("button")).toBeInTheDocument();

      rerender(<Button variant="destructive">Destructive</Button>);
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should render disabled button", () => {
      render(<Button disabled>Disabled</Button>);
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });

  describe("Card", () => {
    it("should render card with title", () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Test Title</CardTitle>
          </CardHeader>
          <CardContent>Test Content</CardContent>
        </Card>,
      );

      expect(screen.getByText("Test Title")).toBeInTheDocument();
      expect(screen.getByText("Test Content")).toBeInTheDocument();
    });
  });

  describe("Badge", () => {
    it("should render badge with text", () => {
      render(<Badge>Status</Badge>);
      expect(screen.getByText("Status")).toBeInTheDocument();
    });

    it("should render badge with different variants", () => {
      const { rerender } = render(<Badge variant="default">Default</Badge>);
      expect(screen.getByText("Default")).toBeInTheDocument();

      rerender(<Badge variant="secondary">Secondary</Badge>);
      expect(screen.getByText("Secondary")).toBeInTheDocument();

      rerender(<Badge variant="outline">Outline</Badge>);
      expect(screen.getByText("Outline")).toBeInTheDocument();
    });
  });
});

describe("Utility Functions", () => {
  describe("Currency Formatting", () => {
    it("should format currency in INR", () => {
      const formatCurrency = (amount: number, currency: string = "INR") => {
        return new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency,
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }).format(amount);
      };

      expect(formatCurrency(1000)).toBe("₹1,000");
      expect(formatCurrency(10000)).toBe("₹10,000");
      expect(formatCurrency(100000)).toBe("₹1,00,000");
    });
  });

  describe("Date Formatting", () => {
    it("should format date correctly", () => {
      const formatDate = (date: Date) => {
        return date.toLocaleDateString("en-IN", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      };

      const testDate = new Date("2024-01-15");
      const formatted = formatDate(testDate);
      expect(formatted).toContain("2024");
      expect(formatted).toContain("Jan");
      expect(formatted).toContain("15");
    });
  });

  describe("Initials Generation", () => {
    it("should generate initials from name", () => {
      const getInitials = (name: string) =>
        name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);

      expect(getInitials("John Doe")).toBe("JD");
      expect(getInitials("Alice")).toBe("A");
      expect(getInitials("John Michael Doe")).toBe("JM");
    });
  });

  describe("Phone Formatting", () => {
    it("should format Indian phone numbers", () => {
      const formatPhone = (phone: string) => {
        const cleaned = phone.replace(/\D/g, "");
        if (cleaned.length === 10) {
          return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
        }
        return phone;
      };

      expect(formatPhone("9876543210")).toBe("+91 98765 43210");
      expect(formatPhone("1234567890")).toBe("+91 12345 67890");
    });
  });

  describe("Status Color Mapping", () => {
    it("should return correct color for order status", () => {
      const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
          draft: "gray",
          submitted: "blue",
          approved: "green",
          rejected: "red",
          dispatched: "purple",
          delivered: "emerald",
          cancelled: "red",
        };
        return colors[status] || "gray";
      };

      expect(getStatusColor("approved")).toBe("green");
      expect(getStatusColor("rejected")).toBe("red");
      expect(getStatusColor("submitted")).toBe("blue");
      expect(getStatusColor("unknown")).toBe("gray");
    });
  });
});
