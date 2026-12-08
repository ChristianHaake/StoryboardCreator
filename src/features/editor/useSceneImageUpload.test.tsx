// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import type { ChangeEvent } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { selectProject, useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { resizeImage } from '../../shared/utils/imageResizer';
import { useSceneImageUpload } from './useSceneImageUpload';

vi.mock('../../shared/utils/imageResizer', () => ({ resizeImage: vi.fn() }));
function deferred() {
  let resolve!: (image: Blob) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<Blob>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
function change() {
  return {
    target: { files: [new File(['test'], 'image.jpg')], value: 'image.jpg' },
  } as unknown as ChangeEvent<HTMLInputElement>;
}
beforeEach(() => {
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:test'), revokeObjectURL: vi.fn() });
  useStoryboardStore.getState().resetProject();
  useStoryboardStore.getState().addScene();
  vi.mocked(resizeImage).mockReset();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('keeps the newest selection when uploads finish out of order', async () => {
  const id = useStoryboardStore.getState().scenes[0].id;
  const first = deferred();
  const second = deferred();
  vi.mocked(resizeImage).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
  const { result } = renderHook(() => useSceneImageUpload(id));
  let oldUpload!: Promise<void>;
  let newUpload!: Promise<void>;
  act(() => {
    oldUpload = result.current.handleFileChange(change());
    newUpload = result.current.handleFileChange(change());
  });
  const newest = new Blob(['new']);
  await act(async () => {
    second.resolve(newest);
    await newUpload;
  });
  await act(async () => {
    first.resolve(new Blob(['old']));
    await oldUpload;
  });
  expect(useStoryboardStore.getState().images[id]).toBe(newest);
  expect(result.current.imageError).toBe(false);
});

it.each(['delete', 'reset', 'reload', 'unmount'] as const)(
  'discards an upload after %s',
  async (action) => {
    const id = useStoryboardStore.getState().scenes[0].id;
    const upload = deferred();
    vi.mocked(resizeImage).mockReturnValue(upload.promise);
    const { result, unmount } = renderHook(() => useSceneImageUpload(id));
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.handleFileChange(change());
    });
    act(() => {
      const state = useStoryboardStore.getState();
      if (action === 'delete') state.deleteScene(id);
      if (action === 'reset') state.resetProject();
      // The imported project can have exactly the same project and scene IDs.
      if (action === 'reload') state.loadProject(selectProject(state), {}, true);
      if (action === 'unmount') unmount();
    });
    await act(async () => {
      upload.resolve(new Blob(['late']));
      await pending;
    });
    expect(useStoryboardStore.getState().images).toEqual({});
  },
);

it('ignores a stale failure after a newer upload succeeds', async () => {
  const id = useStoryboardStore.getState().scenes[0].id;
  const first = deferred();
  const second = deferred();
  vi.mocked(resizeImage).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
  const { result } = renderHook(() => useSceneImageUpload(id));
  let oldUpload!: Promise<void>;
  let newUpload!: Promise<void>;
  act(() => {
    oldUpload = result.current.handleFileChange(change());
    newUpload = result.current.handleFileChange(change());
  });
  await act(async () => {
    second.resolve(new Blob(['new']));
    await newUpload;
  });
  await act(async () => {
    first.reject(new Error('old failure'));
    await oldUpload;
  });
  expect(result.current.imageError).toBe(false);
});
