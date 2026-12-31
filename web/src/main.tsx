import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { reloadWhenUpdated } from './reloadWhenUpdated';
import './styles.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Missing #root element');

reloadWhenUpdated();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
