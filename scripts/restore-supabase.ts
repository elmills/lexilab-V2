/**
 * LexiLab Supabase Restore Script
 *
 * Restores all archived data to a fresh Supabase project.
 * Run with: npx tsx scripts/restore-supabase.ts
 *
 * Prerequisites:
 *   1. Create a new Supabase project
 *   2. Run archive/schema/DATABASE_SCHEMA.sql in the SQL editor
 *   3. Run each file in archive/schema/migrations/ in order
 *   4. Update .env.local with the new project URL and service role key
 *   5. Run this script
 */

import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
})

const ARCHIVE_DIR = path.join(process.cwd(), 'archive')
const DATA_DIR = path.join(ARCHIVE_DIR, 'data')

// Restore in dependency order (no foreign keys violated)
const RESTORE_ORDER = [
  'literary_names',
  'badges',
  'content_items',
  'distractors',
  'users',
  'user_progress',
  'user_badges',
  'study_sessions',
  'feedback',
]

async function restoreTable(tableName: string): Promise<number> {
  const filePath = path.join(DATA_DIR, `${tableName}.json`)
  if (!fs.existsSync(filePath)) {
    console.log(`  Skipping ${tableName} (no archive file found)`)
    return 0
  }

  const rows: unknown[] = JSON.parse(fs.readFileSync(filePath, 'utf8'))
  if (rows.length === 0) {
    console.log(`  Skipping ${tableName} (0 rows)`)
    return 0
  }

  console.log(`  Restoring ${tableName} (${rows.length} rows)...`)

  // Insert in chunks to avoid request size limits
  const chunkSize = 500
  let inserted = 0

  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize)
    const { error } = await supabase
      .from(tableName)
      .upsert(chunk as Parameters<typeof supabase.from>[0][], { onConflict: 'id' })

    if (error) throw new Error(`Failed to restore ${tableName} chunk ${i}: ${error.message}`)
    inserted += chunk.length
  }

  console.log(`    ✓ ${inserted} rows restored`)
  return inserted
}

async function main() {
  // Verify archive exists
  const manifestPath = path.join(ARCHIVE_DIR, 'manifest.json')
  if (!fs.existsSync(manifestPath)) {
    console.error(`No archive found at ${ARCHIVE_DIR}/`)
    console.error('Run "npx tsx scripts/archive-supabase.ts" first.')
    process.exit(1)
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

  console.log('LexiLab Supabase Restore')
  console.log(`Restoring to: ${SUPABASE_URL}`)
  console.log(`Archive from: ${manifest.created_at}`)
  console.log(`Original source: ${manifest.supabase_url}`)
  console.log('')
  console.log('IMPORTANT: Schema must already be applied to the target project.')
  console.log('  1. Run archive/schema/DATABASE_SCHEMA.sql in the Supabase SQL editor')
  console.log('  2. Run each migration in archive/schema/migrations/ in order')
  console.log('')

  let totalRestored = 0

  for (const table of RESTORE_ORDER) {
    try {
      const count = await restoreTable(table)
      totalRestored += count
    } catch (err) {
      console.error(`  ✗ ${table}: ${(err as Error).message}`)
      console.error('Stopping restore to avoid partial data state.')
      process.exit(1)
    }
  }

  console.log('')
  console.log(`Restore complete: ${totalRestored} total rows`)
}

main().catch((err) => {
  console.error('Restore failed:', err)
  process.exit(1)
})
