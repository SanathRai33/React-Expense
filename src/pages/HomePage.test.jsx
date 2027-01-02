
import { describe, test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import HomePage from "./HomePage";
import expensesReducer from "../store/expenses";
import themeReducer from "../store/theme";
import authReducer from "../store/auth";

const renderHomePage = (expenses = []) => {
    const store = configureStore({
        reducer: {
            expenses: expensesReducer,
            theme: themeReducer,
            auth: authReducer,
        },
        preloadedState: {
            expenses: {
                items: expenses,
                totalAmount: expenses.reduce((total, item) => total + item.amount, 0),
            },
            theme: {
                isDark: false,
                isPremiumActivated: false,
            },
            auth: {
                token: null,
                userId: null,
            },
        },
    });

    return render(
        <Provider store={store}>
            <HomePage />
        </Provider>
    );
};

describe("HomePage", () => {
    test("renders Add Expense heading", () => {
        renderHomePage();
        expect(screen.getByText("Add Expense")).toBeInTheDocument();
    });

    test("renders Money Spent label", () => {
        renderHomePage();
        expect(screen.getByText("Money Spent")).toBeInTheDocument();
    });

    test("renders Description label", () => {
        renderHomePage();
        expect(screen.getByText("Description")).toBeInTheDocument();
    });

    test("renders Category label", () => {
        renderHomePage();
        expect(screen.getByText("Category")).toBeInTheDocument();
    });

    test("renders Add Expense button", () => {
        renderHomePage();
        expect(screen.getByText("Add Expense")).toBeInTheDocument();
    });

    test("renders Your Expenses heading", () => {
        renderHomePage();
        expect(screen.getByText("Your Expenses")).toBeInTheDocument();
    });

    test("shows empty message when there are no expenses", () => {
        renderHomePage();
        expect(screen.getByText("No expenses added yet.")).toBeInTheDocument();
    });

    test("shows expense category", () => {
        renderHomePage([
            {
                id: "1",
                amount: 120,
                description: "Lunch",
                category: "Food",
            },
        ]);
        expect(screen.getByText("Food")).toBeInTheDocument();
    });

    test("shows expense description", () => {
        renderHomePage([
            {
                id: "1",
                amount: 120,
                description: "Lunch",
                category: "Food",
            },
        ]);
        expect(screen.getByText("Lunch")).toBeInTheDocument();
    });

    test("shows expense amount", () => {
        renderHomePage([
            {
                id: "1",
                amount: 120,
                description: "Lunch",
                category: "Food",
            },
        ]);
        expect(screen.getByText("₹ 120")).toBeInTheDocument();
    });
});
