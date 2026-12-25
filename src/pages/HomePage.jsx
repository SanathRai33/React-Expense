import { useState, useRef, useEffect, useContext } from "react";
import AuthContext from "../store/AuthContext";
import classes from "./HomePage.module.css";

const FIREBASE_DB_URL = import.meta.env.VITE_FIREBASE_DB_URL;

const HomePage = () => {
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const amountInputRef = useRef();
  const descriptionInputRef = useRef();
  const categoryInputRef = useRef();

  const authCtx = useContext(AuthContext);

  const fetchExpenses = async () => {
    const userKey = authCtx.token.split(".")[1].replace(/[-_]/g, (c) => (c === "-" ? "+" : "/"));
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

    const userKey = authCtx.token.split(".")[1].replace(/[-_]/g, (c) => (c === "-" ? "+" : "/"));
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

  return (
    <div className={classes.homePage}>
      <div className={classes.mainContainer}>
        <div className={classes.expenseCard}>
          <h2>Add Expense</h2>

          <form onSubmit={addExpenseHandler} className={classes.expenseForm}>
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
                Add Expense
              </button>
            )}
            {isLoading && <p className={classes.loadingText}>Saving...</p>}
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
                  <span className={classes.expenseAmount}>
                    ₹ {expense.amount}
                  </span>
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