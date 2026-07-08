import Link from "next/link";
import { useState, useEffect } from "react";
import("../app/globals.css");

export default function Home() {
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    const savedExpenses =
      JSON.parse(
        localStorage.getItem("expenses")
      ) || [];

    setExpenses(savedExpenses);
  }, []);

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  return (
  <div>
     <Link href="/expenses">
        <button>
            Manage Expenses
        </button>
     </Link>
     <h1>💰 Expense Tracker</h1>
     <meta
        name= "description"
        content= "Track expenses, manage budgets, filter categories, and monitor spending with this Expense Tracker application."
      />

     <h2>
       Total Expenses: {totalExpenses} DKK
     </h2>
     <meta 
       name="keywords"
       content="Expense Tracker, Budget manager, Finance App, Next js, React"
      />
     <h2>
        Transactions: {expenses.length}
     </h2>
     
   </div>
    
  );
}
