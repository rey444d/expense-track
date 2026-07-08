export default function ExpenseCard({
    expense,
    onEdit,
    OnDelete,
    index,
}) {
    return(
        <li>
            <strong>
                {expense.title}
            </strong>
            <p>
                Amount: {expense.amount} DKK
            </p>
            <p>
                Category: {expense.category}
            </p>
            <p>
                Date: {expense.date}
            </p>
            <button onClick={() => onEdit(index)}>
                Edit
            </button>
            <button onClick={() => OnDelete(index)}
            >
                Delete
            </button>
        </li>
    );
}