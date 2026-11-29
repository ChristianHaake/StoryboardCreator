import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type Language } from '../../shared/i18n';
import { CreatorLanguageMenu } from '../../creator/CreatorShell';

export default function LanguageToggle({ className = '' }: { className?: string }) {
  const { t, i18n } = useTranslation();
  return (
    <CreatorLanguageMenu
      className={`language-menu ${className}`}
      label={t('language.label')}
      languages={SUPPORTED_LANGUAGES}
      value={(i18n.resolvedLanguage ?? 'de') as Language}
      onChange={(language) => void i18n.changeLanguage(language)}
    />
  );
}
