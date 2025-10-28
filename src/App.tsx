import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import BriefInput from './pages/BriefInput';
import StrategyDashboard from './pages/StrategyDashboard';
import Presentation from './pages/Presentation';
import { useStrategy } from './contexts/StrategyContext';

function StrategyGuard({ children }: { children: React.ReactNode }) {
  const { strategy } = useStrategy();

  if (!strategy) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<BriefInput />} />
      <Route
        path="/strategy"
        element={
          <StrategyGuard>
            <StrategyDashboard />
          </StrategyGuard>
        }
      />
      <Route
        path="/presentation"
        element={
          <StrategyGuard>
            <Presentation />
          </StrategyGuard>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
