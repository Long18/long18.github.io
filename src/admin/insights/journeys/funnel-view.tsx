/**
 * Funnel Analysis View
 * Visualizes conversion rates between key user journey steps
 */
import { useEffect, useState } from 'react';
import type { FunnelInsightsPayload, FunnelStep } from '../enhanced-types';
import { fetchFunnelInsights, DEFAULT_FUNNEL_STEPS } from '../enhanced-data';
import { formatMetricValue } from '../insights-helpers';
import './funnel-view.css';
import './funnel-view-metrics.css';

interface FunnelViewProps {
  from: Date;
  to: Date;
  steps?: readonly string[];
  onStepClick?: (step: FunnelStep) => void;
}

export function FunnelView({ from, to, steps = DEFAULT_FUNNEL_STEPS, onStepClick }: FunnelViewProps) {
  const [data, setData] = useState<FunnelInsightsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchFunnelInsights(from, to, steps).then(result => {
      if (!cancelled) {
        setData(result);
        setLoading(false);
        if (!result) setError('Failed to load funnel data');
      }
    });
    return () => { cancelled = true; };
  }, [from, to, steps]);

  if (loading) {
    return (
      <div className="funnel-view">
        <div className="funnel-loading">Loading funnel analysis...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="funnel-view">
        <div className="funnel-error">{error ?? 'No funnel data available'}</div>
      </div>
    );
  }

  const maxCount = Math.max(...data.steps.map(s => s.count), 1);

  return (
    <section className="funnel-view" role="region" aria-label="Conversion funnel">
      <div className="funnel-header">
        <h3>📉 Conversion Funnel</h3>
        <div className="funnel-meta">
          <span>📅 {from.toLocaleDateString()} – {to.toLocaleDateString()}</span>
          <span>👥 {formatMetricValue(data.steps[0]?.count ?? 0)} visitors at start</span>
        </div>
      </div>

      <div className="funnel-container">
        {data.steps.map((step, index) => (
          <FunnelStepView
            key={step.step}
            step={step}
            index={index}
            maxCount={maxCount}
            previousStep={index > 0 ? data.steps[index - 1] : null}
            onClick={() => onStepClick?.(step)}
          />
        ))}
      </div>

      <div className="funnel-summary">
        <h4>Summary</h4>
        <div className="summary-grid">
          {data.steps.map((step, index) => (
            <div key={step.step} className="summary-item">
              <span className="summary-step">{index + 1}. {step.step.replace(/_/g, ' ')}</span>
              <span className="summary-count">{formatMetricValue(step.count)}</span>
              <span className="summary-rate">{step.rate.toFixed(1)}%</span>
              {index > 0 && (
                <span className="summary-drop">−{step.dropOff.toFixed(1)}%</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface FunnelStepViewProps {
  step: FunnelStep;
  index: number;
  maxCount: number;
  previousStep: FunnelStep | null;
  onClick?: () => void;
}

function FunnelStepView({ step, index, maxCount, previousStep, onClick }: FunnelStepViewProps) {
  const widthPercent = (step.count / maxCount) * 100;
  const isFirst = index === 0;
  const dropOff = previousStep ? previousStep.count - step.count : 0;

  return (
    <div className="funnel-step" onClick={onClick} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onClick?.()}>
      <div className="step-visual">
        <div className="step-bar-container">
          <div
            className="step-bar"
            style={{ width: `${Math.max(widthPercent, 2)}%` }}
          >
            <span className="step-count">{formatMetricValue(step.count)}</span>
          </div>
        </div>

        {!isFirst && previousStep && (
          <div className="step-drop" style={{ left: `${widthPercent}%` }}>
            <span className="drop-arrow">⬇</span>
            <span className="drop-count">−{formatMetricValue(dropOff)}</span>
            <span className="drop-rate">({step.dropOff.toFixed(1)}%)</span>
          </div>
        )}
      </div>

      <div className="step-info">
        <div className="step-label">
          <span className="step-number">{index + 1}</span>
          <span className="step-name">{step.step.replace(/_/g, ' ')}</span>
        </div>
        <div className="step-metrics">
          <span className="metric conversion-rate">
            📈 {step.rate.toFixed(1)}% of previous
          </span>
          {previousStep && (
            <span className="metric drop-rate">
              📉 {step.dropOff.toFixed(1)}% drop-off
            </span>
          )}
        </div>
      </div>
    </div>
  );
}