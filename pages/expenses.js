import { useState, useEffect } from "react";
import ("../app/globals.css");
import Link from "next/link";
import ExpenseCard from "../components/expenseCard";
import{
  Barchart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
} from "recharts";

export default function Expenses() {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState("");

  const [category, setCategory] =
    useState("Food");

  const [selectedCategory, setSelectedCategory] =
    useState("All");
  const [ searchTerm, setSearchTerm ] = useState("");

  const [editingIndex, setEditingIndex] =
    useState(null);

  useEffect(() => {
    const savedExpenses =
      localStorage.getItem("expenses");

    if (savedExpenses) {
      setExpenses(
        JSON.parse(savedExpenses)
      );
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "expenses",
      JSON.stringify(expenses)
    );
  }, [expenses]);

  const addExpense = () => {
    if (!title || !amount || !date)
      return;

    const newExpense = {
      title,
      amount: Number(amount),
      category,
      date,
    };

    setExpenses([
      ...expenses,
      newExpense,
    ]);

    setTitle("");
    setAmount("");
    setDate("");
    setCategory("Food");
  };

  const saveExpense = () => {
    const updatedExpenses = [
      ...expenses,
    ];

    updatedExpenses[editingIndex] = {
      title,
      amount: Number(amount),
      category,
      date,
    };

    setExpenses(updatedExpenses);

    setEditingIndex(null);

    setTitle("");
    setAmount("");
    setDate("");
    setCategory("Food");
  };

  const editExpense = (index) => {
    setEditingIndex(index);

    setTitle(expenses[index].title);
    setAmount(expenses[index].amount);
    setDate(expenses[index].date);
    setCategory(
      expenses[index].category
    );
  };

  const deleteExpense = (
    indexToDelete
  ) => {
    const updatedExpenses =
      expenses.filter(
        (_, index) =>
          index !== indexToDelete
      );

    setExpenses(updatedExpenses);
  };

  const totalExpenses =
    expenses.reduce(
      (sum, expense) =>
        sum + expense.amount,
      0
    );

  const remaining =
    Number(budget) - totalExpenses;

  const filteredExpenses = expenses.filter(
    (expense)=>{
      const matchesCategory =
        selectedCategory === "All" ||
        expense.category === selectedCategory;
      const matchesSearch=
        expense.title
         .toLowerCase()
         .includes(
           searchTerm.toLowerCase()
         );
      return(
        matchesCategory &&
        matchesSearch
      );
    }
  )
 
const categoryTotals = {};

 expenses.forEach((expense) => {
    if (!categoryTotals[expense.category]) {
      categoryTotals[expense.category] = 0;
    } 

   categoryTotals[expense.category] +=
      expense.amount;
});

  const chartData = Object.keys(
    categoryTotals
  ).map((category) => ({
    category,
    amount: categoryTotals[category],
  }));
  const categoryCounts = {};
  expenses.forEach((expense) => {
    if (!categoryCounts[expense.category]) {
      categoryCounts[expense.category] = 0;
    }
    categoryCounts[expense.category]++;
 });
 let mostUsedCategory ="None";
 let highestCount = 0;
 Object.keys(categoryTotals).forEach(
  (category) => {
    if (
      categoryTotals[category] >
      highestCount
    ) {
      highestCount=
        categoryTotals[category];
      mostUsedCategory = category;
    }
  }
 );
 const exportCSV = () => {
  const csvRows =[
    ["Title", "Amount", "Category", "Date"],
    ...expenses.map((expense) => [
      expense.title,
      expense.amount,
      expense.category,
      expense.date,
    ]),
  ];
  const csvContent = csvRows
    .map((row) => row.join(","))
    .join("\n");
  const blob= new Blob(
    [csvContent],
    {type: "text/csv"}
  );
  const url = window.URL.createObjectURL(blob);
  const a= document.createElement("a");
  a.href = url;
  a.download = "expenses.csv";
  a.click();
  window.URL.revokeObjectURL(url);
 }
 const percentageUsed=
   budget > 0
   ? (totalExpenses / budget) * 100
   : 0;



  return (
    <div>
      <Link href="/">
        <button>
           Go back Home
        </button>
      </Link>
      <h1>💰 Expense Tracker</h1>

      <h2>
        Total Expenses: {totalExpenses} DKK
      </h2>
      <h2>Expense Chart</h2>
      <BarChart
         width={600}
         height={300}
         data={chartData}
      >
          <CartesianGrid strokeDasharray="3 3"/>
          <XAxis dataKey="category"/>
          <YAxis  />
          <Tooltip />
          <Bar
            dataKey="amount"
            fill="#2563b"
          />
        </BarChart>

      <input
        type="text"
        placeholder="Expense Name"
        value={title}
        onChange={(e) =>
          setTitle(e.target.value)
        }
      />

      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) =>
          setAmount(e.target.value)
        }
      />

      <input
        type="number"
        placeholder="Enter Budget"
        value={budget}
        onChange={(e) =>
          setBudget(e.target.value)
        }
      />

      {budget && (
        <>
          {remaining >= 0 ? (
            <p>
              ✅ Remaining Budget:{" "}
              {remaining} DKK
            </p>
          ) : (
            <p
              style={{
                color: "red",
              }}
            >
              ⚠️ Budget Exceeded by{" "}
              {Math.abs(remaining)} DKK
            </p>
          )}
        </>
      )}
      { budget > 0 && (
        <>
          {percentageUsed >= 100 ? (
            <p style={{ color: "red"}}>
              🚨 Budget Exceeded!
            </p>
          ) : percentageUsed >= 80? (
            <p style={{color:"orange"}}> 
              ⚠️ You have used{""}
              {percentageUsed.toFixed(0)}% of your Budget.
            </p>
          ) : (
             <p style={{color:"green"}}>
               ✅ Budget is under Control.
             </p>
          )}
        </>
      )}

      <select
        value={category}
        onChange={(e) =>
          setCategory(e.target.value)
        }
      >
        <option value="Food">
          Food
        </option>

        <option value="Shopping">
          Shopping
        </option>

        <option value="Transport">
          Transport
        </option>

        <option value="Bills">
          Bills
        </option>

        <option value="Entertainment">
          Entertainment
        </option>
      </select>

      <input
        type="date"
        value={date}
        onChange={(e) =>
          setDate(e.target.value)
        }
      />
      <input
        type= "text"
        placeholder= "🔍 Search expenses"
        value= {searchTerm}
        onChange={(e) =>
          setSearchTerm(e.target.value)
        }
      />

      {editingIndex !== null ? (
        <button
          onClick={saveExpense}
        >
          Save Expense
        </button>
      ) : (
        <button onClick={addExpense}>
          Add Expense
        </button>
      )}

      <hr />

      <h3>Filter Expenses</h3>

      <button
        onClick={() =>
          setSelectedCategory("All")
        }
      >
        All
      </button>

      <button
        onClick={() =>
          setSelectedCategory("Food")
        }
      >
        Food
      </button>

      <button
        onClick={() =>
          setSelectedCategory(
            "Shopping"
          )
        }
      >
        Shopping
      </button>

      <button
        onClick={() =>
          setSelectedCategory(
            "Transport"
          )
        }
      >
        Transport
      </button>

      <button
        onClick={() =>
          setSelectedCategory("Bills")
        }
      >
        Bills
      </button>

      <button
        onClick={() =>
          setSelectedCategory(
            "Entertainment"
          )
        }
      >
        Entertainment
      </button>
      <button onClick={exportCSV}>📥 Export CSV</button>


      {filteredExpenses.length === 0 ? (
        <p>
          No expenses in this category.
        </p>
      ) : (
        <ul>
          {filteredExpenses.map(
             (expense, index) => (
              <ExpenseCard
                key={index}
                expense={expense}
                index={index}
                onEdit={editExpense}
                onDelete={deleteExpense}
              />
             )
          )}
        </ul>
    
      )}
    </div>
  );
}