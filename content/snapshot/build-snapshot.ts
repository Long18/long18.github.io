/** Build-time content snapshot — serialised from Supabase at CI time. */
import type { ExploreMapDefaults } from '../explore-map-defaults';

export type SnapshotLocale = 'en' | 'vi';

export type ContentSnapshot = {
  /** Schema version. */
  version: number;
  /** Locale this snapshot was built for. */
  locale: SnapshotLocale;
  /** All stage copy keyed by stageId -> key -> text (string or { en, vi } i18n object). */
  stages: Record<string, Record<string, string | { en: string; vi: string }>>;
  /** Explore map config (merged with defaults). */
  exploreMap: ExploreMapDefaults;
  /** Project metadata for cards. */
  projects: Record<string, ProjectMeta>;
  /** Global site copy. */
  global: GlobalCopy;
};

export type ProjectMeta = {
  id: string;
  title: { en: string; vi: string };
  description: { en: string; vi: string };
  tags: string[];
  thumbnail: string;
  url?: string;
  repo?: string;
  /** ISO date string for timeline ordering. */
  started_on?: string;
  /** Sort order for projects with the same started_on. */
  sort?: number;
  /** Whether the project is published and should appear in the explore town. */
  published?: boolean;
  /** Category slug (game, web, app, tool) for pin accent. */
  category_id?: string;
};

export type GlobalCopy = {
  nav: { en: string; vi: string };
  footer: { en: string; vi: string };
  comingSoon: { en: string; vi: string };
  loading: { en: string; vi: string };
  error: { en: string; vi: string };
};

/** Minimal fallback snapshot for dev / when Supabase unavailable. */
export const FALLBACK_SNAPSHOT: ContentSnapshot = {
  version: 1,
  locale: 'en',
  stages: {
    'press-start': {
      headline: { en: 'Press Start', vi: 'Bắt Đầu' },
    },
    player: {
      headline: { en: 'You Believed', vi: 'Bạn Tin' },
      'beat-1': { en: 'College would', vi: 'Trường Đại Học Sẽ' },
      'beat-2': { en: 'land You', vi: 'Đưa Bạn Đến' },
      'beat-3': { en: 'a JOB', vi: 'Một CÔNG VIỆC' },
    },
    shipped: {
      headline: { en: "That's Bullsh*t", vi: 'Đấy Là Sai' },
    },
    stack: {
      headline: { en: 'University sells', vi: 'Đại Học Bán' },
      subtitle: { en: 'Paper,', vi: 'Bằng Cấp,' },
      'card-eyebrow': { en: 'but Companies', vi: 'Nhưng Các Công Ty' },
      'beat-1': { en: 'want Someone', vi: 'Muốn Ai Đó' },
      'beat-2': { en: 'who can do the', vi: 'Có Thể Làm' },
      'beat-3': { en: 'Job', vi: 'Việc Này' },
      'beat-4': { en: 'see the Disconnect', vi: 'Nhìn Ra Khoảng Cách' },
      'beat-5': { en: "and that's Why", vi: 'Và Đó Là Lý Do' },
      'beat-6': { en: 'we had to Exist', vi: 'Chúng Tôi Phải Tồn Tại' },
    },
    timeline: {
      headline: { en: 'Introducing', vi: 'Giới Thiệu' },
      subtitle: { en: 'zero', vi: 'zero' },
      'beat-1': { en: 'where WORK gets Real', vi: 'Nơi VIỆC THỰC TẾ' },
      'beat-2': { en: 'Real projects from companies', vi: 'Dự án Thực từ Công Ty' },
      'beat-3': { en: 'Real tools that teams use everyday', vi: 'Công Cụ Thực Dùng Hàng Ngày' },
      'beat-4': { en: 'Real skills that employers need', vi: 'Kỹ Năng Thực Nhà Tuyển Cần' },
      'beat-5': { en: 'GET Hired into', vi: 'ĐƯỢC TUYỂN VÀO' },
      'beat-6': { en: "world's most in-demand Careers", vi: 'Nghề Được Tìm Kiếm Nhất' },
    },
    explore: {},
  },
  exploreMap: {
    bounds: { minX: -120, maxX: 120, minZ: -120, maxZ: 120 },
    districts: { cols: 8, rows: 8, padding: 4 },
    roads: { mainWidth: 6, sideWidth: 3, junctionRadius: 8 },
    buildings: { minHeight: 3, maxHeight: 12, footprintMin: 8, footprintMax: 20 },
    pins: { maxCount: 24, iconSize: 1.5 },
    camera: { minHeight: 15, maxHeight: 80, defaultHeight: 35 },
  },
  projects: {},
  global: {
    nav: { en: 'Portfolio', vi: 'Portfolio' },
    footer: { en: '© 2024 Long18', vi: '© 2024 Long18' },
    comingSoon: { en: 'Coming soon', vi: 'Sắp ra mắt' },
    loading: { en: 'Loading…', vi: 'Đang tải…' },
    error: { en: 'Something went wrong', vi: 'Có lỗi xảy ra' },
  },
};

/** Load snapshot for a locale (build-time only — replaced by generated file in CI). */
export function loadSnapshot(locale: SnapshotLocale): ContentSnapshot {
  return { ...FALLBACK_SNAPSHOT, locale };
}