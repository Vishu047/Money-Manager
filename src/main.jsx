import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { FinanceProvider } from './contexts/FinanceContext.jsx';
import { GroupProvider } from './contexts/GroupContext.jsx';
import { ThemeProvider } from './contexts/ThemeContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <FinanceProvider>
          <GroupProvider>
            <App />
          </GroupProvider>
        </FinanceProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>
);
