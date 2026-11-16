import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import App from "../App";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  localStorage.setItem("lba-language", "en");
});

it("opens the public home without requesting private data and switches illustrative subjects", () => {
  const network = vi.spyOn(globalThis, "fetch");
  render(<App />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Understand the stumbling blocks",
  );
  expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Science" }));
  expect(screen.getByText("Particle model")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Science" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(network).not.toHaveBeenCalled();
});

it("opens the teacher portal and returns home, with browser back navigation", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("link", { name: /For teachers/ }));
  expect(screen.getByRole("button", { name: "Teacher" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(location.search).toBe("?portal=teacher");
  fireEvent.click(screen.getByRole("button", { name: "Researcher" }));
  expect(location.search).toBe("?portal=researcher");
  fireEvent.click(screen.getByRole("button", { name: "Back to home" }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Understand the stumbling blocks",
  );
  window.history.replaceState(null, "", "/?portal=researcher");
  fireEvent(window, new PopStateEvent("popstate"));
  expect(screen.getByRole("button", { name: "Researcher" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

it("retains the direct judge link and both public home languages", () => {
  render(<App />);
  fireEvent.change(screen.getByRole("combobox", { name: "Display language" }), {
    target: { value: "th" },
  });
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "เข้าใจจุดที่ติดขัด",
  );
  fireEvent.click(
    screen.getByRole("link", { name: "ชมตัวอย่างสำหรับกรรมการ" }),
  );
  expect(location.search).toBe("?portal=judge");
  expect(
    screen.getByLabelText(/ชื่อผู้ใช้|Preview username/),
  ).toBeInTheDocument();
});
