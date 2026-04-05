import React, { useState } from 'react';
import { evaluate } from 'mathjs';
import { Delete, Divide, Equal, Minus, Plus, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleNumber = (num: string) => {
    setDisplay(prev => (prev === '0' ? num : prev + num));
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const calculate = () => {
    try {
      const fullEquation = equation + display;
      const result = evaluate(fullEquation.replace('×', '*').replace('÷', '/'));
      setDisplay(String(result));
      setEquation('');
    } catch (error) {
      setDisplay('Error');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  const buttons = [
    { label: 'C', action: clear, className: 'bg-red-100 text-red-600 hover:bg-red-200' },
    { label: '(', action: () => handleNumber('('), className: 'bg-slate-100' },
    { label: ')', action: () => handleNumber(')'), className: 'bg-slate-100' },
    { label: '÷', action: () => handleOperator('÷'), className: 'bg-blue-100 text-blue-600' },
    { label: '7', action: () => handleNumber('7') },
    { label: '8', action: () => handleNumber('8') },
    { label: '9', action: () => handleNumber('9') },
    { label: '×', action: () => handleOperator('×'), className: 'bg-blue-100 text-blue-600' },
    { label: '4', action: () => handleNumber('4') },
    { label: '5', action: () => handleNumber('5') },
    { label: '6', action: () => handleNumber('6') },
    { label: '-', action: () => handleOperator('-'), className: 'bg-blue-100 text-blue-600' },
    { label: '1', action: () => handleNumber('1') },
    { label: '2', action: () => handleNumber('2') },
    { label: '3', action: () => handleNumber('3') },
    { label: '+', action: () => handleOperator('+'), className: 'bg-blue-100 text-blue-600' },
    { label: '0', action: () => handleNumber('0'), className: 'col-span-2' },
    { label: '.', action: () => handleNumber('.') },
    { label: '=', action: calculate, className: 'bg-blue-600 text-white hover:bg-blue-700' },
  ];

  return (
    <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-200 w-full max-w-xs mx-auto">
      <div className="mb-4 text-right">
        <div className="text-slate-400 text-sm h-6 overflow-hidden">{equation}</div>
        <div className="text-3xl font-bold text-slate-800 truncate">{display}</div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {buttons.map((btn, i) => (
          <button
            key={i}
            onClick={btn.action}
            className={cn(
              "h-12 rounded-xl font-semibold transition-all active:scale-95",
              btn.className || "bg-slate-50 text-slate-700 hover:bg-slate-100",
              btn.label === '0' && "col-span-2"
            )}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
