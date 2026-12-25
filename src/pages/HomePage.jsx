import { useState, useRef } from "react";
import classes from "./HomePage.module.css";

const HomePage = () => {
  const [expenses, setExpenses] = useState([]);

  const amountInputRef = useRef();
  const descriptionInputRef = useRef();
  const categoryInputRef = useRef();

  const addExpenseHandler = (event) => {
    event.preventDefault();

    const enteredAmount = amountInputRef.current.value;
    const enteredDescription = descriptionInputRef.current.value;
    const enteredCategory = categoryInputRef.current.value;

    if (!enteredAmount || !enteredDescription || !enteredCategory) {
      alert("Please fill all fields!");
      return;
    }

    const newExpense = {
      id: Date.now().toString(),
      amount: Number(enteredAmount),
      description: enteredDescription,
      category: enteredCategory,
    };

    setExpenses((prevExpenses) => [newExpense, ...prevExpenses]);

    amountInputRef.current.value = "";
    descriptionInputRef.current.value = "";
    categoryInputRef.current.value = "";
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

            <button type="submit" className={classes.addBtn}>
              Add Expense
            </button>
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