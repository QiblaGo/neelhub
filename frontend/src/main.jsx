import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { QuoteListProvider } from './lib/quoteList.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <QuoteListProvider>
        <App />
      </QuoteListProvider>
    </BrowserRouter>
  </React.StrictMode>
);
