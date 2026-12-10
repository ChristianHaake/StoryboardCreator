import { ArrowLeft, AtSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { PATH_BY_STEP } from '../wizard/wizardPaths';
import { FeedbackLinks } from './FeedbackLinks';

// Brand glyphs stay local: visiting Contact does not request social-network assets.
function Linkedin({ size }: { size: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6.5 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.3-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9Z" />
    </svg>
  );
}

function Instagram({ size }: { size: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const profiles = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/christianhaake/', Icon: Linkedin },
  { name: 'Instagram', href: 'https://www.instagram.com/_haake/', Icon: Instagram },
  { name: 'Threads', href: 'https://www.threads.com/@_haake', Icon: AtSign },
] as const;

export default function ContactPage() {
  const { t } = useTranslation();
  const backPath = useStoryboardStore((state) => PATH_BY_STEP[state.activeStep]);

  return (
    <main id="main" tabIndex={-1} className="family-content contact-page">
      <Link className="family-content__back" to={backPath}>
        <ArrowLeft aria-hidden="true" size={18} />
        {t('markdown.backToEditor').replace(/^←\s*/, '')}
      </Link>
      <article className="contact-page__article">
        <h1>{t('contact.title')}</h1>
        <p>{t('contact.intro')}</p>
        <h2>{t('contact.emailHeading')}</h2>
        <p>{t('contact.description')}</p>
        <p>
          <a href="mailto:apps@haak3.de">apps@haak3.de</a>
        </p>
        <p className="family-content__note">{t('contact.privacy')}</p>
        <h2>{t('contact.feedbackHeading')}</h2>
        <p>{t('contact.feedbackDescription')}</p>
        <FeedbackLinks />
        <h2>{t('contact.socialHeading')}</h2>
        <ul className="family-pill-links">
          {profiles.map(({ name, href, Icon }) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                <Icon size={20} aria-hidden="true" />
                {name}
              </a>
            </li>
          ))}
        </ul>
      </article>
    </main>
  );
}
