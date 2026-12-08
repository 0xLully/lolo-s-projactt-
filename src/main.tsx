import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { EdgeClientView } from './components/EdgeClientView.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

const isEdgeClientRoute =
  typeof window !== 'undefined' && window.location.pathname.startsWith('/edge-client');

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>{isEdgeClientRoute ? <EdgeClientView /> : <App />}</ErrorBoundary>
);
