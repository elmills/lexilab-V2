import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import { config } from 'dotenv';

// Load .env.local
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

function parseCSV(content: string): string[][] {
  const lines = content.split('\n').filter(line => line.trim());
  return lines.map(line => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  });
}

async function seedVocabulary() {
  console.log('Seeding vocabulary...');
  const filePath = path.join(process.cwd(), 'data', 'JDM AP 12 Vocabulary - AP Vocab.csv');
  const content = fs.readFileSync(filePath, 'utf-8');
  const rows = parseCSV(content);

  const items = [];
  let itemIndex = 1;

  for (let i = 1; i < rows.length; i++) {
    const [week, word, synonyms, antonyms] = rows[i];
    if (!week || !word) continue;

    items.push({
      id: `vocab_w${week}_${itemIndex}`,
      week: parseInt(week),
      category: 'vocabulary',
      word: word,
      definition: null,
      synonyms: synonyms || null,
      antonyms: antonyms || null,
      derivatives: null,
      example: null
    });
    itemIndex++;
  }

  const { error } = await supabase.from('content_items').insert(items);
  if (error) {
    console.error('Error seeding vocabulary:', error);
  } else {
    console.log(`✓ Seeded ${items.length} vocabulary items`);
  }
}

async function seedRoots() {
  console.log('Seeding roots...');
  const filePath = path.join(process.cwd(), 'data', 'JDM AP 12 Vocabulary - Latin And Greek Roots.csv');
  const content = fs.readFileSync(filePath, 'utf-8');
  const rows = parseCSV(content);

  const items = [];
  const weekItemCounts: Record<number, number> = {};

  // Skip empty rows and header row
  for (let i = 0; i < rows.length; i++) {
    const [week, root, definition, derivatives] = rows[i];

    // Skip empty rows or header
    if (!week || week === 'Week' || !root) continue;

    const weekNum = parseInt(week);
    if (isNaN(weekNum)) continue;

    // Track items per week for proper indexing
    weekItemCounts[weekNum] = (weekItemCounts[weekNum] || 0) + 1;

    items.push({
      id: `root_w${weekNum}_${weekItemCounts[weekNum]}`,
      week: weekNum,
      category: 'roots',
      word: root,
      definition: definition || null,
      synonyms: null,
      antonyms: null,
      derivatives: derivatives || null,
      example: null
    });
  }

  const { error } = await supabase.from('content_items').insert(items);
  if (error) {
    console.error('Error seeding roots:', error);
  } else {
    console.log(`✓ Seeded ${items.length} root items`);
  }
}

async function seedLiteraryTerms() {
  console.log('Seeding literary terms...');
  const filePath = path.join(process.cwd(), 'data', 'JDM AP 12 Vocabulary - Literary Terms.csv');
  const content = fs.readFileSync(filePath, 'utf-8');
  const rows = parseCSV(content);

  const items = [];
  const weekItemCounts: Record<number, number> = {};

  for (let i = 0; i < rows.length; i++) {
    const [week, term, definition, example] = rows[i];

    // Skip empty rows or header
    if (!week || week === 'Week' || !term) continue;

    const weekNum = parseInt(week);
    if (isNaN(weekNum)) continue;

    // Track items per week for proper indexing
    weekItemCounts[weekNum] = (weekItemCounts[weekNum] || 0) + 1;

    items.push({
      id: `lit_w${weekNum}_${weekItemCounts[weekNum]}`,
      week: weekNum,
      category: 'literary',
      word: term,
      definition: definition || null,
      synonyms: null,
      antonyms: null,
      derivatives: null,
      example: example || null
    });
  }

  const { error } = await supabase.from('content_items').insert(items);
  if (error) {
    console.error('Error seeding literary terms:', error);
  } else {
    console.log(`✓ Seeded ${items.length} literary term items`);
  }
}

async function main() {
  console.log('Starting data seed...\n');

  await seedVocabulary();
  await seedRoots();
  await seedLiteraryTerms();

  console.log('\n✓ Data seeding complete!');

  // Verify count
  const { count, error } = await supabase
    .from('content_items')
    .select('*', { count: 'exact', head: true });

  if (error) {
    console.error('Error counting items:', error);
  } else {
    console.log(`Total items in database: ${count}`);
  }
}

main().catch(console.error);
