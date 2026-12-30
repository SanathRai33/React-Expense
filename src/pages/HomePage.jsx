import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { expenseActions } from "../store/expenses";
import { themeActions } from "../store/theme";
import classes from "./HomePage.module.css";
import { CSVLink } from 'react-csv'

const FIREBASE_DB_URL = import.meta.env.VITE_FIREBASE_DB_URL;

const HomePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const amountInputRef = useRef();
  const descriptionInputRef = useRef();
  const categoryInputRef = useRef();

  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const userId = useSelector((state) => state.auth.userId);
  const expenses = useSelector((state) => state.expenses.items);
  const totalAmount = useSelector((state) => state.expenses.totalAmount);
  const { isDark, isPremiumActivated } = useSelector((state) => state.theme);

  const fetchExpenses = async () => {
    const url = `${FIREBASE_DB_URL}/expenses/${userId}.json`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (response.ok && data) {
        const loadedExpenses = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        dispatch(expenseActions.setExpenses(loadedExpenses.reverse()));
      }
    } catch (error) {
      alert(error.message || "Failed to fetch expenses!");
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchExpenses();
  }, [token]);

  const addExpenseHandler = async (event) => {
    event.preventDefault();

    const enteredAmount = amountInputRef.current.value;
    const enteredDescription = descriptionInputRef.current.value;
    const enteredCategory = categoryInputRef.current.value;

    if (!enteredAmount || !enteredDescription || !enteredCategory) {
      alert("Please fill all fields!");
      return;
    }

    const newExpense = {
      amount: Number(enteredAmount),
      description: enteredDescription,
      category: enteredCategory,
    };

    const url = `${FIREBASE_DB_URL}/expenses/${userId}.json`;
    setIsLoading(true);

    try {
      const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify(newExpense),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to add expense!");
      }

      dispatch(expenseActions.addExpense({ id: data.name, ...newExpense }));

      amountInputRef.current.value = "";
      descriptionInputRef.current.value = "";
      categoryInputRef.current.value = "";
    } catch (error) {
      alert(error.message || "Failed to add expense!");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteExpenseHandler = async (id) => {
    const url = `${FIREBASE_DB_URL}/expenses/${userId}/${id}.json`;

    try {
      const response = await fetch(url, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete expense!");
      }

      dispatch(expenseActions.deleteExpense(id));
    } catch (error) {
      alert(error.message || "Failed to delete expense!");
    }
  };

  const startEditHandler = (expense) => {
    setEditingId(expense.id);
    amountInputRef.current.value = expense.amount;
    descriptionInputRef.current.value = expense.description;
    categoryInputRef.current.value = expense.category;
  };

  const cancelEditHandler = () => {
    setEditingId(null);
    amountInputRef.current.value = "";
    descriptionInputRef.current.value = "";
    categoryInputRef.current.value = "";
  };

  const updateExpenseHandler = async (event) => {
    event.preventDefault();

    const enteredAmount = amountInputRef.current.value;
    const enteredDescription = descriptionInputRef.current.value;
    const enteredCategory = categoryInputRef.current.value;

    if (!enteredAmount || !enteredDescription || !enteredCategory) {
      alert("Please fill all fields!");
      return;
    }

    const updatedExpense = {
      id: editingId,
      amount: Number(enteredAmount),
      description: enteredDescription,
      category: enteredCategory,
    };

    const url = `${FIREBASE_DB_URL}/expenses/${userId}/${editingId}.json`;
    setIsLoading(true);

    try {
      const response = await fetch(url, {
        method: "PUT",
        body: JSON.stringify(updatedExpense),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to update expense!");
      }

      dispatch(expenseActions.updateExpense(updatedExpense));

      setEditingId(null);
      amountInputRef.current.value = "";
      descriptionInputRef.current.value = "";
      categoryInputRef.current.value = "";
    } catch (error) {
      alert(error.message || "Failed to update expense!");
    } finally {
      setIsLoading(false);
    }
  };

  const activatePremiumHandler = () => {
    dispatch(themeActions.activatePremium());
  };

  const toggleThemeHandler = () => {
    dispatch(themeActions.toggleTheme());
  };

  const headers = [
    // { label: "ID", key: "id" },
    { label: "Category", key: "category" },
    { label: "Description", key: "description" },
    { label: "Amount", key: "amount" },
  ]

  return (
    <div className={`${classes.homePage} ${isDark ? classes.dark : ""}`}>
      <div className={classes.mainContainer}>
        <div className={classes.expenseCard}>
          <h2>{editingId ? "Edit Expense" : "Add Expense"}</h2>

          <form
            onSubmit={editingId ? updateExpenseHandler : addExpenseHandler}
            className={classes.expenseForm}
          >
            <div className={classes.field}>
              <label htmlFor="amount">Money Spent</label>
              <input
                type="number"
                id="amount"
                min="1"
                step="any"
                required
                ref={amountInputRef}
              />
            </div>

            <div className={classes.field}>
              <label htmlFor="description">Description</label>
              <input
                type="text"
                id="description"
                required
                ref={descriptionInputRef}
              />
            </div>

            <div className={classes.field}>
              <label htmlFor="category">Category</label>
              <select id="category" required ref={categoryInputRef} defaultValue="">
                <option value="" disabled>
                  Select category
                </option>
                <option value="Food">Food</option>
                <option value="Petrol">Petrol</option>
                <option value="Salary">Salary</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {!isLoading && (
              <button type="submit" className={classes.addBtn}>
                {editingId ? "Update Expense" : "Add Expense"}
              </button>
            )}
            {isLoading && <p className={classes.loadingText}>Saving...</p>}

            {editingId && !isLoading && (
              <button
                type="button"
                className={classes.cancelBtn}
                onClick={cancelEditHandler}
              >
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className={classes.expenseCard}>
          <div className={classes.expenseHeader}>
            <h2>Your Expenses</h2>
            {totalAmount > 10000 && !isPremiumActivated && (
              <button
                className={classes.premiumBtn}
                onClick={activatePremiumHandler}
              >
                Activate Premium
              </button>
            )}

            {isPremiumActivated && (
              <div className={classes.premiumControls}>
                <CSVLink data={expenses} headers={headers} filename="expenses.csv" className={classes.csvBtn}>Download by CSV</CSVLink>
                <button
                  className={classes.themeBtn}
                  onClick={toggleThemeHandler}
                >
                  {isDark ? "Light Theme" : "Dark Theme"}
                </button>
              </div>
            )}
          </div>

          {expenses.length === 0 ? (
            <p className={classes.emptyText}>No expenses added yet.</p>
          ) : (
            <ul className={classes.expenseList}>
              {expenses.map((expense) => (
                <li key={expense.id} className={classes.expenseItem}>
                  <div className={classes.expenseItemLeft}>
                    <span className={classes.expenseCategory}>
                      {expense.category}
                    </span>
                    <span className={classes.expenseDescription}>
                      {expense.description}
                    </span>
                  </div>
                  <div className={classes.expenseItemRight}>
                    <span className={classes.expenseAmount}>
                      ₹ {expense.amount}
                    </span>
                    <div className={classes.expenseActions}>
                      <button
                        className={classes.editBtn}
                        onClick={() => startEditHandler(expense)}
                      >
                        Edit
                      </button>
                      <button
                        className={classes.deleteBtn}
                        onClick={() => deleteExpenseHandler(expense.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;