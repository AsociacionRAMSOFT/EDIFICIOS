// src/index.js  <-- ¡ESTE ES EL ARCHIVO CORRECTO!
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.js'; // Asegúrate que la ruta apunte a App.js
import './index.css';
import { AuthProvider } from './utils/auth.js';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);