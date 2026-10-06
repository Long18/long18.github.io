import './admin-shadcn.css';

import { useEffect } from 'react';
import { Authenticated, Refine } from '@refinedev/core';
import routerProvider from '@refinedev/react-router';
import { dataProvider } from '@refinedev/supabase';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Routes } from 'react-router';

import { createAdminAuthProvider } from './auth-provider';
import { AdminLayout } from './admin-layout';
import { AdminNotConfigured } from './admin-not-configured';
import { adminText } from './admin-text';
import {
  ADMIN_RESOURCE_NAMES,
  adminResources,
} from './admin-resources';
import { NotOwnerPage } from './not-owner-page';
import { GameDesignPage, InsightsPage } from './admin-read-page';
import { OverviewPage } from './overview-page';
import { ResourceListPage } from './resource-list-page';
import { SignInPage } from './sign-in-page';
import { AboutSection } from './about/about-section';
import { ProjectsSection } from './projects/projects-section';
import { StorySection } from './story/story-section';
import { supabaseClient } from './supabase-client';

const queryClient = new QueryClient();

export default function AdminApp() {
  useEffect(() => {
    const backdrop = document.getElementById('fp-backdrop');
    if (backdrop) backdrop.hidden = true;
    return () => {
      if (backdrop) backdrop.hidden = false;
    };
  }, []);

  if (!supabaseClient) {
    return <AdminNotConfigured />;
  }

  const authProvider = createAdminAuthProvider(supabaseClient);

  return (
    <QueryClientProvider client={queryClient}>
      <Refine
        dataProvider={dataProvider(supabaseClient)}
        routerProvider={routerProvider}
        authProvider={authProvider}
        resources={adminResources}
        options={{ disableTelemetry: true }}
      >
        <Routes>
          <Route
            path="sign-in"
            element={<SignInPage sendLink={(email) => authProvider.login({ email })} />}
          />
          <Route path="not-owner" element={<NotOwnerPage />} />
          <Route
            element={
              <Authenticated
                key="admin-shell"
                loading={
                  <p className="px-4 py-8 text-sm text-zinc-400">
                    {adminText.ownerSessionLoading}
                  </p>
                }
              >
                <AdminLayout />
              </Authenticated>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="projects" element={<ProjectsSection />} />
            <Route path="about" element={<AboutSection />} />
            <Route path="story" element={<StorySection />} />
            <Route path="insights" element={<InsightsPage />} />
            <Route path="game-design" element={<GameDesignPage />} />
            {ADMIN_RESOURCE_NAMES.map((name) => (
              <Route
                key={name}
                path={name}
                element={<ResourceListPage resource={name} />}
              />
            ))}
          </Route>
        </Routes>
      </Refine>
    </QueryClientProvider>
  );
}