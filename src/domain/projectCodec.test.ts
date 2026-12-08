import { describe, expect, it } from 'vitest';
import { decodeProject, MAX_SCENES, ProjectValidationError } from './projectCodec';
import { MAX_CUSTOM_FIELDS, getFormatPreset, mergeFormatPreset } from './customFields';

function project(overrides: Record<string, unknown> = {}) {
  return {
    version: '1.0',
    metaData: {
      id: 'project-1',
      projectName: 'Test',
      participants: '',
      subject: '',
      formatType: 'film',
      date: '2026-06-12',
    },
    prePlanning: {
      logline: '',
      objective: '',
      roles: '',
      resources: '',
    },
    scenes: [],
    ...overrides,
  };
}

describe('decodeProject', () => {
  it('migrates v1 data and preserves custom fields and field definitions', () => {
    const decoded = decodeProject(
      project({
        version: '1.0',
        fieldDefinitions: [{ key: 'camera', label: 'Kamera' }],
        scenes: [
          {
            id: 'scene-1',
            orderIndex: 0,
            imageFileName: null,

            title: '',
            action: '',
            text: '',
            audio: { dialogue: '', soundEffects: '', music: '' },
            camera: { shotSize: '', angle: '', movement: '' },
            location: '',
            materials: [],

            customFields: { camera: 'Totale' },
          },
        ],
      }),
    );

    expect(decoded.version).toBe('1.7');
    expect(decoded.fieldDefinitions).toEqual([{ key: 'camera', label: 'Kamera' }]);
    expect(decoded.scenes[0]?.customFields).toEqual({ camera: 'Totale' });
  });

  it('preserves select field type with options and downgrades invalid selects', () => {
    const decoded = decodeProject(
      project({
        version: '1.3',
        fieldDefinitions: [
          { key: 'shot', label: 'Einstellung', type: 'select', options: ['Totale', 'Nah', 'Nah'] },
          { key: 'empty', label: 'Leer', type: 'select', options: [] },
          { key: 'free', label: 'Frei', type: 'text' },
        ],
      }),
    );

    expect(decoded.fieldDefinitions?.[0]).toEqual({
      key: 'shot',
      label: 'Einstellung',
      type: 'select',
      options: ['Totale', 'Nah'], // dedupliziert
    });
    // Select ohne Optionen fällt auf Freitext zurück (kein type-Feld).
    expect(decoded.fieldDefinitions?.[1]).toEqual({ key: 'empty', label: 'Leer' });
    expect(decoded.fieldDefinitions?.[2]).toEqual({ key: 'free', label: 'Frei' });
  });

  it('preserves and bounds custom-field helper text', () => {
    const decoded = decodeProject(
      project({
        version: '1.5',
        fieldDefinitions: [
          {
            key: 'shot',
            label: 'Einstellung',
            description: `  ${'x'.repeat(120)}  `,
            type: 'select',
            options: ['Totale'],
          },
        ],
      }),
    );

    expect(decoded.fieldDefinitions?.[0]?.description).toBe('x'.repeat(100));
  });

  it('preserves alt text and drops empty alt text', () => {
    const decoded = decodeProject(
      project({
        version: '1.4',
        scenes: [
          {
            id: 'scene-1',
            orderIndex: 0,
            imageFileName: 'img-1.jpg',

            title: '',
            action: '',
            text: '',
            audio: { dialogue: '', soundEffects: '', music: '' },
            camera: { shotSize: '', angle: '', movement: '' },
            location: '',
            materials: [],

            altText: 'Nahaufnahme einer Pflanze',
          },
          {
            id: 'scene-2',
            orderIndex: 1,
            imageFileName: null,

            title: '',
            action: '',
            text: '',
            audio: { dialogue: '', soundEffects: '', music: '' },
            camera: { shotSize: '', angle: '', movement: '' },
            location: '',
            materials: [],

            altText: '',
          },
        ],
      }),
    );

    expect(decoded.scenes[0]?.altText).toBe('Nahaufnahme einer Pflanze');
    expect(decoded.scenes[1]).not.toHaveProperty('altText');
  });

  it('preserves and normalizes scene comments', () => {
    const decoded = decodeProject(
      project({
        version: '1.4',
        scenes: [
          {
            id: 'scene-1',
            orderIndex: 0,
            imageFileName: null,

            title: '',
            action: '',
            text: '',
            audio: { dialogue: '', soundEffects: '', music: '' },
            camera: { shotSize: '', angle: '', movement: '' },
            location: '',
            materials: [],

            comments: [
              { id: 'c1', text: 'Gut!', done: true, createdAt: '2026-06-13T10:00:00Z' },
              { id: 'c2', text: '   ', done: false }, // leer → verworfen
              { text: 'Ohne ID', done: 'nope' }, // ID generiert, done → false
            ],
          },
        ],
      }),
    );

    const comments = decoded.scenes[0]?.comments ?? [];
    expect(comments).toHaveLength(2);
    expect(comments[0]).toEqual({
      id: 'c1',
      text: 'Gut!',
      done: true,
      createdAt: '2026-06-13T10:00:00Z',
    });
    expect(comments[1]?.text).toBe('Ohne ID');
    expect(comments[1]?.done).toBe(false);
    expect(comments[1]?.id).toBeTruthy();
  });

  it('preserves v1.5 fields (imageFit, duration) and defaults them', () => {
    const decoded = decodeProject(
      project({
        version: '1.5',
        scenes: [
          {
            id: 'scene-1',
            orderIndex: 0,
            imageFileName: null,

            title: '',
            action: '',
            text: '',
            audio: { dialogue: '', soundEffects: '', music: '' },
            camera: { shotSize: '', angle: '', movement: '' },
            location: '',
            materials: [],
            imageFit: 'contain',
          },
          {
            id: 'scene-2',
            orderIndex: 1,
            imageFileName: null,

            title: '',
            action: '',
            text: '',
            audio: { dialogue: '', soundEffects: '', music: '' },
            camera: { shotSize: '', angle: '', movement: '' },
            location: '',
            materials: [],

            // missing v1.5 fields should fallback to defaults
          },
        ],
      }),
    );

    expect(decoded.scenes[0]?.imageFit).toBe('contain');

    expect(decoded.scenes[1]?.imageFit).toBe('cover'); // default
  });

  it('moves legacy dialogue, music and camera angle into editable fields once', () => {
    const legacy = project({
      version: '1.5',
      scenes: [
        {
          id: 'scene-1',
          orderIndex: 0,
          imageFileName: null,
          title: '',
          action: '',
          text: 'Originaltext',
          audio: { dialogue: 'Gesprochen', soundEffects: 'Wind', music: 'Klavier' },
          camera: { shotSize: 'Nah', angle: 'Von oben', movement: 'Schwenk' },
          location: '',
          materials: [],
        },
      ],
    });
    const migrated = decodeProject(legacy);
    expect(migrated.version).toBe('1.7');
    expect(migrated.scenes[0]?.text).toContain('Gesprochen');
    expect(migrated.scenes[0]?.audio.soundEffects).toContain('Wind');
    expect(migrated.scenes[0]?.audio.soundEffects).toContain('Klavier');
    expect(migrated.scenes[0]?.action).toContain('Nah');
    expect(migrated.scenes[0]?.action).toContain('Von oben');
    expect(migrated.scenes[0]?.action).toContain('Schwenk');
    expect(decodeProject(migrated)).toEqual(migrated);
  });

  it('keeps legacy music visible when the format has no sound field', () => {
    const decoded = decodeProject(
      project({
        version: '1.5',
        metaData: { projectName: 'Test', productType: 'comic', complexity: 'standard' },
        scenes: [{ id: 's1', audio: { music: 'Klavier' } }],
      }),
    );
    expect(decoded.scenes[0]?.text).toBe('Klavier');
  });

  it('rejects malformed and future minor versions before dropping legacy data', () => {
    expect(() => decodeProject(project({ version: '1.foo' }))).toThrow(ProjectValidationError);
    expect(() => decodeProject(project({ version: '1.8' }))).toThrow(ProjectValidationError);
  });

  it('bounds imported user fields without treating labels as identity', () => {
    const fieldDefinitions = Array.from({ length: 25 }, (_, index) => ({
      key: `field-${index}`,
      label: index === 1 ? 'FELD 0' : `Feld ${index}`,
    }));
    const decoded = decodeProject(project({ version: '1.1', fieldDefinitions }));

    expect(decoded.fieldDefinitions).toHaveLength(20);
    expect(
      decoded.fieldDefinitions?.filter((field) => field.label.toLowerCase() === 'feld 0'),
    ).toHaveLength(2);
  });

  it('roundtrips reactivated presets alongside the full user-field limit', () => {
    const translate = (key: string) => key;
    const film = getFormatPreset('shortFilm', translate);
    const podcast = mergeFormatPreset(film, 'podcast', translate).definitions;
    const userFields = Array.from({ length: MAX_CUSTOM_FIELDS }, (_, index) => ({
      key: `custom:${index}`,
      label: `Feld ${index}`,
    }));
    const back = mergeFormatPreset([...podcast, ...userFields], 'shortFilm', translate).definitions;
    const customFields = Object.fromEntries(back.map(({ key }) => [key, `Wert ${key}`]));
    const decoded = decodeProject(
      project({
        version: '1.7',
        metaData: { productType: 'shortFilm', complexity: 'advanced' },
        fieldDefinitions: back,
        scenes: [{ id: 'scene-1', customFields }],
      }),
    );

    expect(decoded.fieldDefinitions).toEqual(back);
    expect(decoded.scenes[0]?.customFields).toEqual(customFields);
    expect(decodeProject(decoded)).toEqual(decoded);
  });

  it('roundtrips a user field sharing a reactivated preset label', () => {
    const translate = (key: string) => key;
    const film = getFormatPreset('shortFilm', translate);
    const podcast = mergeFormatPreset(film, 'podcast', translate).definitions;
    const collision = { key: 'custom:camera', label: film[0].label };
    const back = mergeFormatPreset([...podcast, collision], 'shortFilm', translate).definitions;
    const customFields = { [film[0].key]: 'Totale', [collision.key]: 'Eigene Angabe' };
    const decoded = decodeProject(
      project({
        version: '1.7',
        metaData: { productType: 'shortFilm', complexity: 'advanced' },
        fieldDefinitions: back,
        scenes: [{ id: 'scene-1', customFields }],
      }),
    );

    expect(decoded.fieldDefinitions).toEqual(back);
    expect(decoded.scenes[0]?.customFields).toEqual(customFields);
    expect(decodeProject(decoded)).toEqual(decoded);
  });

  it('does not let unknown preset keys bypass the import field limit', () => {
    const knownPreset = { key: 'preset:shortFilm:shot-size', label: 'Kamera' };
    const unknownPresets = Array.from({ length: MAX_CUSTOM_FIELDS + 100 }, (_, index) => ({
      key: `preset:shortFilm:unknown-${index}`,
      label: `Unbekannt ${index}`,
    }));
    const decoded = decodeProject(
      project({ fieldDefinitions: [...unknownPresets, knownPreset, knownPreset] }),
    );

    expect(decoded.fieldDefinitions).toHaveLength(MAX_CUSTOM_FIELDS + 1);
    expect(decoded.fieldDefinitions?.filter(({ key }) => key === knownPreset.key)).toHaveLength(1);
    expect(decoded.fieldDefinitions?.filter(({ key }) => key.includes('unknown-'))).toHaveLength(
      MAX_CUSTOM_FIELDS,
    );
  });

  it('rejects unsupported future major versions', () => {
    expect(() => decodeProject(project({ version: '2.0' }))).toThrow(ProjectValidationError);
  });

  it('replaces duplicate scene ids', () => {
    const scene = {
      id: 'duplicate',
      orderIndex: 0,
      imageFileName: null,

      title: '',
      action: '',
      text: '',
      audio: { dialogue: '', soundEffects: '', music: '' },
      camera: { shotSize: '', angle: '', movement: '' },
      location: '',
      materials: [],
    };
    const decoded = decodeProject(project({ scenes: [scene, { ...scene, orderIndex: 1 }] }));

    expect(decoded.scenes[0]?.id).toBe('duplicate');
    expect(decoded.scenes[1]?.id).not.toBe('duplicate');
  });

  it('rejects projects above scene limit', () => {
    const scenes = Array.from({ length: MAX_SCENES + 1 }, (_, index) => ({
      id: `scene-${index}`,
      orderIndex: index,
      imageFileName: null,

      title: '',
      action: '',
      text: '',
      audio: { dialogue: '', soundEffects: '', music: '' },
      camera: { shotSize: '', angle: '', movement: '' },
      location: '',
      materials: [],
    }));

    expect(() => decodeProject(project({ scenes }))).toThrow(ProjectValidationError);
    try {
      decodeProject(project({ scenes }));
    } catch (error) {
      expect(error).toMatchObject({ code: 'codecTooManyScenes', params: { max: MAX_SCENES } });
    }
  });

  it('keeps presets of different formats that share a label', () => {
    const fieldDefinitions = [
      { key: 'preset:shortFilm:shot-size', label: 'Einstellungsgröße' },
      { key: 'preset:stopMotion:frames', label: 'Bilder pro Sekunde' },
      { key: 'preset:stopMotion:shot-size', label: 'Einstellungsgröße' },
    ];
    const decoded = decodeProject(
      project({
        metaData: { ...project().metaData, productType: 'stopMotion' },
        fieldDefinitions,
      }),
    );
    expect(decoded.fieldDefinitions?.map((definition) => definition.key)).toEqual(
      fieldDefinitions.map((definition) => definition.key),
    );
  });

  it('limits user fields but keeps known presets of every format', () => {
    const userFields = Array.from({ length: 25 }, (_, index) => ({
      key: `custom:${index}`,
      label: `Feld ${index}`,
    }));
    const decoded = decodeProject(
      project({
        metaData: { ...project().metaData, productType: 'shortFilm' },
        fieldDefinitions: [{ key: 'preset:stopMotion:frames', label: 'Frames' }, ...userFields],
      }),
    );
    const keys = decoded.fieldDefinitions?.map((definition) => definition.key) ?? [];
    expect(keys.filter((key) => key.startsWith('custom:'))).toHaveLength(20);
    expect(keys).toContain('preset:stopMotion:frames');
  });
});

