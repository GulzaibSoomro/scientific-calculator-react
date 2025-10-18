// src/App.jsx

import React from 'react';
import Calculator from './components/Calculator';
import './App.css'; // Styling import karna

function App() {
  return (
    <div className="app">
      <h1>Scientific Calculator</h1>
      <Calculator />
      <footer>
        <p>Built with React + Vite</p>
      </footer>
    </div>
  );
}

export default App;