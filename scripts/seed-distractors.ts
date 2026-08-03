import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface RootDistractor {
  word: string;
  distractors: {
    meaning: string[];
    example_words: string[];
  };
}

interface VocabDistractor {
  word: string;
  distractors: {
    synonyms: string[];
    antonyms: string[];
  };
}

interface LiteraryDistractor {
  word: string;
  distractors: {
    definition: string[];
    example: string[];
  };
}

async function getContentItemId(word: string, category: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('content_items')
    .select('id')
    .eq('word', word)
    .eq('category', category)
    .single();

  if (error || !data) {
    console.warn(`⚠️  Content item not found for word: "${word}" (${category})`);
    return null;
  }

  return data.id;
}

async function seedRootsDistractors() {
  console.log('\n📚 Seeding roots distractors...');

  const filePath = path.join(process.cwd(), 'data', 'roots_distractors.json');
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const rootsData: RootDistractor[] = JSON.parse(fileContent);

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const root of rootsData) {
    // Skip entries with no distractors
    if (!root.distractors.meaning?.length && !root.distractors.example_words?.length) {
      skipCount++;
      continue;
    }

    const contentItemId = await getContentItemId(root.word, 'roots');

    if (!contentItemId) {
      errorCount++;
      continue;
    }

    const distractorRecords = [];

    // Add meaning distractors
    for (const meaning of root.distractors.meaning || []) {
      distractorRecords.push({
        content_item_id: contentItemId,
        question_type: 'definition',
        distractor_text: meaning,
        difficulty: 'medium',
        source: 'manual'
      });
    }

    // Add example word distractors
    for (const exampleWord of root.distractors.example_words || []) {
      distractorRecords.push({
        content_item_id: contentItemId,
        question_type: 'derivative',
        distractor_text: exampleWord,
        difficulty: 'medium',
        source: 'manual'
      });
    }

    if (distractorRecords.length > 0) {
      const { error } = await supabase
        .from('distractors')
        .insert(distractorRecords);

      if (error) {
        console.error(`❌ Error inserting distractors for "${root.word}":`, error.message);
        errorCount++;
      } else {
        successCount++;
        console.log(`✅ Added ${distractorRecords.length} distractors for root: ${root.word}`);
      }
    }
  }

  console.log(`\n📊 Roots summary: ${successCount} successful, ${skipCount} skipped, ${errorCount} errors`);
}

async function seedVocabDistractors() {
  console.log('\n📚 Seeding vocabulary distractors...');

  const filePath = path.join(process.cwd(), 'data', 'ap_vocab_distractors.json');
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const vocabData: VocabDistractor[] = JSON.parse(fileContent);

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const vocab of vocabData) {
    // Skip entries with no distractors
    if (!vocab.distractors.synonyms?.length && !vocab.distractors.antonyms?.length) {
      skipCount++;
      continue;
    }

    const contentItemId = await getContentItemId(vocab.word, 'vocabulary');

    if (!contentItemId) {
      errorCount++;
      continue;
    }

    const distractorRecords = [];

    // Add synonym distractors
    for (const synonym of vocab.distractors.synonyms || []) {
      distractorRecords.push({
        content_item_id: contentItemId,
        question_type: 'synonym',
        distractor_text: synonym,
        difficulty: 'medium',
        source: 'manual'
      });
    }

    // Add antonym distractors
    for (const antonym of vocab.distractors.antonyms || []) {
      distractorRecords.push({
        content_item_id: contentItemId,
        question_type: 'antonym',
        distractor_text: antonym,
        difficulty: 'medium',
        source: 'manual'
      });
    }

    if (distractorRecords.length > 0) {
      const { error } = await supabase
        .from('distractors')
        .insert(distractorRecords);

      if (error) {
        console.error(`❌ Error inserting distractors for "${vocab.word}":`, error.message);
        errorCount++;
      } else {
        successCount++;
        console.log(`✅ Added ${distractorRecords.length} distractors for vocab: ${vocab.word}`);
      }
    }
  }

  console.log(`\n📊 Vocabulary summary: ${successCount} successful, ${skipCount} skipped, ${errorCount} errors`);
}

async function seedLiteraryDistractors() {
  console.log('\n📚 Seeding literary terms distractors...');

  const filePath = path.join(process.cwd(), 'data', 'literary_terms_distractors.json');
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const literaryData: LiteraryDistractor[] = JSON.parse(fileContent);

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const term of literaryData) {
    // Skip entries with no distractors
    if (!term.distractors.definition?.length && !term.distractors.example?.length) {
      skipCount++;
      continue;
    }

    const contentItemId = await getContentItemId(term.word, 'literary');

    if (!contentItemId) {
      errorCount++;
      continue;
    }

    const distractorRecords = [];

    // Add definition distractors
    for (const definition of term.distractors.definition || []) {
      distractorRecords.push({
        content_item_id: contentItemId,
        question_type: 'definition',
        distractor_text: definition,
        difficulty: 'medium',
        source: 'manual'
      });
    }

    // Add example distractors
    for (const example of term.distractors.example || []) {
      distractorRecords.push({
        content_item_id: contentItemId,
        question_type: 'example',
        distractor_text: example,
        difficulty: 'medium',
        source: 'manual'
      });
    }

    if (distractorRecords.length > 0) {
      const { error } = await supabase
        .from('distractors')
        .insert(distractorRecords);

      if (error) {
        console.error(`❌ Error inserting distractors for "${term.word}":`, error.message);
        errorCount++;
      } else {
        successCount++;
        console.log(`✅ Added ${distractorRecords.length} distractors for literary term: ${term.word}`);
      }
    }
  }

  console.log(`\n📊 Literary terms summary: ${successCount} successful, ${skipCount} skipped, ${errorCount} errors`);
}

async function clearExistingDistractors() {
  console.log('\n🗑️  Clearing existing distractors...');

  const { error } = await supabase
    .from('distractors')
    .delete()
    .neq('id', ''); // Delete all records

  if (error) {
    console.error('❌ Error clearing distractors:', error.message);
    return false;
  }

  console.log('✅ Existing distractors cleared');
  return true;
}

async function main() {
  console.log('🚀 Starting distractor seeding process...');

  // Clear existing distractors (optional, comment out if you want to keep existing data)
  const cleared = await clearExistingDistractors();
  if (!cleared) {
    console.error('❌ Failed to clear existing distractors. Exiting.');
    process.exit(1);
  }

  // Seed all three types
  await seedRootsDistractors();
  await seedVocabDistractors();
  await seedLiteraryDistractors();

  console.log('\n✅ Distractor seeding complete!');

  // Display final statistics
  const { count, error } = await supabase
    .from('distractors')
    .select('*', { count: 'exact', head: true });

  if (!error) {
    console.log(`\n📈 Total distractors in database: ${count}`);
  }
}

main().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
