// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ActionBar from './ActionBar';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';

vi.mock('../../features/document/useDocumentActions', () => ({
  useDocumentActions: () => ({
    saveBusy: false,
    pdfBusy: false,
    saveProject: vi.fn(),
    exportPdf: vi.fn(),
    print: vi.fn(),
  }),
}));

beforeEach(() => {
  useStoryboardStore.setState({ activeStep: 'editor', scenes: [{} as never], canUndo: true });
});

afterEach(() => {
  cleanup();
  useStoryboardStore.setState({ activeStep: 'start', scenes: [], canUndo: false, canRedo: false });
});

describe('ActionBar', () => {
  it('renders icon-only undo/redo buttons and unified export menu with Escape focus return', () => {
    const { container } = render(
      <MemoryRouter>
        <ActionBar />
      </MemoryRouter>,
    );

    const undo = screen.getByRole('button', { name: 'Rückgängig' });
    const redo = screen.getByRole('button', { name: 'Wiederholen' });
    expect(undo.textContent).toBe('');
    expect(redo.textContent).toBe('');
    expect(screen.getByRole('link', { name: 'Präsentieren' })).toBeTruthy();

    const exportTrigger = screen.getByRole('button', { name: 'Exportieren' });
    const exportGroup = container.querySelector('.project-action-bar__export');
    expect(exportGroup).not.toBeNull();
    expect(
      within(exportGroup as HTMLElement).queryByRole('button', { name: 'Drucken' }),
    ).toBeNull();
    fireEvent.click(exportTrigger);
    expect(
      within(exportGroup as HTMLElement).getByRole('button', { name: 'Drucken' }),
    ).toBeTruthy();
    expect(within(exportGroup as HTMLElement).getByRole('button', { name: 'PDF' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      within(exportGroup as HTMLElement).queryByRole('button', { name: 'Drucken' }),
    ).toBeNull();
    expect(document.activeElement).toBe(exportTrigger);
  });

  it('keeps Exportieren, PDF and print actions out of the export step action bar', () => {
    useStoryboardStore.setState({ activeStep: 'export' });
    render(
      <MemoryRouter>
        <ActionBar />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('button', { name: 'Exportieren' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Drucken' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'PDF' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Datei' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Rückgängig' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Wiederholen' })).toBeTruthy();
  });
});
