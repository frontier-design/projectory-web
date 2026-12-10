import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import '@/styles/global.css'; // Import global styles
import { initBotId } from 'botid/client/core';
import { initVisitorContext } from '@/lib/visitorContext';

// Vercel BotID: marks the lead-form requests so api/lead-form.cjs can tell a real browser from
// an automated one. Must list every route the server checks with checkBotId().
initBotId({ protect: [{ path: '/api/lead-form', method: 'POST' }] });

// Before the first render: captures UTMs / referrer / landing page for lead tracking.
initVisitorContext();

createRoot(document.getElementById('root')!).render(<App />);
