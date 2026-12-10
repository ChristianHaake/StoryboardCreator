import { useTranslation } from 'react-i18next';
import { Coffee, Menu, X } from 'lucide-react';
import { CreatorHeader } from '../../creator/CreatorShell';
import BrandLogo from './BrandLogo';
import LanguageToggle from './LanguageToggle';
import StatusPill from './StatusPill';
import './InfoMenu.css';

/** Build-time reading adapter. Native links/disclosure work without an editor runtime. */
export default function ReadingHeader({
  locale,
  languagePaths,
}: {
  locale: string;
  languagePaths: Record<string, string>;
}) {
  const { t } = useTranslation();
  const links = [
    [`/${locale}/hilfe`, t('footer.help')],
    ['/de/beispiele', t('footer.examples')],
    [`/${locale}/ueber`, t('footer.about')],
    [`/${locale}/lehrkraefte`, t('brand.forEducators')],
    ['/kontakt', t('footer.contact')],
    ['/unterstuetzung', t('footer.support')],
  ];
  const legal = [
    ['/agb', t('footer.terms')],
    ['/datenschutz', t('footer.privacy')],
    ['/impressum', t('footer.imprint')],
  ];
  return (
    <CreatorHeader
      className="storyboard-header storyboard-header--content relative z-10 border-b border-slate-200 bg-white sm:sticky sm:top-0 print:hidden"
      identity={
        <div className="storyboard-header__identity">
          <a
            href="/"
            aria-label={t('common.appTitle')}
            className="inline-flex min-h-11 min-w-11 items-center"
          >
            <BrandLogo />
          </a>
        </div>
      }
      controls={
        <>
          <StatusPill label={t('brand.localPill')} className="storyboard-header__local" />
          <div data-reading-language-paths={JSON.stringify(languagePaths)}>
            <LanguageToggle disabled />
          </div>
          <details className="info-menu reading-menu" data-reading-menu="">
            <summary className="info-menu__trigger" aria-label={t('footer.infoNav')}>
              <Menu className="reading-menu__open" aria-hidden="true" size={22} />
              <X className="reading-menu__close" aria-hidden="true" size={22} />
            </summary>
            <nav className="info-menu__panel" aria-label={t('footer.infoNav')}>
              {links.map(([href, label]) => (
                <a key={href} href={href}>
                  {href === '/unterstuetzung' && <Coffee aria-hidden="true" size={18} />}
                  {label}
                </a>
              ))}
              <div className="info-menu__legal">
                {legal.map(([href, label]) => (
                  <a key={href} href={href}>
                    {label}
                  </a>
                ))}
              </div>
            </nav>
          </details>
        </>
      }
    />
  );
}
