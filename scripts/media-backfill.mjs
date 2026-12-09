#!/usr/bin/env node
/**
 * Fill the Media Library from the `media` bucket: one media_assets row per object, media_folders from the key
 * prefixes, media_static_refs from files in public/. Prints the Unused, Broken and Duplicates reports.
 * Idempotent (an object that is already an asset is skipped). Never moves, renames or deletes an object.
 *
 * Usage:
 *   SUPABASE_SERVICE_ROLE_KEY=... node scripts/media-backfill.mjs [--apply] [--checksums] [--report <file>]
 *   SUPABASE_URL defaults to the hosted project. Without --apply nothing is written (dry run).
 *   --checksums downloads every object once to compute SHA-256 (about the bucket's size in traffic).
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createClient } from '@supabase/supabase-js';

import { buildReports, keyFromRef, planAssets, staticRefsIn } from './lib/media-backfill-plan.mjs';
import { formatReport } from './lib/media-backfill-report.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUCKET = 'media';
const apply = process.argv.includes('--apply');
const withChecksums = process.argv.includes('--checksums');
const reportAt = process.argv.indexOf('--report');
const reportFile = reportAt > 0 ? process.argv[reportAt + 1] : null;

const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!KEY) {
  console.error('SUPABASE_SERVICE_ROLE_KEY is required: listing the bucket needs it.');
  process.exit(1);
}
const client = createClient(SUPABASE_URL, KEY, { auth: { persistSession: false } });

async function listObjects(prefix = '') {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client.storage.from(BUCKET).list(prefix, { limit: 1000, offset });
    if (error) throw new Error(`list ${prefix}: ${error.message}`);
    for (const item of data) {
      const name = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) out.push(...(await listObjects(name)));
      else out.push({ name, size: item.metadata?.size ?? null, mimetype: item.metadata?.mimetype ?? null });
    }
    if (data.length < 1000) return out;
  }
}

async function addChecksums(objects) {
  for (const object of objects) {
    const { data } = client.storage.from(BUCKET).getPublicUrl(object.name);
    const res = await fetch(data.publicUrl);
    if (!res.ok) throw new Error(`download ${object.name}: ${res.status}`);
    object.checksum = createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex');
  }
}

async function selectAll(table, columns) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client.from(table).select(columns).range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(html|js|json|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

function staticRefs() {
  const refs = [];
  for (const file of walk(path.join(ROOT, 'public'))) {
    const source = path.relative(ROOT, file);
    for (const key of staticRefsIn(fs.readFileSync(file, 'utf8'))) refs.push({ key_prefix: key, source_file: source });
  }
  return refs;
}

async function contentRefs() {
  const refs = [];
  const push = (value) => {
    const key = keyFromRef(value);
    if (key) refs.push({ key, prefix: false });
  };
  for (const row of await selectAll('project_media', 'path, poster_path')) [row.path, row.poster_path].forEach(push);
  for (const row of await selectAll('profile', 'avatar_path, resume_path')) [row.avatar_path, row.resume_path].forEach(push);
  for (const row of await selectAll('skill', 'icon_path')) push(row.icon_path);
  for (const row of await selectAll('explore_map', 'model_path')) push(row.model_path);
  return refs;
}

async function ensureFolders(folderPaths) {
  const existing = await selectAll('media_folders', 'id, parent_id, name, deleted_at');
  const idOf = new Map();
  const childKey = (parentId, name) => `${parentId ?? ''}|${name.toLowerCase()}`;
  const byChild = new Map(existing.filter((f) => !f.deleted_at).map((f) => [childKey(f.parent_id, f.name), f.id]));
  for (const parts of folderPaths) {
    const parentId = parts.length > 1 ? idOf.get(parts.slice(0, -1).join('/')) : null;
    const name = parts.at(-1);
    let id = byChild.get(childKey(parentId, name));
    if (!id) {
      const { data, error } = await client.from('media_folders').insert({ parent_id: parentId, name }).select('id').single();
      if (error) throw new Error(`folder ${parts.join('/')}: ${error.message}`);
      id = data.id;
      byChild.set(childKey(parentId, name), id);
    }
    idOf.set(parts.join('/'), id);
  }
  return idOf;
}

async function insertAssets(assets, folderIds) {
  const failed = [];
  for (let i = 0; i < assets.length; i += 200) {
    const batch = assets.slice(i, i + 200).map(({ folderPath, ...row }) => ({ ...row, folder_id: folderIds.get(folderPath) ?? null }));
    const { data, error } = await client
      .from('media_assets')
      .upsert(batch, { onConflict: 'storage_path', ignoreDuplicates: true })
      .select('id, storage_path, size_bytes, checksum_sha256');
    if (error) {
      failed.push(...batch.map((row) => `${row.storage_path}: ${error.message}`));
      continue;
    }
    const versions = data.map((a) => ({
      asset_id: a.id,
      version: 1,
      storage_path: a.storage_path,
      size_bytes: a.size_bytes,
      checksum: a.checksum_sha256,
    }));
    const v = await client.from('media_asset_versions').upsert(versions, { onConflict: 'storage_path', ignoreDuplicates: true });
    if (v.error) failed.push(`versions: ${v.error.message}`);
  }
  return failed;
}

async function fillChecksums(objects) {
  for (const o of objects) {
    if (!o.checksum) continue;
    await client.from('media_assets').update({ checksum_sha256: o.checksum }).eq('storage_path', o.name).is('checksum_sha256', null);
  }
}

async function main() {
  const objects = await listObjects();
  if (withChecksums) await addChecksums(objects);
  const statics = staticRefs();
  const refs = [...(await contentRefs()), ...statics.map((r) => ({ key: r.key_prefix, prefix: true }))];
  const reports = buildReports(objects, refs);

  const existingKeys = apply ? (await selectAll('media_assets', 'storage_path')).map((a) => a.storage_path) : [];
  const plan = planAssets(objects, existingKeys);
  console.log(`${apply ? 'Writing' : 'Dry run:'} ${plan.folders.length} folders, ${plan.assets.length} new assets, ${statics.length} static refs`);

  if (apply) {
    const folderIds = await ensureFolders(plan.folders);
    const failed = await insertAssets(plan.assets, folderIds);
    if (withChecksums) await fillChecksums(objects);
    const del = await client.from('media_static_refs').delete().neq('source_file', '');
    if (del.error) failed.push(`static refs: ${del.error.message}`);
    const ins = await client.from('media_static_refs').upsert(statics, { onConflict: 'key_prefix,source_file', ignoreDuplicates: true });
    if (ins.error) failed.push(`static refs: ${ins.error.message}`);
    const { count } = await client.from('media_assets').select('id', { count: 'exact', head: true });
    console.log(`Assets now: ${count}; objects in bucket: ${objects.length}`);
    if (failed.length) {
      console.error(`Failed:\n${failed.join('\n')}`);
      process.exitCode = 1;
    }
  }

  const report = formatReport(objects, reports, withChecksums);
  if (reportFile) fs.writeFileSync(reportFile, report);
  else console.log(report);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