describe('project format 1.7', () => {
  it('migrates every earlier custom project to video without dropping content', () => {
    for (let minor = 0; minor <= 6; minor++) {
      const decoded = decodeProject(
        project({
          version: `1.${minor}`,
          metaData: { productType: 'custom', projectName: 'Old project' },
        }),
      );
      expect(decoded.metaData.customMedium).toBe('video');
      expect(decoded.metaData.projectName).toBe('Old project');
      expect(decodeProject(decoded)).toEqual(decoded);
    }
  });
  it('roundtrips all custom media and rejects unknown values', () => {
    for (const customMedium of ['video', 'image', 'audio', 'stage']) {
      const decoded = decodeProject(
        project({ version: '1.7', metaData: { productType: 'custom', customMedium } }),
      );
      expect(decoded.metaData.customMedium).toBe(customMedium);
      expect(decodeProject(decoded)).toEqual(decoded);
    }
    expect(() =>
      decodeProject(
        project({ version: '1.7', metaData: { productType: 'custom', customMedium: 'unknown' } }),
      ),
    ).toThrow('invalidCustomMedium');
  });
  it('preserves an unfinished current custom project without silently choosing video', () => {
    expect(
      decodeProject(project({ version: '1.7', metaData: { productType: 'custom' } })).metaData
        .customMedium,
    ).toBeUndefined();
  });
  it('retains retired stop-motion camera movement separately from stability', () => {
    const decoded = decodeProject(
      project({
        version: '1.6',
        metaData: { productType: 'stopMotion' },
        fieldDefinitions: [{ key: 'preset:stopMotion:camera-movement', label: 'Kamerabewegung' }],
        scenes: [{ customFields: { 'preset:stopMotion:camera-movement': 'Schwenk' } }],
      }),
    );
    expect(decoded.scenes[0]?.customFields).toEqual({
      'preset:stopMotion:camera-movement': 'Schwenk',
    });
    expect(decoded.fieldDefinitions?.[0]?.key).toBe('preset:stopMotion:camera-movement');
  });
});
