import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { DisplayPreferencesProvider } from './context/DisplayPreferencesContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DisplayPreferencesProvider>
      <App />
    </DisplayPreferencesProvider>
  </StrictMode>
);
