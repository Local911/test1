import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { StrategyProvider } from './contexts/StrategyContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <StrategyProvider>
        <App />
      </StrategyProvider>
    </BrowserRouter>
  </StrictMode>
);
