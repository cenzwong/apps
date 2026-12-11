import { QRCode, QRErrorCorrectLevel } from './qr-vendor.js';

export const MAX_BYTES = 2200;
export function makeQR(text: string): { bytes: number; matrix: boolean[][] } | null {
  const bytes = new TextEncoder().encode(text);
  if (!bytes.length || bytes.length > MAX_BYTES) return null;
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const qr = new QRCode(0, QRErrorCorrectLevel.M);
  qr.addData(binary);
  qr.make();
  const size = qr.getModuleCount();
  return { bytes: bytes.length, matrix: Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, col) => qr.isDark(row, col))) };
}
