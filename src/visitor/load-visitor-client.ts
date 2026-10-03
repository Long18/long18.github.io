import { createVisitorClient } from './visitor-client';
import { createLazyVisitorDbClient } from './visitor-supabase';

export async function loadVisitorClient() {
  const db = await createLazyVisitorDbClient();
  if (!db) {
    return null;
  }
  return createVisitorClient(db);
}