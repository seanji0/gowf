import { supabase } from '../lib/supabaseClient.js';

const ROUND_SELECT = '*, guests(*), comments(*)';
const USER_KEY = 'gowf_user';

function mapRound(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    courseId: row.course_id,
    courseName: row.course_name,
    courseLocation: row.course_location,
    date: row.date,
    teeTime: row.tee_time?.slice(0, 5) ?? row.tee_time,
    maxPlayers: row.max_players,
    costPerPerson: Number(row.cost_per_person),
    format: row.format,
    theme: row.theme,
    description: row.description,
    hostName: row.host_name,
    hostVenmo: row.host_venmo,
    allowWaitlist: row.allow_waitlist,
    createdAt: row.created_at,
    guests: (row.guests ?? []).map(mapGuest),
    comments: (row.comments ?? []).map(mapComment),
  };
}

function mapGuest(row) {
  return {
    id: row.id,
    name: row.name,
    handicap: row.handicap ?? '',
    status: row.status,
    paid: row.paid,
    joinedAt: row.joined_at,
  };
}

function mapComment(row) {
  return {
    id: row.id,
    name: row.name,
    text: row.text,
    createdAt: row.created_at,
  };
}

export async function getRounds() {
  const { data, error } = await supabase
    .from('rounds')
    .select(ROUND_SELECT)
    .order('date', { ascending: true });
  if (error) {
    console.error('getRounds failed', error);
    return [];
  }
  return data.map(mapRound);
}

export async function getRound(id) {
  const { data, error } = await supabase
    .from('rounds')
    .select(ROUND_SELECT)
    .eq('id', id)
    .order('joined_at', { foreignTable: 'guests', ascending: true })
    .order('created_at', { foreignTable: 'comments', ascending: true })
    .maybeSingle();
  if (error) {
    console.error('getRound failed', error);
    return null;
  }
  return mapRound(data);
}

export async function createRound(roundData) {
  const { data, error } = await supabase
    .from('rounds')
    .insert({
      title: roundData.title,
      course_id: roundData.courseId ?? null,
      course_name: roundData.courseName,
      course_location: roundData.courseLocation || null,
      date: roundData.date,
      tee_time: roundData.teeTime,
      max_players: roundData.maxPlayers,
      cost_per_person: roundData.costPerPerson,
      format: roundData.format,
      theme: roundData.theme,
      description: roundData.description || null,
      host_name: roundData.hostName,
      host_venmo: roundData.hostVenmo || null,
      allow_waitlist: roundData.allowWaitlist,
    })
    .select(ROUND_SELECT)
    .single();
  if (error) {
    console.error('createRound failed', error);
    return null;
  }
  return mapRound(data);
}

export async function deleteRound(id) {
  const { error } = await supabase.from('rounds').delete().eq('id', id);
  if (error) console.error('deleteRound failed', error);
  return !error;
}

export async function addGuest(roundId, guest) {
  if (guest.id) {
    const { error } = await supabase
      .from('guests')
      .update({
        name: guest.name,
        handicap: guest.handicap || null,
        status: guest.status,
        ...('paid' in guest ? { paid: guest.paid } : {}),
      })
      .eq('id', guest.id);
    if (error) {
      console.error('addGuest (update) failed', error);
      return null;
    }
  } else {
    const { error } = await supabase.from('guests').insert({
      round_id: roundId,
      name: guest.name,
      handicap: guest.handicap || null,
      status: guest.status,
      paid: guest.paid ?? false,
    });
    if (error) {
      console.error('addGuest (insert) failed', error);
      return null;
    }
  }
  return getRound(roundId);
}

export async function removeGuest(roundId, guestId) {
  const { error } = await supabase.from('guests').delete().eq('id', guestId);
  if (error) {
    console.error('removeGuest failed', error);
    return null;
  }
  return getRound(roundId);
}

export async function markGuestPaid(roundId, guestId) {
  const { error } = await supabase.from('guests').update({ paid: true }).eq('id', guestId);
  if (error) {
    console.error('markGuestPaid failed', error);
    return null;
  }
  return getRound(roundId);
}

export async function addComment(roundId, comment) {
  const { error } = await supabase.from('comments').insert({
    round_id: roundId,
    name: comment.name,
    text: comment.text,
  });
  if (error) {
    console.error('addComment failed', error);
    return null;
  }
  return getRound(roundId);
}

// Local-only: just prefills "your name" on this device, not shared state.
export function getUser() {
  try {
    const data = localStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}
