# Distractors System

## Overview

The distractors system provides incorrect answer options for multiple-choice quiz questions in LexiLab. Distractors are carefully crafted to be plausible but incorrect, making quizzes more challenging and educational.

## Database Schema

The `distractors` table stores incorrect answer options:

```sql
CREATE TABLE distractors (
  id TEXT PRIMARY KEY DEFAULT (gen_random_uuid())::text,
  content_item_id TEXT REFERENCES content_items(id),
  question_type VARCHAR, -- Type: definition, synonym, antonym, derivative, root, example
  distractor_text TEXT,  -- The incorrect answer option
  difficulty VARCHAR DEFAULT 'medium', -- easy, medium, hard
  source VARCHAR DEFAULT 'manual', -- manual, ai_generated
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## JSON Data Files

Three JSON files contain distractor data:

### 1. `roots_distractors.json`
Contains distractors for Greek/Latin roots:
- **meaning**: Incorrect definitions
- **example_words**: Incorrect derivative words

Example:
```json
{
  "word": "Bio",
  "distractors": {
    "meaning": [
      "related to the Earth or its geological processes",
      "pertaining to the study of light or photography"
    ],
    "example_words": [
      "Geology", "Chemistry", "Optics"
    ]
  }
}
```

### 2. `ap_vocab_distractors.json`
Contains distractors for AP vocabulary words:
- **synonyms**: Incorrect synonyms
- **antonyms**: Incorrect antonyms

Example:
```json
{
  "word": "Perspicacious",
  "distractors": {
    "synonyms": [
      "Loquacious", "Audacious", "Veracious"
    ],
    "antonyms": [
      "Obsequious", "Pernicious", "Parsimonious"
    ]
  }
}
```

### 3. `literary_terms_distractors.json`
Contains distractors for literary terms:
- **definition**: Incorrect definitions
- **example**: Incorrect examples

Example:
```json
{
  "word": "Allegory",
  "distractors": {
    "definition": [
      "A literary work that openly criticizes society through humor",
      "A figure of speech involving comparison"
    ],
    "example": [
      "The curfew tolls the knell of parting day",
      "All the world's a stage"
    ]
  }
}
```

## Populating the Database

### Initial Setup

Run the seeding script to populate the distractors table:

```bash
npm run seed:distractors
```

This script:
1. Clears existing distractors (optional)
2. Reads JSON files from `/data` directory
3. Matches words to content_items by word and category
4. Inserts distractors with appropriate question types
5. Reports success/skip/error counts

### Script Output

The script provides detailed feedback:
- ✅ Success: Distractors added successfully
- ⚠️ Skip: No distractors defined in JSON
- ❌ Error: Content item not found or insertion failed

Example output:
```
📊 Roots summary: 130 successful, 50 skipped, 0 errors
📊 Vocabulary summary: 11 successful, 169 skipped, 0 errors
📊 Literary terms summary: 112 successful, 63 skipped, 1 errors
📈 Total distractors in database: 3542
```

## Question Type Mapping

| Content Type | Question Type | Distractor Source |
|-------------|---------------|-------------------|
| Roots | `definition` | `meaning` field |
| Roots | `derivative` | `example_words` field |
| Vocabulary | `synonym` | `synonyms` field |
| Vocabulary | `antonym` | `antonyms` field |
| Literary | `definition` | `definition` field |
| Literary | `example` | `example` field |

## Adding New Distractors

### Method 1: Update JSON Files

1. Edit the appropriate JSON file in `/data`
2. Add distractors to the `distractors` object for a word
3. Run `npm run seed:distractors` to update database

### Method 2: Direct Database Insert

```sql
INSERT INTO distractors (content_item_id, question_type, distractor_text, difficulty, source)
VALUES
  ('vocab_w1_1', 'synonym', 'incorrect-synonym', 'medium', 'manual');
```

### Method 3: AI Generation (Future)

A future enhancement could use AI to generate distractors:
```typescript
// Example: Generate distractors using OpenAI
const distractors = await generateDistractors({
  word: 'ephemeral',
  type: 'synonym',
  count: 5,
  difficulty: 'hard'
});
```

## Usage in Quiz System

When generating quiz questions:

1. Fetch the correct answer from `content_items`
2. Fetch 3-4 distractors from `distractors` table
3. Shuffle all options together
4. Present to user

Example query:
```sql
-- Get distractors for a synonym question
SELECT distractor_text
FROM distractors
WHERE content_item_id = 'vocab_w5_3'
  AND question_type = 'synonym'
ORDER BY RANDOM()
LIMIT 3;
```

## Quality Guidelines

Good distractors should be:
- **Plausible**: Similar enough to seem correct
- **Distinct**: Clearly wrong when analyzed
- **Educational**: Help reinforce correct understanding
- **Varied**: Different difficulty levels available

## Maintenance

### Regular Updates
- Review distractor effectiveness based on student performance
- Add more distractors for words with low coverage
- Update difficulty ratings based on quiz analytics

### Quality Checks
- Ensure no distractors match correct answers
- Verify all distractors are contextually appropriate
- Check for duplicate distractors across questions

## Statistics

Current database counts:
- **Total distractors**: 3,542
- **Roots**: ~1,820 (130 items × ~14 distractors)
- **Vocabulary**: ~154 (11 items × ~14 distractors)
- **Literary Terms**: ~1,568 (112 items × ~14 distractors)

## Troubleshooting

### Content item not found
If you see warnings like:
```
⚠️ Content item not found for word: "example" (vocabulary)
```

This means:
1. The word exists in the JSON but not in `content_items` table
2. Word spelling might be different between JSON and database
3. Category might be incorrect

**Solution**: Check word spelling in both files or update JSON to match database.

### No distractors inserted
If a word shows "0 skipped" but no insert:
1. Check if `distractors.meaning` and `distractors.example_words` are empty arrays
2. Verify JSON structure matches expected format
3. Check database permissions

## Future Enhancements

- [ ] AI-generated distractors using GPT-4
- [ ] Difficulty scoring based on student performance
- [ ] Adaptive distractor selection (harder for advanced students)
- [ ] Distractor analytics dashboard
- [ ] Automatic distractor validation
