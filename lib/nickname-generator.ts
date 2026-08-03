import { createClient } from '@/lib/supabase/client';

/**
 * Generates a unique nickname by combining a random literary first and last name
 * @returns A unique nickname string (e.g., "Atticus Finch" or "Scout Bennet")
 */
export async function generateNickname(): Promise<string> {
  const supabase = createClient();

  // Fetch all literary names
  const { data: literaryNames, error } = await supabase
    .from('literary_names')
    .select('first_name, last_name');

  if (error || !literaryNames || literaryNames.length === 0) {
    throw new Error('Failed to fetch literary names');
  }

  // Pick random first name and random last name (can be from different characters)
  const randomFirstIndex = Math.floor(Math.random() * literaryNames.length);
  const randomLastIndex = Math.floor(Math.random() * literaryNames.length);

  const firstName = literaryNames[randomFirstIndex].first_name;
  const lastName = literaryNames[randomLastIndex].last_name;

  const baseName = `${firstName} ${lastName}`;

  // Check if base name is unique
  const { data: existingUser } = await supabase
    .from('users')
    .select('nickname')
    .eq('nickname', baseName)
    .single();

  if (!existingUser) {
    return baseName;
  }

  // If not unique, append a number
  let suffix = 1;
  let candidateName = `${baseName}${suffix}`;

  while (true) {
    const { data: collision } = await supabase
      .from('users')
      .select('nickname')
      .eq('nickname', candidateName)
      .single();

    if (!collision) {
      return candidateName;
    }

    suffix++;
    candidateName = `${baseName}${suffix}`;
  }
}

/**
 * Checks if a nickname is unique in the database
 * @param nickname The nickname to check
 * @returns true if available, false if taken
 */
export async function isNicknameAvailable(nickname: string): Promise<boolean> {
  const supabase = createClient();

  const { data } = await supabase
    .from('users')
    .select('nickname')
    .eq('nickname', nickname)
    .single();

  return !data;
}

/**
 * Simple profanity filter
 * @param text The text to check
 * @returns true if clean, false if contains profanity
 */
export function isProfanityFree(text: string): boolean {
  const profanityList = [
    'fuck', 'shit', 'ass', 'bitch', 'damn', 'hell', 'crap',
    'piss', 'dick', 'cock', 'pussy', 'fag', 'slut', 'whore',
    'bastard', 'douche', 'nigger', 'nigga', 'retard'
  ];

  const lowerText = text.toLowerCase();

  for (const word of profanityList) {
    if (lowerText.includes(word)) {
      return false;
    }
  }

  return true;
}

/**
 * Validates a nickname
 * @param nickname The nickname to validate
 * @returns Object with isValid boolean and error message if invalid
 */
export function validateNickname(nickname: string): { isValid: boolean; error?: string } {
  if (!nickname || nickname.trim().length === 0) {
    return { isValid: false, error: 'Nickname cannot be empty' };
  }

  if (nickname.length > 30) {
    return { isValid: false, error: 'Nickname must be 30 characters or less' };
  }

  if (!/^[a-zA-Z0-9_\- ]+$/.test(nickname)) {
    return { isValid: false, error: 'Nickname can only contain letters, numbers, spaces, hyphens, and underscores' };
  }

  if (!isProfanityFree(nickname)) {
    return { isValid: false, error: 'Nickname contains inappropriate language' };
  }

  return { isValid: true };
}
