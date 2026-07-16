import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// ─── Tailwind class merger ────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Time formatters ──────────────────────────────────────

export function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  if (hours < 24) return `${hours} jam lalu`;
  if (days < 30) return `${days} hari lalu`;
  return new Date(timestamp).toLocaleDateString('id-ID');
}

export function formatAirDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// ─── Score formatter ──────────────────────────────────────

export function formatScore(score?: number): string {
  if (!score) return 'N/A';
  return score.toFixed(1);
}

// ─── Slug ─────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ─── Status badge ─────────────────────────────────────────

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    ongoing: 'Sedang Tayang',
    completed: 'Selesai',
    upcoming: 'Akan Datang',
    hiatus: 'Hiatus',
    unknown: 'Unknown',
  };
  return labels[status] || status;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    ongoing: 'text-green-400',
    completed: 'text-blue-400',
    upcoming: 'text-yellow-400',
    hiatus: 'text-orange-400',
  };
  return colors[status] || 'text-gray-400';
}

// ─── Season ───────────────────────────────────────────────

export function getSeasonLabel(season: string): string {
  const labels: Record<string, string> = {
    winter: 'Winter',
    spring: 'Spring',
    summer: 'Summer',
    fall: 'Fall',
  };
  return labels[season] || season;
}

// ─── Type badge ───────────────────────────────────────────

export function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    TV: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    Movie: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    OVA: 'bg-green-500/20 text-green-300 border-green-500/30',
    ONA: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    Special: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    Music: 'bg-red-500/20 text-red-300 border-red-500/30',
  };
  return colors[type] || 'bg-gray-500/20 text-gray-300';
}

// ─── Image placeholder ────────────────────────────────────

export function getImagePlaceholder(title: string): string {
  // Generate a deterministic color from title
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 40%, 20%)`;
}

// ─── Duration ─────────────────────────────────────────────

export function formatDuration(durationStr?: string): string {
  if (!durationStr) return '';
  // "24 min per ep" → "24 menit"
  const match = durationStr.match(/(\d+)\s*min/);
  if (match) return `${match[1]} menit`;
  return durationStr;
}

// ─── Truncate ─────────────────────────────────────────────

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + '…';
}

// ─── Day names ────────────────────────────────────────────

export const DAY_LABELS: Record<string, string> = {
  monday: 'Senin',
  tuesday: 'Selasa',
  wednesday: 'Rabu',
  thursday: 'Kamis',
  friday: 'Jumat',
  saturday: 'Sabtu',
  sunday: 'Minggu',
};

export function getDayLabel(day: string): string {
  return DAY_LABELS[day] || day;
}

// ─── Today's day ─────────────────────────────────────────

export function getTodayKey(): string {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[new Date().getDay()];
}

// ─── Recent years ─────────────────────────────────────────

/**
 * Returns an array of recent years for static generation and navigation.
 * Goes from current year back `count` years.
 */
export function getRecentYears(count = 10): number[] {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: count }, (_, i) => currentYear - i);
}
