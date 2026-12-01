import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Sun, Moon } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useLedger } from '../hooks/useLedger';

const Navbar = ({ user, isDemo, onExitDemo }) => {
    const navigate = useNavigate();
    const { transactions } = useLedger(user);
    const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
    const summary = transactions.reduce((totals, transaction) => {
        if (transaction.type === 'income') totals.income += Number(transaction.amount);
        else if (transaction.type === 'expense') totals.expense += Number(transaction.amount);
        return totals;
    }, { income: 0, expense: 0 });
    summary.balance = summary.income - summary.expense;

    const toggleTheme = () => {
        if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            setIsDark(false);
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            setIsDark(true);
        }
    };

    const handleLogout = async () => {
        if (isDemo) {
            onExitDemo();
            navigate('/login');
            return;
        }

        try {
            await signOut(auth);
            navigate('/');
        } catch (error) {
            console.error("Logout error", error);
        }
    };

    const displayName = isDemo ? 'Guest demo' : (user?.displayName || user?.email?.split('@')[0] || 'User');

    return (
        <nav className="site-header">
            <div className="site-header-inner">
                    <div className="brand" onClick={() => navigate('/')}><span className="brand-mark">₹</span><span className="brand-name">BudgetTracker</span></div>
                    <div className="summary-strip">
                        <div className="summary-item teal"><span className="summary-label">Income</span><strong>₹{summary.income.toFixed(2)}</strong></div>
                        <div className="summary-item"><span className="summary-label">Spent</span><strong>₹{summary.expense.toFixed(2)}</strong></div>
                        <div className="summary-item"><span className="summary-label">Balance</span><strong className={summary.balance < 0 ? 'amount expense' : ''}>₹{summary.balance.toFixed(2)}</strong></div>
                    </div>
                    <div className="header-actions">
                        <span className="user-chip">{displayName}</span>
                        <button onClick={toggleTheme} className="icon-button" title="Toggle dark mode" aria-label="Toggle dark mode">
                            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>
                        <button onClick={handleLogout} className="icon-button" title={isDemo ? 'Exit demo' : 'Log out'} aria-label={isDemo ? 'Exit demo' : 'Log out'}>
                            <LogOut size={18} />
                        </button>
                    </div>
            </div>
        </nav>
    );
};

export default Navbar;
