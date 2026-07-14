import { useState, useEffect } from "react";
import Link from "next/link";
import "../app/globals.css";

export default function Savings() {
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [savingsHistory, setSavingsHistory] = useState([]);
  const [newSavingsAmount, setNewSavingsAmount] = useState("");
  const [newSavingsNote, setNewSavingsNote] = useState("");
  const [theme, setTheme] = useState("light");
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    const savedExpenses = JSON.parse(localStorage.getItem("expenses")) || [];
    setExpenses(savedExpenses);

    const savedGoal = JSON.parse(localStorage.getItem("goal"));
    if (savedGoal) {
      setGoalName(savedGoal.goalName || "");
      setTargetAmount(savedGoal.targetAmount || "");
      setDeadline(savedGoal.deadline || "");
    }

    const savedSavingsHistory =
      JSON.parse(localStorage.getItem("savingsHistory")) || [];
    setSavingsHistory(savedSavingsHistory);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "goal",
      JSON.stringify({ goalName, targetAmount, deadline })
    );
  }, [goalName, targetAmount, deadline]);

  useEffect(() => {
    localStorage.setItem("savingsHistory", JSON.stringify(savingsHistory));
  }, [savingsHistory]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const currentSavings = savingsHistory.reduce(
    (sum, entry) => sum + entry.amount,
    0
  );

  const numericTarget = Number(targetAmount) || 0;
  const remaining = numericTarget - currentSavings;
  const percentage =
    numericTarget > 0 ? (currentSavings / numericTarget) * 100 : 0;

  const goalCompleted = numericTarget > 0 && percentage >= 100;

  // Trigger celebration once when goal is newly completed
  useEffect(() => {
    if (goalCompleted) {
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [goalCompleted]);

  const handleAddSavings = (e) => {
    e.preventDefault();
    const amount = Number(newSavingsAmount);
    if (!amount || amount <= 0) return;

    const entry = {
      id: Date.now(),
      amount,
      note: newSavingsNote.trim(),
      date: new Date().toISOString(),
    };

    setSavingsHistory([entry, ...savingsHistory]);
    setNewSavingsAmount("");
    setNewSavingsNote("");
  };

  const handleDeleteSavings = (id) => {
    setSavingsHistory(savingsHistory.filter((entry) => entry.id !== id));
  };

  const daysRemaining = (() => {
    if (!deadline) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(deadline);
    deadlineDate.setHours(0, 0, 0, 0);
    const diffMs = deadlineDate - today;
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  })();

  return (
    <div className="page-container">
      <div className="page-header">
        <Link href="/">
          <button className="home-btn">🏠 Home</button>
        </Link>
        <button onClick={toggleTheme}>
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </div>

      <h1>🎯 Savings Goal Tracker</h1>

      {showCelebration && (
        <div className="celebration-banner">
          🎉 Congratulations! You reached your goal: <strong>{goalName}</strong>! 🎉
        </div>
      )}

      <div className="form-row">
        <input
          type="text"
          placeholder="Goal Name"
          value={goalName}
          onChange={(e) => setGoalName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Target Amount"
          value={targetAmount}
          onChange={(e) => setTargetAmount(e.target.value)}
        />

        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
      </div>

      <hr />

      <h2>Goal: {goalName || "No Goal Set"}</h2>

      {deadline && numericTarget > 0 && (
        <p className="deadline-text">
          {daysRemaining > 0
            ? `⏳ ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} left until ${new Date(
                deadline
              ).toLocaleDateString()}`
            : daysRemaining === 0
            ? "⏳ Deadline is today!"
            : `⚠️ Deadline passed ${Math.abs(daysRemaining)} day${
                Math.abs(daysRemaining) === 1 ? "" : "s"
              } ago`}
        </p>
      )}

      {numericTarget > 0 ? (
        <div className="dashboard">
          <div className="card">
            <h3>🎯 Target</h3>
            <p>{numericTarget.toLocaleString()} DKK</p>
          </div>
          <div className="card">
            <h3>💰 Current Savings</h3>
            <p>{currentSavings.toLocaleString()} DKK</p>
          </div>
          <div className="card">
            <h3>📉 Remaining</h3>
            <p style={{ color: remaining < 0 ? "var(--accent)" : "var(--danger)" }}>
              {Math.max(remaining, 0).toLocaleString()} DKK
            </p>
          </div>
          <div className="card">
            <h3>💸 Expenses</h3>
            <p>{totalExpenses.toLocaleString()} DKK</p>
          </div>
        </div>
      ) : (
        <p className="empty-state">
          Set a target amount above to start tracking your goal.
        </p>
      )}

      <div className="budget-card">
        <h3>Progress</h3>

        <div className="progress-bar">
          <div
            className={`progress-fill ${
              percentage >= 100
                ? "red"
                : percentage >= 80
                ? "orange"
                : "green"
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>

        <p className="progress-text">{percentage.toFixed(1)}% complete</p>
      </div>

      {numericTarget > 0 && (
        goalCompleted ? (
          <p className="status-text success">🏆 Goal Reached — Well Done!</p>
        ) : (
          <p className="status-text success">✅ Keep Going!</p>
        )
      )}

      <hr />

      <div className="budget-card">
        <h3>➕ Add Savings</h3>
        <form onSubmit={handleAddSavings} className="form-row">
          <input
            type="number"
            placeholder="Amount saved (DKK)"
            value={newSavingsAmount}
            onChange={(e) => setNewSavingsAmount(e.target.value)}
          />
          <input
            type="text"
            placeholder="Note (optional)"
            value={newSavingsNote}
            onChange={(e) => setNewSavingsNote(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>
      </div>

      <h3>📜 Savings History</h3>
      {savingsHistory.length === 0 ? (
        <p className="empty-state">No savings logged yet.</p>
      ) : (
        <ul className="savings-history-list">
          {savingsHistory.map((entry) => (
            <li key={entry.id} className="savings-history-item">
              <span>
                <strong>{entry.amount.toLocaleString()} DKK</strong>
                {entry.note && ` — ${entry.note}`}
              </span>
              <span className="savings-history-date">
                {new Date(entry.date).toLocaleDateString()}
              </span>
              <button
                className="delete-btn"
                onClick={() => handleDeleteSavings(entry.id)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <style jsx>{`
        .celebration-banner {
          background: linear-gradient(90deg, #ffd700, #ffb347);
          color: #222;
          padding: 1rem;
          border-radius: 8px;
          text-align: center;
          font-weight: bold;
          margin-bottom: 1rem;
          animation: pop 0.4s ease;
        }
        @keyframes pop {
          0% {
            transform: scale(0.9);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .deadline-text {
          font-weight: 500;
          margin-bottom: 1rem;
        }
        .savings-history-list {
          list-style: none;
          padding: 0;
          margin: 0.5rem 0 1.5rem;
        }
        .savings-history-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0.75rem;
          border-bottom: 1px solid var(--border, #444);
          gap: 0.5rem;
        }
        .savings-history-date {
          opacity: 0.7;
          font-size: 0.85rem;
        }
        .delete-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--danger, #e33);
        }
      `}</style>
    </div>
  );
}