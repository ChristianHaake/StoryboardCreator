import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CircleHelp, MessageSquare } from 'lucide-react';
import { CreatorHeader } from '../../creator/CreatorShell';
import { useDocumentActions } from '../../features/document/useDocumentActions';
import { PATH_BY_STEP } from '../../features/wizard/wizardPaths';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import BrandLogo from './BrandLogo';
import InfoMenu from './InfoMenu';
import LanguageToggle from './LanguageToggle';
import SaveIndicator from './SaveIndicator';
import ShortcutDialog from './ShortcutDialog';
import StatusPill from './StatusPill';

export default function TopBar({ contentOnly = false }: { contentOnly?: boolean }) {
  const { t } = useTranslation();
  const shortcutButtonRef = useRef<HTMLButtonElement>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const closeShortcuts = () => {
    setShortcutsOpen(false);
    shortcutButtonRef.current?.focus();
  };
  const feedbackMode = useStoryboardStore((s) => s.feedbackMode);
  const toggleFeedbackMode = useStoryboardStore((s) => s.toggleFeedbackMode);
  const activeStep = useStoryboardStore((s) => s.activeStep);
  const { saveProject } = useDocumentActions();

  return (
    <>
      <CreatorHeader
        className={`storyboard-header relative z-10 border-b border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm sm:sticky sm:top-0 print:hidden ${!contentOnly && (activeStep === 'start' || activeStep === 'setup') ? 'compact-actions' : ''}`}
        identity={
          <Link
            to={PATH_BY_STEP[activeStep]}
            aria-label={t('common.appTitle')}
            className="inline-flex min-h-11 min-w-11 items-center"
          >
            <BrandLogo />
          </Link>
        }
        controls={
          <>
            <SaveIndicator onSave={() => void saveProject()} />
            <StatusPill label={t('brand.localPill')} className="max-md:hidden" />
            <LanguageToggle />
            <InfoMenu />
            <button
              ref={shortcutButtonRef}
              type="button"
              onClick={() => setShortcutsOpen(true)}
              aria-label={t('shortcuts.title')}
              title={t('shortcuts.title')}
              className="compact-header-secondary inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <CircleHelp className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleFeedbackMode}
              aria-pressed={feedbackMode}
              title={t('feedback.toggle')}
              className={`compact-header-secondary inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold transition-[color,background-color,transform] motion-safe:active:scale-[0.96] ${
                feedbackMode
                  ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              <span className="max-lg:hidden">{t('feedback.toggle')}</span>
            </button>
          </>
        }
      />
      <ShortcutDialog open={shortcutsOpen} onClose={closeShortcuts} />
    </>
  );
}
