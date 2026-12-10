import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const CREATOR_FORMS = [
  ['support.reportError', '69a50efc-0474-445e-8f01-66eb6b747cc1'],
  ['support.suggestFeature', '50d4fc51-bff4-4e21-b46e-8fd987b90d24'],
] as const;

/** Shared Creator feedback form pill links for Support and Contact pages. */
export function FeedbackLinks() {
  const { t } = useTranslation();

  return (
    <ul className="family-pill-links">
      {CREATOR_FORMS.map(([label, formId]) => (
        <li key={formId}>
          <a
            href={`https://haak3.atlassian.net/jira/software/form/${formId}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t(label)}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
