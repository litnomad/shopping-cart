import { test, expect, vi, describe, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./src/App";
import Shopping from "./src/Shopping";
import Cart from "./src/Cart";

test("renders App", () => {
  render(<App />);

  screen.debug();
});

test("renders Shopping page", () => {
  render(<App />);

  expect(screen.getByText("Shopping page!")).toBeInTheDocument();
});

test("renders Shopping Cart (0)", () => {
  render(<App />);

  expect(
    screen.getByRole("link", { name: "Shopping Cart" }),
  ).toBeInTheDocument();
  expect(screen.getByText("(0)")).toBeInTheDocument();
});

test("Add to Cart buttons appear on the Shopping page", async () => {
  render(<Shopping />);

  expect(await screen.findAllByRole("button", { name: "Add to Cart" }));
});

test("updates to Shopping Cart (2) in real time when input of the quantity is 2 and Add to Cart is clicked", async () => {
  const user = userEvent.setup();

  render(<App />);

  const inputs = await screen.findAllByLabelText("Quantity:");
  const buttons = await screen.findAllByRole("button", {
    name: "Add to Cart",
  });

  await user.type(inputs[0], "2");
  await user.click(buttons[0]);

  expect(screen.getByText("(2)")).toBeInTheDocument();
});

test("quantity of 2 is displayed on the Cart page when items are added", async () => {
  const user = userEvent.setup();

  render(<App />);

  const inputs = await screen.findAllByLabelText("Quantity:");
  const buttons = await screen.findAllByRole("button", {
    name: "Add to Cart",
  });

  // add items on the main page
  await user.type(inputs[0], "2");
  await user.click(buttons[0]);

  // navigate to the Cart page
  await user.click(screen.getByRole("link", { name: "Shopping Cart" }));

  expect(screen.getByText("Quantity: 2")).toBeInTheDocument();
});

test("toggles input when the edit button is clicked on the Cart page ", async () => {
  const user = userEvent.setup();

  const mockItems = [
    {
      id: 1,
      product: "product",
      image: "image",
      price: "$1",
      quantity: "2",
    },
  ];

  render(<Cart items={mockItems} />);

  const editButton = await screen.findByRole("button", { name: "Edit" });
  await user.click(editButton);
  const input = await screen.findAllByRole("spinbutton");

  expect(input.length).toEqual(1);
});

// resets navigation from previous test
describe("component functionality", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });

  test("mock fetch works", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => {
        const products = [];

        for (let i = 0; i <= 5; i++) {
          products.push({
            id: i,
            title: `Product-${i}`,
            image: "imageUrl",
            price: 1,
          });
        }

        return Promise.resolve({
          json: () => Promise.resolve(products),
        });
      }),
    );

    render(<App />);

    expect(await screen.findByText("Product-0"));
    expect(await screen.findByText("Product-1"));
    expect(await screen.findByText("Product-2"));
    expect(await screen.findByText("Product-3"));
    expect(await screen.findByText("Product-4"));
  });

  test("updates quantity on the Cart page when the input is updated to 4", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => {
        const products = [];

        for (let i = 0; i <= 5; i++) {
          products.push({
            id: i,
            title: `Product-${i}`,
            image: "imageUrl",
            price: 1,
          });
        }

        return Promise.resolve({
          json: () => Promise.resolve(products),
        });
      }),
    );

    render(<App />);

    const user = userEvent.setup();

    const inputs = await screen.findAllByLabelText("Quantity:");
    const buttons = await screen.findAllByRole("button", {
      name: "Add to Cart",
    });

    // add items from the shopping page
    await user.type(inputs[0], "1");
    await user.click(buttons[0]);

    // navigate to the Cart page
    await user.click(screen.getByRole("link", { name: "Shopping Cart" }));

    // click the edit button
    const editButton = await screen.findByRole("button", { name: "Edit" });
    await user.click(editButton);

    // clear input and type "4"
    const input = await screen.findByRole("spinbutton");
    await user.clear(input);
    await user.type(input, "4");

    const confirm = await screen.findByRole("button", { name: "Confirm" });
    await user.click(confirm);

    expect(await screen.findByText("Quantity: 4"));
  });
});
