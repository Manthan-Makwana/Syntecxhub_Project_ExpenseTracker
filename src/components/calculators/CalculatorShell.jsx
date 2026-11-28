import React, { useCallback, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  GitCompare,
  Printer,
  RotateCcw,
  Share2,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFinance } from '../../hooks/useFinance';
import { getCalculatorById } from '../../routes/calculatorRegistry';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export const SliderField = React.memo(function SliderField({
  id,
  label,
  value,
  onChange,
  min = 0,
  max = 100000,
  step = 1,
  prefix = '',
  suffix = '',
  helpText = '',
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-[#344054] dark:text-[#CBD5E1]">
          {label}
        </label>
        <div className="flex items-center rounded-lg border border-[#E4E7EC] bg-white px-2 dark:border-[#233040] dark:bg-[#0B1117]">
          {prefix && <span className="mr-1 text-xs text-[#667085]">{prefix}</span>}
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-8 w-24 bg-transparent text-right text-xs font-semibold tabular-nums text-[#182230] focus:outline-none dark:text-[#F1F5F9]"
          />
          {suffix && <span className="ml-1 text-xs text-[#667085]">{suffix}</span>}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(Math.max(Number(value) || 0, min), max)}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} slider`}
        className="w-full accent-[#0F766E]"
      />
      {helpText && <p className="text-[11px] text-[#667085]">{helpText}</p>}
    </div>
  );
});

export function CalculatorShell({
  calculatorId,
  title,
  description,
  inputsPanel,
  resultsSummary,
  chartsPanel,
  breakdownPanel,
  methodology,
  onReset,
  inputsSnapshot,
  resultsSnapshot,
  copySummaryText,
  onExportCsv,
  extraActions,
}) {
  const { calcFavorites, toggleCalcFavorite, saveCalculation, showToast } = useFinance();
  const [copied, setCopied] = useState(false);
  const [scenarioBaseline, setScenarioBaseline] = useState(null);

  const calcMeta = useMemo(() => getCalculatorById(calculatorId), [calculatorId]);
  const isFavorite = calcFavorites.includes(calculatorId);

  const relatedCalculators = useMemo(() => {
    if (!calcMeta?.related) return [];
    return calcMeta.related.map((id) => getCalculatorById(id)).filter(Boolean);
  }, [calcMeta]);

  const handleSave = useCallback(async () => {
    await saveCalculation({
      calculatorId,
      calculatorName: title,
      customName: `${title} (${new Date().toLocaleDateString('en-IN')})`,
      inputs: inputsSnapshot || {},
      results: resultsSnapshot || {},
    });
  }, [calculatorId, title, inputsSnapshot, resultsSnapshot, saveCalculation]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(copySummaryText || JSON.stringify(resultsSnapshot));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      showToast('Result copied to clipboard.');
    } catch {
      showToast('Copy unavailable in this browser context.', 'warning');
    }
  }, [copySummaryText, resultsSnapshot, showToast]);

  const handleShare = useCallback(async () => {
    const params = new URLSearchParams();
    Object.entries(inputsSnapshot || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Shareable calculator link copied.');
    } catch {
      showToast('Link ready in browser address bar.', 'info');
    }
  }, [inputsSnapshot, showToast]);

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white px-5 py-4 dark:border-[#233040] dark:bg-[#121A23]">
        <div>
          <h2 className="text-base font-semibold text-[#182230] dark:text-[#F1F5F9]">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-[#667085] dark:text-[#94A3B8]">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void toggleCalcFavorite(calculatorId)}
          >
            <Star
              size={14}
              className={isFavorite ? 'fill-[#D97706] text-[#D97706]' : ''}
            />
            {isFavorite ? 'Favorited' : 'Favorite'}
          </Button>
          {onReset && (
            <Button variant="secondary" size="sm" onClick={onReset}>
              <RotateCcw size={14} /> Reset
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => void handleSave()}>
            <BookmarkPlus size={14} /> Save
          </Button>
          <Button variant="secondary" size="sm" onClick={() => void handleCopy()}>
            {copied ? <Check size={14} className="text-[#16A34A]" /> : <Copy size={14} />}
            Copy
          </Button>
          <Button variant="secondary" size="sm" onClick={() => void handleShare()}>
            <Share2 size={14} /> Share
          </Button>
          {onExportCsv && (
            <Button variant="secondary" size="sm" onClick={onExportCsv}>
              <Download size={14} /> CSV
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer size={14} /> Print
          </Button>
          {resultsSnapshot && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setScenarioBaseline((prev) =>
                  prev ? null : { inputs: inputsSnapshot, results: resultsSnapshot }
                )
              }
            >
              <GitCompare size={14} />
              {scenarioBaseline ? 'Clear Baseline' : 'Pin Scenario'}
            </Button>
          )}
          {extraActions}
        </div>
      </div>

      {/* Main Responsive Calculator Grid: Mobile inputs first, Desktop 2-column */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Card title="Input Parameters" subtitle="Results recalculate automatically">
            {inputsPanel}
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-7">
          {resultsSummary}

          {scenarioBaseline && (
            <Card
              title="Scenario Comparison (Pinned Baseline vs Current)"
              subtitle="Adjust inputs on the left to compare outcomes side-by-side"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E4E7EC] text-[#667085] dark:border-[#233040]">
                    <tr>
                      <th className="py-2">Metric</th>
                      <th className="py-2 text-right">Pinned Baseline</th>
                      <th className="py-2 text-right">Current</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#233040]">
                    {Object.entries(resultsSnapshot || {}).map(([key, curVal]) => {
                      const baseVal = scenarioBaseline.results?.[key];
                      if (typeof curVal === 'object') return null;
                      return (
                        <tr key={key}>
                          <td className="py-2 capitalize">{key.replace(/([A-Z])/g, ' $1')}</td>
                          <td className="py-2 text-right tabular-nums text-[#667085]">
                            {typeof baseVal === 'number'
                              ? baseVal.toLocaleString('en-IN', { maximumFractionDigits: 2 })
                              : String(baseVal ?? '—')}
                          </td>
                          <td className="py-2 text-right font-semibold tabular-nums text-[#0F766E]">
                            {typeof curVal === 'number'
                              ? curVal.toLocaleString('en-IN', { maximumFractionDigits: 2 })
                              : String(curVal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {chartsPanel}
          {breakdownPanel}
        </div>
      </div>

      {/* Methodology & Related Tools */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {methodology && (
          <Card title="Calculation Methodology" subtitle="Assumptions & formula transparency">
            <p className="text-xs leading-relaxed text-[#667085] dark:text-[#94A3B8]">
              {methodology}
            </p>
          </Card>
        )}

        {relatedCalculators.length > 0 && (
          <Card title="Related Calculators" subtitle="Continue exploring financial scenarios">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {relatedCalculators.map((rel) => {
                const Icon = rel.icon;
                return (
                  <Link
                    key={rel.id}
                    to={rel.path}
                    className="flex items-center gap-2 rounded-lg border border-[#E4E7EC] p-2.5 text-xs font-medium hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#233040]"
                  >
                    <Icon size={14} className="shrink-0" />
                    <span className="truncate">{rel.name}</span>
                  </Link>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
