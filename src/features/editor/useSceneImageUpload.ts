import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { resizeImage } from '../../shared/utils/imageResizer';

/** A replaced project or newer selection owns the image slot, never a late upload. */
export function useSceneImageUpload(sceneId: string) {
  const [imageError, setImageError] = useState(false);
  const sequence = useRef(0);
  useEffect(
    () => () => {
      sequence.current++;
    },
    [],
  );

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Zurücksetzen, damit dieselbe Datei erneut wählbar ist.
    event.target.value = '';
    if (!file) return;
    const request = ++sequence.current;
    const { projectSession, images } = useStoryboardStore.getState();
    const isCurrent = () => {
      const state = useStoryboardStore.getState();
      return (
        request === sequence.current &&
        state.projectSession === projectSession &&
        state.scenes.some((scene) => scene.id === sceneId) &&
        state.images[sceneId] === images[sceneId]
      );
    };
    setImageError(false);
    try {
      const image = await resizeImage(file);
      if (!isCurrent()) return;
      useStoryboardStore.getState().setSceneImage(sceneId, image);
    } catch (error: unknown) {
      if (!isCurrent()) return;
      console.warn('Bild konnte nicht verarbeitet werden:', error);
      setImageError(true);
    }
  }
  return { imageError, handleFileChange };
}
