import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { Lang } from '../data/farmData';
import { PipelineProgressState, PipelineStepId } from '../utils/types';

interface PipelineProgressProps {
  lang: Lang;
  state: PipelineProgressState;
}

export const INITIAL_PIPELINE_STATE: PipelineProgressState = {
  diagnose: 'pending',
  check: 'pending',
  simplify: 'pending',
};

export const PipelineProgress: React.FC<PipelineProgressProps> = ({ lang, state }) => {
  const steps: Array<{ id: PipelineStepId; label: string }> = [
    { id: 'diagnose', label: lang === 'ne' ? 'जाँच' : 'Diagnose' },
    { id: 'check', label: lang === 'ne' ? 'रुजु' : 'Check' },
    { id: 'simplify', label: lang === 'ne' ? 'सरल भाषा' : 'Simple Nepali' },
  ];

  return (
    <div className="rounded-xl border border-[#CBBFA6] bg-[#FFFCF4] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {steps.map((step, idx) => {
          const status = state[step.id];
          return (
            <React.Fragment key={step.id}>
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                  status === 'done'
                    ? 'text-[#184E27]'
                    : status === 'running'
                    ? 'text-[#7B5130]'
                    : status === 'failed'
                    ? 'text-[#B42318]'
                    : 'text-[#8C8275]'
                }`}
              >
                {status === 'done' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                {status === 'running' && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
                {status === 'failed' && <AlertTriangle className="h-4 w-4 shrink-0" />}
                {status === 'pending' && (
                  <span className="h-2.5 w-2.5 rounded-full border border-[#B5AB9A] bg-transparent" />
                )}
                <span>{step.label}</span>
              </div>
              {idx < steps.length - 1 && (
                <ArrowRight className="h-4 w-4 shrink-0 text-[#B5AB9A]" aria-hidden="true" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {state.errorMessage && (
        <p role="alert" className="text-center text-sm font-semibold text-[#991B1B]">
          {state.errorMessage}
        </p>
      )}
    </div>
  );
};
