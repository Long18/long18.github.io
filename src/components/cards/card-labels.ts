import { translate } from '../../i18n/messages';
import type { CardLabels } from './card-item';

/** The floor's texts for a locale; `open` is the page's own "Open the project" copy. */
export function cardLabels(locale: 'en' | 'vi', open: string): CardLabels {
  return {
    soon: translate(locale, 'hud.dock.comingSoon'),
    floor: translate(locale, 'cards.floor'),
    hint: translate(locale, 'cards.hint'),
    fold: translate(locale, 'cards.fold'),
    look: translate(locale, 'cards.look'),
    previous: translate(locale, 'cards.previous'),
    next: translate(locale, 'cards.next'),
    flip: translate(locale, 'cards.flip'),
    close: translate(locale, 'cards.close'),
    front: translate(locale, 'cards.front'),
    back: translate(locale, 'cards.back'),
    role: translate(locale, 'cards.role'),
    open,
  };
}
