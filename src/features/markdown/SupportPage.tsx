import { ArrowLeft, Coffee, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { PATH_BY_STEP } from '../wizard/wizardPaths';
import { FeedbackLinks } from './FeedbackLinks';

export default function SupportPage() {
  const { t } = useTranslation();
  const backPath = useStoryboardStore((state) => PATH_BY_STEP[state.activeStep]);

  return (
    <main id="main" tabIndex={-1} className="family-content support-page">
      <Link className="family-content__back" to={backPath}>
        <ArrowLeft aria-hidden="true" size={18} />
        {t('markdown.backToEditor').replace(/^←\s*/, '')}
      </Link>
      <article className="support-page__article">
        <div className="support-page__hero">
          <Coffee className="support-page__icon" size={28} aria-hidden="true" />
          <h1>{t('support.title')}</h1>
          <h2>{t('support.heading')}</h2>
          <a
            className="support-page__action"
            href="https://www.buymeacoffee.com/Haake"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Coffee size={20} strokeWidth={1.75} aria-hidden="true" />
            {t('footer.coffee')}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
          <p className="support-page__external">{t('support.privacy')}</p>
          <p>{t('support.description')}</p>
        </div>
        <section className="support-page__other" aria-labelledby="support-other-title">
          <h2 id="support-other-title">{t('support.otherTitle')}</h2>
          <p>{t('support.other')}</p>
          <FeedbackLinks />
          <p className="support-page__contact">
            {t('support.contact')}{' '}
            <a href="mailto:apps@haak3.de?subject=Storyboard-Creator">apps@haak3.de</a>
          </p>
        </section>
      </article>
    </main>
  );
}
