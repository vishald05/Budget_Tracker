import { createContext, useContext } from 'react';

export const DemoModeContext = createContext(null);

export const useDemoMode = () => {
    const context = useContext(DemoModeContext);
    if (!context) throw new Error('useDemoMode must be used within DemoModeProvider');
    return context;
};
