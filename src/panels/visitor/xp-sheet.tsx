import { Dialog, DialogClose, DialogContent, DialogTitle } from '../../components/ui/dialog';
import { pagePath } from '../../app/page-transition';
import type { Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import { useVisitorStore } from '../../store/visitor-store';
import { LevelSummary } from './level-summary';
import { SignInForm } from './sign-in-form';
import { VisitorAccount } from './visitor-account';
import { WaysToEarn } from './ways-to-earn';
import '../../styles/xp-sheet.css';

/** What the XP pill opens: the level, the ways to earn, and sign-in for a guest or the account when signed in. */
export function XpSheet({
  locale,
  xp,
  open,
  onOpenChange,
}: {
  locale: Locale;
  xp: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const signedIn = useVisitorStore((state) => state.user !== null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="xp-sheet" aria-describedby={undefined}>
        <DialogTitle className="xp-sheet__title">{visitorText(locale, 'sheet.title')}</DialogTitle>
        <LevelSummary locale={locale} xp={xp} />
        <WaysToEarn locale={locale} />
        {signedIn ? <VisitorAccount locale={locale} progressHref={pagePath(locale, '/me/')} /> : <SignInForm locale={locale} />}
        <DialogClose className="xp-sheet__close" aria-label={visitorText(locale, 'sheet.close')}>
          <span aria-hidden="true">×</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
