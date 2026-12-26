import { useState, useRef, useEffect, useContext } from "react";
import AuthContext from "../store/AuthContext";
import classes from "./HomePage.module.css";

const FIREBASE_DB_URL = import.meta.env.VITE_FIREBASE_DB_URL;

const HomePage = () => {
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const amountInputRef = useRef();
  const descriptionInputRef = useRef();
  const categoryInputRef = useRef();

  const authCtx = useContext(AuthContext);

  const getUserKey = () => {
    return authCtx.token
      .split(".")[1]
      .replace(/[-_]/g, (c) => (c === "-" ? "+" : "/"));
  };

  const fetchExpenses = async () => {
    const userKey = getUserKey();
    const url = `${FIREBASE_DB_URL}/expenses/${userKey}.json`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (response.ok && data) {
        const loadedExpenses = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setExpenses(loadedExpenses.reverse());
      }
    } catch (error) {
      alert(error.message || "Failed to fetch expenses!");
    }
  };

  useEffect(() => {
    if (!authCtx.token) return;
    fetchExpenses();
  }, [authCtx.token]);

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

    const userKey = getUserKey();
    const url = `${FIREBASE_DB_URL}/expenses/${userKey}.json`;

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

      setExpenses((prevExpenses) => [
        { id: data.name, ...newExpense },
        ...prevExpenses,
      ]);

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
    const userKey = getUserKey();
    const url = `${FIREBASE_DB_URL}/expenses/${userKey}/${id}.json`;

    try {
      const response = await fetch(url, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete expense!");
      }

      setExpenses((prevExpenses) =>
        prevExpenses.filter((expense) => expense.id !== id)
      );
      console.log("Expense successfuly deleted");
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
      amount: Number(enteredAmount),
      description: enteredDescription,
      category: enteredCategory,
    };

    const userKey = getUserKey();
    const url = `${FIREBASE_DB_URL}/expenses/${userKey}/${editingId}.json`;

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

      setExpenses((prevExpenses) =>
        prevExpenses.map((expense) =>
          expense.id === editingId ? { id: editingId, ...updatedExpense } : expense
        )
      );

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

  return (
    <div className={classes.homePage}>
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
          <h2>Your Expenses</h2>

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