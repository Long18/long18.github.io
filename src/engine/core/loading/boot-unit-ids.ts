/** Critical boot units; the app marks each done when its work finishes. */
export const BOOT_FONTS = 'boot:fonts';
export const BOOT_STAGE_HOST = 'boot:stage-host';
export const BOOT_WORLD = 'boot:world';

export const BOOT_CRITICAL_IDS = [BOOT_FONTS, BOOT_STAGE_HOST, BOOT_WORLD] as const;