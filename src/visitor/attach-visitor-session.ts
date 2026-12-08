import { trackEvent } from '../analytics/track';
import { useVisitorStore } from '../store/visitor-store';
import { useXpStore } from '../store/xp-store';
import { takeSignInMark } from './sign-in-mark';
import type { LoadVisitorAuth, VisitorAuthApi, VisitorUser } from './visitor-auth-api';

/** Long enough for the tracker to flush (1.5 s) and the function to award before the profile is read again. */
export const PROFILE_REFRESH_MS = 4000;

/**
 * Keeps `useVisitorStore` in step with the auth session, reports a sign-in this device started
 * (`auth_signin_success`, which makes the server award the visitor's history), and reads the profile again
 * after each award.
 */
export function attachVisitorSession(load: LoadVisitorAuth): () => void {
  let stopped = false;
  let stopAuth = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  let api: VisitorAuthApi | null = null;

  const refresh = (api: VisitorAuthApi, user: VisitorUser) => {
    api
      .readProfile(user.id)
      .then((profile) => {
        if (!stopped && useVisitorStore.getState().user?.id === user.id) useVisitorStore.setState({ profile });
      })
      .catch(() => {});
  };
  const refreshLater = (api: VisitorAuthApi) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const user = useVisitorStore.getState().user;
      if (user) refresh(api, user);
    }, PROFILE_REFRESH_MS);
  };

  const stopXp = useXpStore.subscribe((state, previous) => {
    if (state.last !== previous.last && api) refreshLater(api);
  });

  load()
    .then((loaded) => {
      if (stopped) return;
      api = loaded;
      if (!loaded) {
        useVisitorStore.setState({ ready: true, user: null, profile: null });
        return;
      }
      stopAuth = loaded.onChange((user) => {
        const same = useVisitorStore.getState().user?.id === user?.id;
        useVisitorStore.setState({ ready: true, user, profile: same ? useVisitorStore.getState().profile : null });
        if (!user || same) return;
        if (takeSignInMark()) trackEvent({ event_name: 'auth_signin_success', event_category: 'auth' });
        refresh(loaded, user);
        refreshLater(loaded);
      });
    })
    .catch(() => useVisitorStore.setState({ ready: true }));

  return () => {
    stopped = true;
    clearTimeout(timer);
    stopXp();
    stopAuth();
  };
}
