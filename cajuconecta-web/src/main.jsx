import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/pages.css';
import { AuthProvider } from './lib/auth';
import { PrefsProvider } from './lib/prefs';
import { FeedbackProvider } from './components/Feedback';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PrefsProvider>
      <BrowserRouter>
        <AuthProvider>
          <FeedbackProvider>
            <App />
          </FeedbackProvider>
        </AuthProvider>
      </BrowserRouter>
    </PrefsProvider>
  </React.StrictMode>
);
