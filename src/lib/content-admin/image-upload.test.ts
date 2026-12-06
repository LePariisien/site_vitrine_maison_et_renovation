import { describe, expect, it } from 'vitest';
import { detectImageType } from './image-upload';

function bytes(...values: number[]): Uint8Array {
  return new Uint8Array(values);
}

describe('detectImageType', () => {
  it('recognizes a PNG signature', () => {
    expect(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0))).toEqual({
      extension: 'png',
      mimeType: 'image/png',
    });
  });

  it('recognizes a JPEG signature', () => {
    expect(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0))).toEqual({
      extension: 'jpg',
      mimeType: 'image/jpeg',
    });
  });

  it('recognizes a WebP signature (RIFF....WEBP)', () => {
    const header = bytes(
      0x52,
      0x49,
      0x46,
      0x46,
      0,
      0,
      0,
      0,
      0x57,
      0x45,
      0x42,
      0x50,
    );
    expect(detectImageType(header)).toEqual({
      extension: 'webp',
      mimeType: 'image/webp',
    });
  });

  it('rejects a RIFF file that is not WebP (e.g. a WAV)', () => {
    const header = bytes(
      0x52,
      0x49,
      0x46,
      0x46,
      0,
      0,
      0,
      0,
      0x57,
      0x41,
      0x56,
      0x45,
    );
    expect(detectImageType(header)).toBeNull();
  });

  it('rejects unknown, empty or truncated input', () => {
    expect(detectImageType(bytes())).toBeNull();
    expect(detectImageType(bytes(1, 2, 3))).toBeNull();
    expect(detectImageType(new TextEncoder().encode('<script>'))).toBeNull();
  });

  it('rejects an SVG (not an allow-listed format)', () => {
    expect(
      detectImageType(new TextEncoder().encode('<svg xmlns="x"></svg>')),
    ).toBeNull();
  });
});
