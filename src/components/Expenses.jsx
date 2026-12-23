import { useState } from "react";
import { GoogleGenAI } from "@google/genai";
// import "./Expenses.css";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
  dangerouslyAllowBrowser: true,
});

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [aiInput, setAiInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const saveExpenses = (updatedExpenses) => {
    setExpenses(updatedExpenses);
  };

  const handleAddManual = (e) => {
    e.preventDefault();

    if (!title.trim() || !amount || !date) {
      alert("Please fill all required fields.");
      return;
    }

    if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      alert("Enter a valid amount.");
      return;
    }

    const newExpense = {
      id: 'ex'+crypto.randomUUID(),
      title,
      description,
      amount: Number(amount),
      category: "Other",
      date,
    };

    saveExpenses([newExpense, ...expenses]);

    setTitle("");
    setDescription("");
    setAmount("");
    setDate("");
  };

  const handleAddAI = async (inputText) => {
    const text = inputText || aiInput;

    if (!text.trim()) {
      alert("Please enter an expense.");
      return;
    }

    setLoading(true);

    try {
      const today = new Date().toISOString().split("T")[0];

      const prompt = `
        You are an expense extraction assistant.

        Extract expense details from this text:
        "${text}"

        Today's date is ${today}.

        Return ONLY valid JSON in this format:
        {
          "title": "Short expense title",
          "amount": 100,
          "category": "Food",
          "description": "Short description",
          "date": "${today}"
        }

        Rules:
        - Amount must be a number.
        - Category should be Food, Travel, Shopping, Bills, Entertainment, Health or Other.
        - Use today's date if no date is mentioned.
        - Do not invent missing amounts.
        - If the input is not a valid expense or the amount is missing, return:
          {"error":"Please provide a valide expense and amount."}
        `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const responseText = response.text.replace(/```json/g, "").replace(/```/g, "").trim();

      const result = JSON.parse(responseText);

      if (result.error || !result.title || !Number.isFinite(Number(result.amount)) || Number(result.amount) <= 0) {
        return (result.error || "Invalid expense details.");
      }

      const newExpense = {
        id: crypto.randomUUID(),
        title: result.title,
        amount: Number(result.amount),
        category: result.category || "Other",
        description: result.description || "",
        date: result.date || today,
      };

      saveExpenses([newExpense, ...expenses]);
      setAiInput("");

    } catch (error) {
      console.error("Gemini Error:", error);
      alert(error.message || "Failed to process expense. Try again.");
    } finally {
      setLoading(false);
    }
  };


  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;

      setAiInput(transcript);
      handleAddAI(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      alert("Voice recognition failed. Please try again.");
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  const handleDelete = (id) => {
    const updatedExpenses = expenses.filter(
      (expense) => expense.id !== id
    );

    saveExpenses(updatedExpenses);
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  return (
    <div className="container">
      <h1>AI Expense Tracker</h1>

      <div className="total-card">
        <p>Total Expenses</p>
        <h2>₹{totalExpenses.toLocaleString("en-IN")}</h2>
      </div>

      <div className="card">
        <h2>Add Expense Manually</h2>

        <form onSubmit={handleAddManual}>
          <input
            type="text"
            placeholder="Expense Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <input
            type="number"
            placeholder="Amount"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <button type="submit" className="manual-btn">
            Add Expense
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Add Expense with AI or Voice</h2>

        <input
          type="text"
          placeholder='e.g. "100 rupees biryani"'
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
        />

        <div className="button-group">
          <button
            onClick={() => handleAddAI()}
            disabled={loading}
            className="ai-btn"
          >
            {loading ? "Processing..." : "Add with AI"}
          </button>

          <button
            onClick={handleVoiceInput}
            disabled={listening || loading}
            className="voice-btn"
          >
            {listening ? "Listening..." : "🎤 Speak"}
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Expense List</h2>

        {expenses.length === 0 ? (
          <p className="empty">No expenses yet.</p>
        ) : (
          expenses.map((expense) => (
            <div className="expense-item" key={expense.id}>
              <div>
                <h3>{expense.title}</h3>
                <p>{expense.description}</p>
                <small>
                  {expense.category} | {expense.date}
                </small>
              </div>

              <div className="expense-right">
                <strong>
                  ₹{Number(expense.amount).toLocaleString("en-IN")}
                </strong>

                <button
                  className="delete-btn"
                  onClick={() => handleDelete(expense.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Expenses;
