import { useTranslation } from 'react-i18next';
import { Download, Folder, Trash2, Upload } from 'lucide-react';
import { CreatorActionMenu } from '../../creator/CreatorShell';

interface FileMenuProps {
  onLoad: () => void;
  onSave: () => void;
  onReset: () => void;
  saveBusy: boolean;
}

/** Datei-Menü auf Basis des gemeinsamen CreatorActionMenu (Disclosure-Muster). */
export default function FileMenu({ onLoad, onSave, onReset, saveBusy }: FileMenuProps) {
  const { t } = useTranslation();
  return (
    <CreatorActionMenu
      className="project-action-bar__file"
      label={t('topbar.file')}
      direction="up"
      icon={<Folder className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />}
      panelClassName="file-menu-panel"
    >
      <button type="button" onClick={onLoad} className="project-action-bar__menu-item">
        <Upload className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
        {t('topbar.load')}
      </button>
      <button
        type="button"
        disabled={saveBusy}
        aria-busy={saveBusy}
        onClick={onSave}
        className="project-action-bar__menu-item"
      >
        <Download className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
        {t('topbar.save')}
      </button>
      <div className="project-action-bar__separator" role="separator" />
      <button
        type="button"
        onClick={onReset}
        className="project-action-bar__menu-item project-action-bar__menu-item--danger"
      >
        <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
        {t('topbar.reset')}
      </button>
    </CreatorActionMenu>
  );
}
