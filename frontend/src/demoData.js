export const DEMO_SESSION_KEY = 'budget-tracker.demo-session.v1';

const daysAgo = (days) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    date.setHours(12, 0, 0, 0);
    return date;
};

export const createDemoTransactions = () => {
    const entries = [
        ['Salary', 'income', 58400, 2],
        ['Groceries', 'expense', 2180, 3],
        ['Rent', 'expense', 18500, 5],
        ['Freelance', 'income', 8200, 8],
        ['Transport', 'expense', 940, 10],
        ['Dining', 'expense', 1560, 12],
        ['Utilities', 'expense', 2340, 15],
        ['Healthcare', 'expense', 780, 19],
        ['Salary', 'income', 58400, 32],
        ['Groceries', 'expense', 1940, 35],
        ['Rent', 'expense', 18500, 36],
        ['Shopping', 'expense', 3280, 43],
        ['Freelance', 'income', 6400, 49],
        ['Utilities', 'expense', 2190, 58],
        ['Dining', 'expense', 1280, 67],
        ['Salary', 'income', 58400, 63],
        ['Travel', 'expense', 4600, 76],
        ['Groceries', 'expense', 2050, 82],
        ['Investments', 'income', 3500, 88],
    ];

    return entries.map(([category, type, amount, age], index) => {
        const timestamp = daysAgo(age).getTime();
        return {
            id: `demo-${index + 1}`,
            category,
            type,
            amount,
            timestamp,
            date: new Date(timestamp).toLocaleDateString(),
        };
    }).sort((a, b) => b.timestamp - a.timestamp);
};

export const isValidDemoSession = (session) => (
    session
    && Array.isArray(session.transactions)
    && session.transactions.every((transaction) => (
        transaction
        && typeof transaction.id === 'string'
        && typeof transaction.category === 'string'
        && (transaction.type === 'income' || transaction.type === 'expense')
        && Number.isFinite(Number(transaction.amount))
        && Number.isFinite(Number(transaction.timestamp))
        && typeof transaction.date === 'string'
    ))
);
