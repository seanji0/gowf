import { supabase } from '../lib/supabaseClient.js';

export const DIFFICULTY_LABELS = {
  1: { label: 'Easygoing', emoji: '\u{1F7E2}' },
  2: { label: 'Relaxed', emoji: '\u{1F7E2}' },
  3: { label: 'Moderate', emoji: '\u{1F7E1}' },
  4: { label: 'Challenging', emoji: '\u{1F7E0}' },
  5: { label: 'Tough', emoji: '\u{1F534}' },
};

function mapCourse(row) {
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    holes: row.holes,
    par: row.par,
    difficulty: row.difficulty,
    difficultyTags: row.difficulty_tags ?? [],
    priceTier: row.price_tier,
    beginnerFriendly: row.beginner_friendly,
    bookingUrl: row.booking_url,
  };
}

export async function getCourses() {
  const { data, error } = await supabase.from('courses').select('*').order('name');
  if (error) {
    console.error('getCourses failed', error);
    return [];
  }
  return data.map(mapCourse);
}

export const GOLF_FORMATS = [
  { value: 'stroke', label: 'Stroke Play', description: 'Traditional — lowest total score wins' },
  { value: 'match', label: 'Match Play', description: 'Hole-by-hole competition' },
  { value: 'scramble', label: 'Scramble', description: 'Best shot from the group each time' },
  { value: 'bestball', label: 'Best Ball', description: 'Each player plays their own ball, best score counts' },
  { value: 'shamble', label: 'Shamble', description: 'Best drive, then individual play' },
  { value: 'skins', label: 'Skins', description: 'Win the hole, win the skin' },
  { value: 'casual', label: 'Just for Fun', description: 'No scoring, just vibes' },
];

export const THEMES = [
  { value: 'classic', label: 'Classic Green', gradient: 'linear-gradient(135deg, #0d4a2e 0%, #1a6b42 30%, #2d8f5e 60%, #43b97c 100%)' },
  { value: 'sunset', label: 'Sunset Round', gradient: 'linear-gradient(135deg, #ff6b35 0%, #f7c948 30%, #2d8f5e 70%, #0d4a2e 100%)' },
  { value: 'dawn', label: 'Dawn Patrol', gradient: 'linear-gradient(135deg, #1a1a3e 0%, #2d4a3e 40%, #2d8f5e 80%, #90ee90 100%)' },
  { value: 'links', label: 'Links Course', gradient: 'linear-gradient(135deg, #0b3d2e 0%, #1b6b4a 50%, #87ceeb 100%)' },
  { value: 'autumn', label: 'Fall Golf', gradient: 'linear-gradient(135deg, #2c1810 0%, #4a3728 30%, #2d8f5e 70%, #43b97c 100%)' },
  { value: 'tropical', label: 'Tropical Tee', gradient: 'linear-gradient(135deg, #1a3a2a 0%, #2d6b4a 40%, #f4a460 100%)' },
];
