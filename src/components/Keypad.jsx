// src/components/Keypad.jsx

import React from 'react';

// Buttons ko 5x7 clean grid mein tarteeb diya gaya hai
const keys = [
  // Row 1: Constants & Control
  'π', 'e', '(', ')', 'C',
  // Row 2: Memory & Mode
  'M+', 'M-', 'MR', 'MC', 'DEG/RAD',
  // Row 3: Trigonometry
  'sin', 'cos', 'tan', 'asin', 'acos',
  // Row 4: Logarithms & Power
  'atan', 'log', 'ln', 'x^2', 'AC',
  // Row 5: Numbers & Advanced Power
  '7', '8', '9', '/', '10^x',
  // Row 6: Numbers & Advanced Root
  '4', '5', '6', '*', '³√x',
  // Row 7: Numbers & Functions
  '1', '2', '3', '-', '1/x',
  // Row 8: Final Row
  '.', '0', '!', '+', '=' 
];

const Keypad = ({ handleButtonClick }) => {
  return (
    <div className="keypad">
      {keys.map((key) => (
        <button
          key={key}
          onClick={() => handleButtonClick(key)}
          // Button ki class uske type ke hisab se set karna
          className={`
            key
            ${['AC', 'C', '=', '+', '-', '*', '/', '^', '!', '√', 'x^2'].includes(key) ? 'operator' : ''}
            ${['AC', 'C'].includes(key) ? 'control' : ''}
            ${['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'π', 'e', '(', ')', '10^x', '1/x', '³√x'].includes(key) ? 'function' : ''}
            ${['M+', 'M-', 'MR', 'MC', 'DEG/RAD'].includes(key) ? 'memory' : ''}
            ${key === '=' ? 'equals' : ''}
          `}
        >
          {key}
        </button>
      ))}
    </div>
  );
};

export default Keypad;
