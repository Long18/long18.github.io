import { useEffect } from 'react';
import { Outlet } from 'react-router';

import { useAdminDensity } from './hooks/use-admin-density';
import { useScrolled } from './hooks/use-scrolled';
import { AdminToaster } from './kit/admin-toaster';
import { UploadQueuePanel } from './media-library/upload/upload-queue-panel';
import { AdminChrome } from './shell/admin-chrome';
import './admin-shell.css';
import './shell/admin-chrome.css';
import './shell/admin-page-head.css';
import './admin-surfaces.css';
import './admin-tables.css';
import './admin-editor.css';
import './admin-story.css';
import './admin-media-library.css';
import './admin-media-picker.css';
import './admin-media-health.css';
import './admin-media-share.css';
import './admin-media-tools.css';
import './admin-toast.css';

export function AdminLayout() {
  const { density } = useAdminDensity();
  const scrolled = useScrolled(10);

  useEffect(() => {
    const backdrop = document.getElementById('fp-backdrop');
    if (backdrop) backdrop.hidden = true;
    return () => {
      if (backdrop) backdrop.hidden = false;
    };
  }, []);

  return (
    <div
      className="admin-root"
      data-admin-density={density}
      data-scrolled={scrolled ? '' : undefined}
    >
      <AdminChrome />
      <main className="adm-main">
        <Outlet />
      </main>
      <UploadQueuePanel />
      <AdminToaster />
    </div>
  );
}
