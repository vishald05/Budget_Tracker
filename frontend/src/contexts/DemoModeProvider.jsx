import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { DemoModeContext } from './DemoModeContext.js';
import { createDemoTransactions, DEMO_SESSION_KEY, isValidDemoSession } from '../demoData';

const readDemoSession = () => {
    const storedSession = sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!storedSession) return null;

    try {
        const session = JSON.parse(storedSession);
        if (isValidDemoSession(session)) return session;
    } catch (error) {
        console.warn('Could not restore the demo session:', error);
    }

    sessionStorage.removeItem(DEMO_SESSION_KEY);
    return null;
};

export const DemoModeProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState(readDemoSession);
    const isDemo = !loading && !user && Boolean(session);

    useEffect(() => onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
            sessionStorage.removeItem(DEMO_SESSION_KEY);
            setSession(null);
        }
        setUser(currentUser);
        setLoading(false);
    }), []);

    useEffect(() => {
        if (!loading && !user && session) {
            sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
        }
    }, [loading, session, user]);

    const startDemo = useCallback(() => {
        const nextSession = { transactions: createDemoTransactions() };
        sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(nextSession));
        setSession(nextSession);
    }, []);

    const exitDemo = useCallback(() => {
        sessionStorage.removeItem(DEMO_SESSION_KEY);
        setSession(null);
    }, []);

    const updateDemoTransactions = useCallback((update) => {
        setSession((currentSession) => {
            if (!currentSession) return currentSession;
            const transactions = typeof update === 'function'
                ? update(currentSession.transactions)
                : update;
            return { ...currentSession, transactions };
        });
    }, []);

    const value = useMemo(() => ({
        user,
        loading,
        isDemo,
        transactions: isDemo ? session.transactions : [],
        startDemo,
        exitDemo,
        updateDemoTransactions,
    }), [exitDemo, isDemo, loading, session, startDemo, updateDemoTransactions, user]);

    return <DemoModeContext.Provider value={value}>{children}</DemoModeContext.Provider>;
};
