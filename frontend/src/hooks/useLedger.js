import { useCallback, useEffect, useState } from 'react';
import { onValue, push, ref, remove, update } from 'firebase/database';
import { db } from '../firebase';
import { useDemoMode } from '../contexts/DemoModeContext';

const sortTransactions = (transactions) => (
    [...transactions].sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
);

export const useLedger = (user) => {
    const { isDemo, transactions: demoTransactions, updateDemoTransactions } = useDemoMode();
    const [accountLedger, setAccountLedger] = useState({ uid: null, transactions: [] });

    useEffect(() => {
        if (isDemo || !user) return undefined;

        const transactionsRef = ref(db, `transactions/${user.uid}`);
        return onValue(transactionsRef, (snapshot) => {
            const data = snapshot.val();
            const transactions = data
                ? Object.entries(data).map(([id, value]) => ({ id, ...value }))
                : [];
            setAccountLedger({ uid: user.uid, transactions: sortTransactions(transactions) });
        }, (error) => {
            console.error('Could not load transactions:', error);
        });
    }, [isDemo, user]);

    const addTransaction = useCallback(async (transaction) => {
        if (isDemo) {
            const id = `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            updateDemoTransactions((current) => sortTransactions([
                ...current,
                { ...transaction, id },
            ]));
            return id;
        }

        if (!user) throw new Error('Sign in before adding a transaction.');
        const result = await push(ref(db, `transactions/${user.uid}`), transaction);
        return result.key;
    }, [isDemo, updateDemoTransactions, user]);

    const updateTransaction = useCallback(async (id, changes) => {
        if (isDemo) {
            updateDemoTransactions((current) => current.map((transaction) => (
                transaction.id === id ? { ...transaction, ...changes } : transaction
            )));
            return;
        }

        if (!user) throw new Error('Sign in before editing a transaction.');
        await update(ref(db, `transactions/${user.uid}/${id}`), changes);
    }, [isDemo, updateDemoTransactions, user]);

    const deleteTransaction = useCallback(async (id) => {
        if (isDemo) {
            updateDemoTransactions((current) => current.filter((transaction) => transaction.id !== id));
            return;
        }

        if (!user) throw new Error('Sign in before deleting a transaction.');
        await remove(ref(db, `transactions/${user.uid}/${id}`));
    }, [isDemo, updateDemoTransactions, user]);

    return {
        transactions: sortTransactions(isDemo
            ? demoTransactions
            : (user && accountLedger.uid === user.uid ? accountLedger.transactions : [])),
        addTransaction,
        updateTransaction,
        deleteTransaction,
    };
};
