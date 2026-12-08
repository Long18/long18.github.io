import { useState } from 'react';

import type { Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';

type Step = 'idle' | 'confirm' | 'deleting' | 'error';

/** Deleting the account takes a second, explicit choice that says what goes; `onDelete` does the deleting. */
export function DeleteAccount({ locale, onDelete }: { locale: Locale; onDelete: () => Promise<void> }) {
  const [step, setStep] = useState<Step>('idle');
  if (step === 'idle' || step === 'error')
    return (
      <div className="delete-account">
        <button className="delete-account__open" type="button" onClick={() => setStep('confirm')}>
          {visitorText(locale, 'me.delete')}
        </button>
        {step === 'error' ? (
          <p className="delete-account__error" role="alert">
            {visitorText(locale, 'me.deleteError')}
          </p>
        ) : null}
      </div>
    );
  return (
    <div className="delete-account" role="group" aria-label={visitorText(locale, 'me.delete')}>
      <p className="delete-account__lead">{visitorText(locale, 'me.deleteLead')}</p>
      <button
        className="delete-account__confirm"
        type="button"
        disabled={step === 'deleting'}
        onClick={() => {
          setStep('deleting');
          onDelete().catch(() => setStep('error'));
        }}
      >
        {visitorText(locale, step === 'deleting' ? 'me.deleting' : 'me.deleteConfirm')}
      </button>
      <button className="delete-account__cancel" type="button" disabled={step === 'deleting'} onClick={() => setStep('idle')}>
        {visitorText(locale, 'me.deleteCancel')}
      </button>
    </div>
  );
}
