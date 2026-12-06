/** i18n messages — all user-facing text in English and Vietnamese. */
export type Locale = 'en' | 'vi';

export const messages = {
  // Consent banner
  consent: {
    title: { en: 'Privacy & Analytics', vi: 'Quyền Riêng Tư & Phân Tích' },
    description: {
      en: 'We respect your privacy. Choose what data we may collect.',
      vi: 'Chúng tôi tôn trọng quyền riêng tư của bạn. Chọn dữ liệu chúng tôi có thể thu thập.',
    },
    acceptAll: { en: 'Accept all', vi: 'Chấp nhận tất cả' },
    rejectAll: { en: 'Reject all', vi: 'Từ chối tất cả' },
    customize: { en: 'Customize', vi: 'Tùy chỉnh' },
    categories: {
      preferences: {
        title: { en: 'Preferences (Required)', vi: 'Tùy chọn (Bắt buộc)' },
        description: {
          en: 'Required for the site to function properly.',
          vi: 'Bắt buộc để trang web hoạt động bình thường.',
        },
      },
      experience: {
        title: { en: 'Experience Analytics', vi: 'Phân Tích Trải Nghiệm' },
        description: {
          en: 'Track your journey through the 3D experience (scroll progress, stage interactions). Also enables error reporting.',
          vi: 'Theo dõi hành trình qua trải nghiệm 3D (tiến độ cuộn, tương tác stage). Cũng bật báo cáo lỗi.',
        },
      },
      marketing: {
        title: { en: 'Marketing Attribution', vi: 'Gán Nguồn Marketing' },
        description: {
          en: 'Track UTM parameters and referral sources to understand where visitors come from.',
          vi: 'Theo dõi tham số UTM và nguồn giới thiệu để hiểu khách truy cập đến từ đâu.',
        },
      },
    },
    save: { en: 'Save preferences', vi: 'Lưu tùy chọn' },
    poweredBy: { en: 'Powered by', vi: 'Được hỗ trợ bởi' },
  },

  // HUD / UI
  hud: {
    dock: {
      comingSoon: { en: 'Coming soon', vi: 'Sắp ra mắt' },
      experience: { en: 'Experience', vi: 'Trải nghiệm' },
      plain: { en: 'Plain', vi: 'Đơn giản' },
      reducedMotion: { en: 'Reduced motion', vi: 'Giảm chuyển động' },
      sound: { en: 'Sound', vi: 'Âm thanh' },
      language: { en: 'Language', vi: 'Ngôn ngữ' },
    },
    timeline: {
      stage: { en: 'Stage', vi: 'Stage' },
      progress: { en: 'Progress', vi: 'Tiến độ' },
    },
  },

  // Errors
  error: {
    webglLost: {
      en: 'WebGL context lost. Please refresh the page.',
      vi: 'Mất ngữ cảnh WebGL. Vui lòng tải lại trang.',
    },
    resourceLoad: {
      en: 'Failed to load resources. Check your connection.',
      vi: 'Không thể tải tài nguyên. Kiểm tra kết nối.',
    },
    generic: {
      en: 'Something went wrong',
      vi: 'Có lỗi xảy ra',
    },
  },

  // Loading
  loading: {
    preparing: { en: 'Preparing…', vi: 'Đang chuẩn bị…' },
    loading: { en: 'Loading…', vi: 'Đang tải…' },
    ready: { en: 'Ready', vi: 'Sẵn sàng' },
  },

  // Global
  global: {
    nav: { en: 'Portfolio', vi: 'Portfolio' },
    footer: { en: '© 2024 Long18', vi: '© 2024 Long18' },
  },
} as const;

/** Get a translated message by dot-notation path. */
export function translate(locale: Locale, path: string): string {
  const keys = path.split('.');
  let current: any = messages;
  for (const key of keys) {
    if (current === undefined || current === null) return path;
    current = current[key];
  }
  if (typeof current === 'object' && current !== null && locale in current) {
    return current[locale];
  }
  return path;
}