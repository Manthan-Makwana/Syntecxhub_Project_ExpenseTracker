import { useCallback, useEffect, useRef, useState } from 'react';
import { Copy, Delete, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useFinance } from '../../hooks/useFinance';
import { evaluateInput } from '../../utils/expressionParser';

export function StandardScientificCalcPage({ initialMode = 'standard' }) {
  const { calcFavorites, toggleCalcFavorite, saveCalculation, showToast } = useFinance();

  const [mode, setMode] = useState(initialMode);
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('0');
  const [equationStatus, setEquationStatus] = useState(null);
  const [error, setError] = useState('');
  const [memory, setMemory] = useState(0);
  const [angleMode, setAngleMode] = useState('DEG');
  const [scientificNotation, setScientificNotation] = useState(false);
  const [localHistory, setLocalHistory] = useState([]);

  const exprInputRef = useRef(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    exprInputRef.current?.focus();
  }, [mode]);

  const calcId = mode === 'scientific' ? 'scientific' : 'basic';
  const isFav = calcFavorites.includes(calcId);

  const appendToken = useCallback((token) => {
    setError('');
    setExpression((prev) => prev + token);
  }, []);

  const formatNum = useCallback(
    (val) => (scientificNotation ? val.toExponential(6) : String(val)),
    [scientificNotation]
  );

  const handleEvaluate = useCallback(() => {
    if (!expression.trim()) return;
    try {
      const evaluated = evaluateInput(expression, { angleMode });
      const formatted = formatNum(evaluated.value);
      setResult(formatted);
      setError('');

      if (evaluated.kind === 'equation') {
        setEquationStatus({
          isEqual: evaluated.isEqual,
          left: formatNum(evaluated.left),
          right: formatNum(evaluated.right),
        });
      } else {
        setEquationStatus(null);
      }

      const historyVal =
        evaluated.kind === 'equation'
          ? `${evaluated.isEqual ? 'True' : 'False'} (${formatted})`
          : formatted;

      setLocalHistory((prev) => {
        if (prev[0]?.expr === expression && prev[0]?.value === historyVal) {
          return prev;
        }
        return [
          {
            expr: expression,
            value: historyVal,
            raw: evaluated.value,
            time: new Date().toLocaleTimeString(),
          },
          ...prev.slice(0, 14),
        ];
      });
    } catch (err) {
      setEquationStatus(null);
      setError(err instanceof Error ? err.message : 'Invalid mathematical expression.');
    }
  }, [expression, angleMode, formatNum]);

  const handleBackspace = useCallback(() => {
    setError('');
    setEquationStatus(null);
    setExpression((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setExpression('');
    setResult('0');
    setEquationStatus(null);
    setError('');
  }, []);

  const handleToggleSign = useCallback(() => {
    if (!expression) {
      setExpression('-');
      return;
    }
    setExpression((prev) => (prev.startsWith('-') ? prev.slice(1) : `-(${prev})`));
  }, [expression]);

  // Keyboard support (Enter evaluates; typing "=" allows equations like LHS = RHS)
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    },
    [handleEvaluate, handleClear]
  );

  const numericResult = Number(result) || 0;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(String(result));
      showToast('Result copied.');
    } catch {
      showToast('Copy unavailable.', 'warning');
    }
  }, [result, showToast]);

  const handleSaveToHistory = useCallback(async () => {
    if (!expression) return;
    await saveCalculation({
      calculatorId: calcId,
      calculatorName: mode === 'scientific' ? 'Scientific Calculator' : 'Standard Calculator',
      customName: expression,
      inputs: { expression, angleMode },
      results: { result },
    });
  }, [expression, calcId, mode, angleMode, result, saveCalculation]);

  const standardKeys = [
    ['(', ')', '%', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['+/-', '0', '.', '='],
  ];

  const scientificKeys = [
    ['sin(', 'cos(', 'tan(', 'sqrt('],
    ['asin(', 'acos(', 'atan(', '^'],
    ['log(', 'ln(', 'exp(', 'fact('],
    ['pi', 'e', 'abs(', '!'],
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white px-5 py-3.5 dark:border-[#233040] dark:bg-[#121A23]">
        <div className="flex items-center gap-2">
          <Link
            to="/calculators/basic"
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === 'standard'
                ? 'bg-[#0F766E] text-white'
                : 'text-[#667085] hover:bg-[#F2F4F7]'
            }`}
          >
            Standard Mode
          </Link>
          <Link
            to="/calculators/scientific"
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === 'scientific'
                ? 'bg-[#0F766E] text-white'
                : 'text-[#667085] hover:bg-[#F2F4F7]'
            }`}
          >
            Scientific Mode
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'scientific' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'))}
              >
                Angle: {angleMode}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setScientificNotation((s) => !s)}
              >
                {scientificNotation ? 'Sci Notation: ON' : 'Sci Notation: OFF'}
              </Button>
            </>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void toggleCalcFavorite(calcId)}
          >
            <Star size={14} className={isFav ? 'fill-[#D97706] text-[#D97706]' : ''} />
            {isFav ? 'Favorited' : 'Favorite'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7" title={mode === 'scientific' ? 'Scientific Keypad' : 'Standard Keypad'}>
          {/* Display */}
          <div className="rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-4 dark:border-[#233040] dark:bg-[#0B1117]">
            <div className="flex items-center justify-between text-[11px] text-[#667085]">
              <div className="flex items-center gap-3">
                <span>Memory: {memory}</span>
                {mode === 'scientific' && (
                  <button
                    type="button"
                    onClick={() => setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'))}
                    className="rounded border border-[#E4E7EC] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#0F766E] dark:border-[#233040] dark:bg-[#121A23] dark:text-[#5EEAD4]"
                  >
                    {angleMode}
                  </button>
                )}
              </div>
              <span>Safe Parser (Supports expressions &amp; LHS = RHS)</span>
            </div>
            <input
              ref={exprInputRef}
              type="text"
              value={expression}
              onChange={(e) => {
                setError('');
                setEquationStatus(null);
                setExpression(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                mode === 'scientific'
                  ? 'e.g. cos(45 + 30) = cos(45) cos(30) - sin(45) sin(30)'
                  : 'Enter expression e.g. (1250 * 1.18) + 250'
              }
              aria-label="Mathematical expression"
              className="mt-2 w-full bg-transparent text-right font-mono text-sm text-[#667085] focus:outline-none dark:text-[#94A3B8]"
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <Button variant="ghost" size="sm" onClick={() => void handleCopy()} aria-label="Copy result">
                <Copy size={14} /> Copy
              </Button>
              <p
                data-testid="calc-result"
                className="truncate text-right text-3xl font-semibold tabular-nums text-[#182230] dark:text-[#F1F5F9]"
              >
                {result}
              </p>
            </div>
            {equationStatus && (
              <p
                role="status"
                className={`mt-2 text-right text-xs font-medium tabular-nums ${
                  equationStatus.isEqual ? 'text-[#16A34A]' : 'text-[#D97706]'
                }`}
              >
                {equationStatus.isEqual
                  ? `Identity Verified: LHS (${equationStatus.left}) = RHS (${equationStatus.right})`
                  : `Not Equal: LHS (${equationStatus.left}) ≠ RHS (${equationStatus.right})`}
              </p>
            )}
            {error && (
              <p role="alert" className="mt-2 text-right text-xs font-medium text-[#DC2626]">
                {error}
              </p>
            )}
          </div>

          {/* Memory Row */}
          <div className="mt-4 grid grid-cols-6 gap-2">
            {[
              { label: 'MC', action: () => setMemory(0) },
              { label: 'MR', action: () => appendToken(String(memory)) },
              { label: 'M+', action: () => setMemory((m) => m + numericResult) },
              { label: 'M−', action: () => setMemory((m) => m - numericResult) },
              { label: 'AC', action: handleClear },
              { label: '⌫', action: handleBackspace, icon: Delete },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={btn.action}
                className="flex h-10 items-center justify-center rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] text-xs font-semibold text-[#344054] hover:bg-[#F2F4F7] dark:border-[#233040] dark:bg-[#17212C] dark:text-[#CBD5E1]"
              >
                {btn.icon ? <btn.icon size={15} /> : btn.label}
              </button>
            ))}
          </div>

          {/* Scientific Row */}
          {mode === 'scientific' && (
            <div className="mt-2 grid grid-cols-4 gap-2">
              {scientificKeys.flat().map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => appendToken(key)}
                  className="h-10 rounded-lg border border-[#CCFBF1] bg-[#F0FDFA] text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1] dark:border-[#0F766E]/40 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]"
                >
                  {key}
                </button>
              ))}
            </div>
          )}

          {/* Primary Keypad */}
          <div className="mt-2 grid grid-cols-4 gap-2">
            {standardKeys.flat().map((key) => {
              if (key === '=') {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={handleEvaluate}
                    className="h-11 rounded-lg bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D625B]"
                  >
                    =
                  </button>
                );
              }
              if (key === '+/-') {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={handleToggleSign}
                    className="h-11 rounded-lg border border-[#E4E7EC] bg-white text-sm font-medium hover:bg-[#F9FAFB] dark:border-[#233040] dark:bg-[#0B1117]"
                  >
                    +/−
                  </button>
                );
              }
              const isOp = ['/', '*', '-', '+', '%', '(', ')'].includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => appendToken(key)}
                  className={`h-11 rounded-lg border border-[#E4E7EC] text-sm font-medium dark:border-[#233040] ${
                    isOp
                      ? 'bg-[#F9FAFB] text-[#0F766E] dark:bg-[#17212C] dark:text-[#5EEAD4]'
                      : 'bg-white text-[#182230] hover:bg-[#F9FAFB] dark:bg-[#0B1117] dark:text-[#F1F5F9]'
                  }`}
                >
                  {key === '*' ? '×' : key === '/' ? '÷' : key}
                </button>
              );
            })}
          </div>
        </Card>

        <Card
          className="lg:col-span-5"
          title="Session History"
          subtitle="Click any entry to reuse its expression"
          action={
            <Button variant="secondary" size="sm" onClick={() => void handleSaveToHistory()}>
              Save to Hub
            </Button>
          }
        >
          {localHistory.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#667085]">
              Evaluate an expression with = or Enter to record calculation steps here.
            </p>
          ) : (
            <ul className="divide-y divide-[#E4E7EC] text-xs dark:divide-[#233040]">
              {localHistory.map((item, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => {
                      setExpression(item.expr);
                      setResult(item.value);
                    }}
                    className="flex w-full items-center justify-between gap-2 py-2.5 text-left hover:text-[#0F766E]"
                  >
                    <span className="truncate font-mono text-[#667085]">{item.expr}</span>
                    <Badge tone="primary" className="shrink-0 whitespace-nowrap tabular-nums">
                      = {item.value}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
