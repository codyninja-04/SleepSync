import type { ShiftType } from '@/types';

// Single source of truth for shift-type colours. The Tailwind config mirrors
// these as `shift-*` tokens; this map gives ready-made class strings so badges,
// calendars, and timeline bars all stay consistent.
export const SHIFT_LABELS: Record<ShiftType, string> = {
  day: 'Day',
  evening: 'Evening',
  night: 'Night',
  rest: 'Rest',
  off: 'Off',
};

export const SHIFT_HEX: Record<ShiftType, string> = {
  day: '#f59e0b',
  evening: '#3b82f6',
  night: '#4338ca',
  rest: '#22c55e',
  off: '#6b7280',
};

// Tailwind utility bundles for backgrounds/borders/text per shift type.
export const SHIFT_CLASSES: Record<ShiftType, { bg: string; text: string; border: string; dot: string }> = {
  day: { bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-500/30', dot: 'bg-amber-500' },
  evening: { bg: 'bg-blue-500/15', text: 'text-blue-300', border: 'border-blue-500/30', dot: 'bg-blue-500' },
  night: { bg: 'bg-indigo-600/20', text: 'text-indigo-300', border: 'border-indigo-500/30', dot: 'bg-indigo-600' },
  rest: { bg: 'bg-green-500/15', text: 'text-green-300', border: 'border-green-500/30', dot: 'bg-green-500' },
  off: { bg: 'bg-gray-500/15', text: 'text-gray-300', border: 'border-gray-500/30', dot: 'bg-gray-500' },
};

export function normalizeShiftType(value: string): ShiftType {
  return (['day', 'evening', 'night', 'rest', 'off'] as ShiftType[]).includes(value as ShiftType)
    ? (value as ShiftType)
    : 'off';
}
