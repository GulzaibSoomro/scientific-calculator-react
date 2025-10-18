// src/components/Calculator.jsx

import React, { useState } from 'react';
import Keypad from './Keypad';

// Factorial function ke liye helper
const factorial = (n) => {
  if (n < 0) return NaN;
  if (n === 0) return 1;
  let result = 1;
  for (let i = 1; i <= n; i++) {
    result *= i;
  }
  return result;
};

const Calculator = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState([]);
  const [memory, setMemory] = useState(0);
  const [isDegrees, setIsDegrees] = useState(true); // DEG/RAD Toggle

  // Scientific functions aur expressions ko evaluate karna
  const evaluateScientific = (expression) => {
    // √(), ³√(), Factorial ki regex
    const factorialRegex = /(\d+)!/g;
    
    // Step 1: Factorial ko calculate karna (Pehle calculate karna zaroori hai)
    const expressionWithFactorial = expression.replace(factorialRegex, (match, num) => {
        const numVal = parseFloat(num);
        if (isNaN(numVal) || numVal < 0 || numVal !== Math.floor(numVal)) {
            throw new Error('Invalid factorial input');
        }
        return `(${factorial(numVal)})`; // Bracket mein wrap karna
    });

    // Step 2: Scientific constants aur functions ko JavaScript ke format mein convert karna
    let processedExpression = expressionWithFactorial
      .replace(/π/g, 'Math.PI')
      .replace(/e/g, 'Math.E')
      .replace(/log\(([^)]*)\)/g, 'Math.log10($1)')
      .replace(/ln\(([^)]*)\)/g, 'Math.log($1)')
      .replace(/x\^2/g, '**2')
      .replace(/10\^x\(([^)]*)\)/g, 'Math.pow(10, $1)') // 10^x
      .replace(/1\/x\(([^)]*)\)/g, '(1/($1))') // Reciprocal
      .replace(/\^/g, '**') // Power operator
      .replace(/³√x\(([^)]*)\)/g, 'Math.cbrt($1)'); // Cube Root

    // Step 3: Trigonometric functions ko handle karna (Normal and Inverse)
    const conversion = isDegrees ? ` / (Math.PI / 180)` : ``; // Inverse ke liye ulta conversion chahiye
    const radianConversion = isDegrees ? ` * (Math.PI / 180)` : ``; // Normal trig ke liye

    processedExpression = processedExpression
        // Normal Trig
        .replace(/sin\(([^)]*)\)/g, (match, content) => `Math.sin(${content}${radianConversion})`)
        .replace(/cos\(([^)]*)\)/g, (match, content) => `Math.cos(${content}${radianConversion})`)
        .replace(/tan\(([^)]*)\)/g, (match, content) => `Math.tan(${content}${radianConversion})`)
        // Inverse Trig (ACOS, ASIN, ATAN ka result hamesha RADIAN mein aata hai, isliye DEG mode mein use DEG mein convert karna padega)
        .replace(/asin\(([^)]*)\)/g, (match, content) => `(Math.asin(${content})${conversion})`)
        .replace(/acos\(([^)]*)\)/g, (match, content) => `(Math.acos(${content})${conversion})`)
        .replace(/atan\(([^)]*)\)/g, (match, content) => `(Math.atan(${content})${conversion})`)
        // Square Root
        .replace(/√\(([^)]*)\)/g, 'Math.sqrt($1)');


    try {
      const calculatedResult = new Function('return ' + processedExpression)();

      if (!isFinite(calculatedResult) || isNaN(calculatedResult)) {
        throw new Error('Invalid operation.');
      }
      
      const finalResult = calculatedResult.toFixed(10).replace(/\.?0+$/, '');
      
      setHistory(prev => [{ input: expression, result: finalResult, mode: isDegrees ? 'DEG' : 'RAD' }, ...prev].slice(0, 10));
      
      return finalResult;
    } catch (e) {
      console.error("Calculation Error:", e);
      return 'Error';
    }
  };

  // Button click ko handle karna
  const handleButtonClick = (value) => {
    // ... (AC, C, DEG/RAD, =, M+, M-, MR, MC ki logic same rahegi)
    if (value === 'AC') { setInput(''); setResult(''); return; }
    if (value === 'C') { setInput((prev) => prev.slice(0, -1)); return; }
    
    if (value === 'DEG/RAD') { setIsDegrees(prev => !prev); return; }

    if (value === '=') { 
      const finalResult = evaluateScientific(input);
      setResult(finalResult);
      setInput(finalResult === 'Error' ? '' : finalResult);
      return;
    }

    // --- Memory Commands ---
    const lastResult = parseFloat(result);

    if (value === 'M+') { setMemory(prev => prev + (isNaN(lastResult) ? 0 : lastResult)); setResult(`M+ Done (M=${(memory + (isNaN(lastResult) ? 0 : lastResult)).toFixed(2)})`); return; }
    if (value === 'M-') { setMemory(prev => prev - (isNaN(lastResult) ? 0 : lastResult)); setResult(`M- Done (M=${(memory - (isNaN(lastResult) ? 0 : lastResult)).toFixed(2)})`); return; }
    if (value === 'MR') { setInput(prev => prev + memory.toString()); return; }
    if (value === 'MC') { setMemory(0); setResult('Memory Cleared'); return; }

    // --- Function Inputs ---
    if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', '√', '³√x', '10^x', '1/x'].includes(value)) {
      // Input mein function aur opening bracket add karna
      setInput((prev) => prev + value + '(');
      return;
    }

    if (value === 'x^2') {
        setInput((prev) => prev + '**2'); // Directly add **2 as a power function
        return;
    }
    
    if (value === '!') {
        const lastChar = input.slice(-1);
        if (lastChar.match(/[0-9\)]/)) { // Check if previous character is a number or closing bracket
             setInput(prev => prev + '!');
        }
        return;
    }

    // --- Default Input ---
    setInput((prev) => prev + value);
  };

  return (
    <div className="calculator-container">
        <div className="calculator">
            <div className="mode-display">{isDegrees ? 'DEG' : 'RAD'} | M: {memory.toFixed(2)}</div>
            <div className="display">
                <div className="input">{input || '0'}</div>
                <div className="result">{result}</div>
            </div>
            <Keypad handleButtonClick={handleButtonClick} />
        </div>
        {/* --- History Display --- */}
        <div className="history">
            <h2>History</h2>
            <button onClick={() => setHistory([])}>Clear History</button>
            <ul>
                {history.map((item, index) => (
                    <li key={index} title={`Mode: ${item.mode}`}>
                        <span className="history-input">{item.input}</span>
                        <span className="history-result">= {item.result}</span>
                    </li>
                ))}
                {history.length === 0 && <p>No history yet.</p>}
            </ul>
        </div>
        {/* --- Name in Footer --- */}
         <div style={{ marginTop: '20px', color: '#555', fontSize: '0.9em', textAlign: 'center', width: '100%' }}>
            <p>Developed by: **Gulzaib**</p>
        </div>
    </div>
  );
};

export default Calculator;