/**
 * LexiLab Supabase Archive Script
 *
 * Exports all database tables to JSON files in /archive/data/
 * Run with: npx tsx scripts/archive-supabase.ts
 *
 * Requires .env.local with SUPABASE_SERVICE_ROLE_KEY (bypasses RLS to get all user data)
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

// Tables to export in dependency order (referenced tables first)
const TABLES = [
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

async function exportTable(tableName: string): Promise<number> {
  console.log(`  Exporting ${tableName}...`)

  let allRows: unknown[] = []
  let from = 0
  const pageSize = 1000

  // Paginate through all rows (Supabase default limit is 1000)
  while (true) {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .range(from, from + pageSize - 1)

    if (error) throw new Error(`Failed to export ${tableName}: ${error.message}`)
    if (!data || data.length === 0) break

    allRows = allRows.concat(data)
    if (data.length < pageSize) break
    from += pageSize
  }

  const filePath = path.join(DATA_DIR, `${tableName}.json`)
  fs.writeFileSync(filePath, JSON.stringify(allRows, null, 2))
  console.log(`    ✓ ${allRows.length} rows → ${filePath}`)
  return allRows.length
}

async function main() {
  console.log('LexiLab Supabase Archive')
  console.log(`Project: ${SUPABASE_URL}`)
  console.log(`Date: ${new Date().toISOString()}`)
  console.log('')

  // Create archive directories
  fs.mkdirSync(DATA_DIR, { recursive: true })

  const summary: Record<string, number> = {}
  let totalRows = 0

  console.log('Exporting tables...')
  for (const table of TABLES) {
    try {
      const count = await exportTable(table)
      summary[table] = count
      totalRows += count
    } catch (err) {
      const msg = (err as Error).message
      if (msg.includes('schema cache')) {
        console.log(`  ⚠ ${table}: table not deployed (skipping)`)
        summary[table] = 0
      } else {
        console.error(`  ✗ ${table}: ${msg}`)
        summary[table] = -1
      }
    }
  }

  // Write archive manifest
  const manifest = {
    created_at: new Date().toISOString(),
    supabase_url: SUPABASE_URL,
    tables: summary,
    total_rows: totalRows,
    version: '1.0.0',
  }
  fs.writeFileSync(path.join(ARCHIVE_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2))

  // Copy schema files
  const schemaDir = path.join(ARCHIVE_DIR, 'schema')
  fs.mkdirSync(schemaDir, { recursive: true })
  fs.copyFileSync(
    path.join(process.cwd(), 'requirements/DATABASE_SCHEMA.sql'),
    path.join(schemaDir, 'DATABASE_SCHEMA.sql')
  )

  const migrationsDir = path.join(schemaDir, 'migrations')
  fs.mkdirSync(migrationsDir, { recursive: true })
  const migrations = fs.readdirSync(path.join(process.cwd(), 'supabase/migrations'))
  for (const m of migrations) {
    fs.copyFileSync(
      path.join(process.cwd(), 'supabase/migrations', m),
      path.join(migrationsDir, m)
    )
  }

  console.log('')
  console.log('Archive summary:')
  for (const [table, count] of Object.entries(summary)) {
    const status = count >= 0 ? `${count} rows` : 'FAILED'
    console.log(`  ${table.padEnd(20)} ${status}`)
  }
  console.log(`  ${'TOTAL'.padEnd(20)} ${totalRows} rows`)
  console.log('')
  console.log(`Archive written to: ${ARCHIVE_DIR}/`)
  console.log('Run "npx tsx scripts/restore-supabase.ts" to restore to a new project.')
}

main().catch((err) => {
  console.error('Archive failed:', err)
  process.exit(1)
})
