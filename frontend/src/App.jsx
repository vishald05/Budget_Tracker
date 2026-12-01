import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { DemoModeProvider } from './contexts/DemoModeProvider';
import { useDemoMode } from './contexts/DemoModeContext.js';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';
import DemoBanner from './components/DemoBanner';
import ForgotPassword from './pages/ForgotPassword';
import History from './pages/History';
import Chatbot from './pages/Chatbot';
import Landing from './pages/Landing';

function AppContent() {
  const { user, isDemo, startDemo, exitDemo, loading } = useDemoMode();
  const navigate = useNavigate();
  const hasAccess = Boolean(user || isDemo);

  if (loading) return <div className="app-shell empty-state">Loading your ledger…</div>;

  return (
    <div className="app-shell">
      {isDemo && <DemoBanner onExit={() => {
        exitDemo();
        navigate('/login');
      }} />}
      {hasAccess && <Navbar user={user} isDemo={isDemo} onExitDemo={exitDemo} />}

      {hasAccess && (
          <div className="subnav">
            <div className="subnav-inner">
               <NavLink
                  to="/"
                  className={({ isActive }) => isActive ? 'active' : ''}
                  end
               >
                  Dashboard
               </NavLink>
               <NavLink
                  to="/history"
                  className={({ isActive }) => isActive ? 'active' : ''}
               >
                  History
               </NavLink>
               <NavLink
                  to="/chat"
                  className={({ isActive }) => isActive ? 'active' : ''}
               >
                  AI Advisor
               </NavLink>
            </div>
          </div>
      )}

      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login onTryDemo={startDemo} />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <Register onTryDemo={startDemo} />} />
        <Route path="/forgot-password" element={user ? <Navigate to="/" /> : <ForgotPassword />} />
        <Route path="/history" element={hasAccess ? <History user={user} /> : <Navigate to="/login" />} />
        <Route path="/chat" element={hasAccess ? <Chatbot user={user} /> : <Navigate to="/login" />} />
        <Route path="/" element={hasAccess ? <Dashboard user={user} /> : <Landing onTryDemo={startDemo} />} />
      </Routes>
    </div>
  );
}

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
  }, []);

  return (
    <Router>
      <DemoModeProvider>
        <AppContent />
      </DemoModeProvider>
    </Router>
  );
}

export default App;
