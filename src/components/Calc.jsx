import { useState } from 'react';

const MAX_INPUT_LENGTH = 16;
const DIVISION_PRECISION = 12;

function parseDecimal(value) {
  const text = String(value);
  if (!/^-?\d+(\.\d*)?$/.test(text)) {
    throw new Error('Invalid number');
  }

  const negative = text.startsWith('-');
  const unsigned = negative ? text.slice(1) : text;
  const [whole, fraction = ''] = unsigned.split('.');
  const digits = `${whole || '0'}${fraction}`;

  return {
    integer: BigInt(digits || '0') * (negative ? -1n : 1n),
    decimals: fraction.length,
  };
}

function formatDecimal(value, decimals) {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const scale = 10n ** BigInt(decimals);
  const whole = absolute / scale;
  const fraction = decimals
    ? String(absolute % scale).padStart(decimals, '0').replace(/0+$/, '')
    : '';

  return `${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`;
}

function calculate(leftValue, rightValue, operator) {
  const left = parseDecimal(leftValue);
  const right = parseDecimal(rightValue);

  if (operator === '/') {
    if (right.integer === 0n) throw new Error('Cannot divide by zero');
    const numerator = left.integer * 10n ** BigInt(right.decimals + DIVISION_PRECISION);
    const denominator = right.integer * 10n ** BigInt(left.decimals);
    return formatDecimal(numerator / denominator, DIVISION_PRECISION);
  }

  const decimals = Math.max(left.decimals, right.decimals);
  const scaleLeft = left.integer * 10n ** BigInt(decimals - left.decimals);
  const scaleRight = right.integer * 10n ** BigInt(decimals - right.decimals);

  switch (operator) {
    case '+':
      return formatDecimal(scaleLeft + scaleRight, decimals);
    case '-':
      return formatDecimal(scaleLeft - scaleRight, decimals);
    case '*':
      return formatDecimal(left.integer * right.integer, left.decimals + right.decimals);
    case '%':
      if (scaleRight === 0n) throw new Error('Cannot use modulo with zero');
      return formatDecimal(scaleLeft % scaleRight, decimals);
    default:
      return rightValue;
  }
}

function CalculatorButton({ children, onClick, variant = 'default', className = '', label }) {
  const variants = {
    default: 'bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 text-white hover:from-slate-600 hover:to-slate-800',
    operation: 'bg-gradient-to-br from-cyan-500 via-cyan-600 to-cyan-700 text-white hover:from-cyan-400 hover:to-cyan-600',
    equals: 'bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white hover:from-emerald-400 hover:to-emerald-600',
    clear: 'bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white hover:from-red-400 hover:to-red-600',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`w-full rounded-3xl py-3 text-base font-semibold shadow-lg transition duration-200 active:scale-[0.98] sm:py-4 sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export default function Calc() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState(null);
  const [operation, setOperation] = useState(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);
  const [error, setError] = useState('');

  const handleNumber = (number) => {
    setError('');
    if (display === 'Error' || waitingForNewValue) {
      setDisplay(String(number));
      setWaitingForNewValue(false);
      return;
    }
    if (display.replace('-', '').replace('.', '').length >= MAX_INPUT_LENGTH) return;
    setDisplay(display === '0' ? String(number) : display + number);
  };

  const handleDecimal = () => {
    setError('');
    if (display === 'Error' || waitingForNewValue) {
      setDisplay('0.');
      setWaitingForNewValue(false);
    } else if (!display.includes('.')) {
      setDisplay(`${display}.`);
    }
  };

  const handleOperation = (nextOperation) => {
    if (display === 'Error') return;
    setError('');
    try {
      if (operation && !waitingForNewValue) {
        const result = calculate(previousValue, display, operation);
        setDisplay(result);
        setPreviousValue(result);
      } else if (previousValue === null) {
        setPreviousValue(display);
      }
      setOperation(nextOperation);
      setWaitingForNewValue(true);
    } catch (err) {
      setDisplay('Error');
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
      setError(err.message);
    }
  };

  const handleEquals = () => {
    if (!operation || previousValue === null || display === 'Error') return;
    try {
      setDisplay(calculate(previousValue, display, operation));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
      setError('');
    } catch (err) {
      setDisplay('Error');
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
      setError(err.message);
    }
  };

  const clear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForNewValue(false);
    setError('');
  };

  const backspace = () => {
    if (display === 'Error' || waitingForNewValue || display.length <= 1 || (display.length === 2 && display.startsWith('-'))) {
      setDisplay('0');
      setWaitingForNewValue(false);
      setError('');
      return;
    }
    setDisplay(display.slice(0, -1));
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-4">
      <section className="w-full max-w-sm rounded-[32px] border border-white/10 bg-slate-900/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-3xl sm:max-w-md sm:p-8" aria-label="Calculator">
        <div className="mb-6 rounded-[26px] border border-white/10 bg-slate-950/85 p-4 shadow-inner sm:p-6">
          <output aria-live="polite" className="block min-h-12 w-full overflow-x-auto text-right text-4xl font-bold text-white sm:text-5xl">
            {display}
          </output>
          {error && <p role="alert" className="mt-2 text-right text-sm text-rose-300">{error}</p>}
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <CalculatorButton onClick={clear} variant="clear">AC</CalculatorButton>
          <CalculatorButton onClick={backspace} variant="clear" label="Backspace">⌫</CalculatorButton>
          <CalculatorButton onClick={() => handleOperation('%')} variant="operation">%</CalculatorButton>
          <CalculatorButton onClick={() => handleOperation('/')} variant="operation">÷</CalculatorButton>
          {[7, 8, 9].map((number) => <CalculatorButton key={number} onClick={() => handleNumber(number)}>{number}</CalculatorButton>)}
          <CalculatorButton onClick={() => handleOperation('*')} variant="operation">×</CalculatorButton>
          {[4, 5, 6].map((number) => <CalculatorButton key={number} onClick={() => handleNumber(number)}>{number}</CalculatorButton>)}
          <CalculatorButton onClick={() => handleOperation('-')} variant="operation">−</CalculatorButton>
          {[1, 2, 3].map((number) => <CalculatorButton key={number} onClick={() => handleNumber(number)}>{number}</CalculatorButton>)}
          <CalculatorButton onClick={() => handleOperation('+')} variant="operation">+</CalculatorButton>
          <CalculatorButton onClick={() => handleNumber(0)} className="col-span-2">0</CalculatorButton>
          <CalculatorButton onClick={handleDecimal}>.</CalculatorButton>
          <CalculatorButton onClick={handleEquals} variant="equals">=</CalculatorButton>
        </div>
      </section>
    </main>
  );
}
