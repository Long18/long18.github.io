import { showToast } from '../../kit/toast-store';
import { shareUrl } from '../data/media-share-rpc';
import { shareText as t } from './share-text';

export function copyShareLink(token: string) {
  void navigator.clipboard.writeText(shareUrl(token)).then(
    () => showToast({ message: t.copied }),
    () => showToast({ tone: 'bad', message: t.copyFailed }),
  );
}
