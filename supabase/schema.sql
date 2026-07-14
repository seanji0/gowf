-- Gowf schema
-- Run this in the Supabase SQL editor for a new project.
-- No auth yet: anyone with a round's link can read/write it, matching the
-- current no-login model. Lock these policies down once real auth exists.

create extension if not exists "pgcrypto";

create table courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  holes int not null default 18,
  par int not null default 72,
  -- 1 = easygoing, 5 = tough. Beginner-facing alternative to slope/rating.
  difficulty smallint check (difficulty between 1 and 5),
  difficulty_tags text[] not null default '{}',
  -- 1 = $, 4 = $$$$
  price_tier smallint check (price_tier between 1 and 4),
  beginner_friendly boolean not null default false,
  booking_url text,
  created_at timestamptz not null default now()
);

create table rounds (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  course_id uuid references courses(id) on delete set null,
  course_name text not null,
  course_location text,
  date date not null,
  tee_time time not null,
  max_players int not null default 4,
  cost_per_person numeric not null default 0,
  format text not null default 'stroke',
  theme text not null default 'classic',
  description text,
  host_name text not null,
  host_venmo text,
  allow_waitlist boolean not null default true,
  created_at timestamptz not null default now()
);

create table guests (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references rounds(id) on delete cascade,
  name text not null,
  handicap text,
  status text not null default 'going' check (status in ('going', 'maybe', 'cant_go')),
  paid boolean not null default false,
  joined_at timestamptz not null default now()
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references rounds(id) on delete cascade,
  name text not null,
  text text not null,
  created_at timestamptz not null default now()
);

create index guests_round_id_idx on guests(round_id);
create index comments_round_id_idx on comments(round_id);
create index rounds_date_idx on rounds(date);

-- RLS: open read/write via the anon key, same trust level as the old
-- localStorage version (the round link itself is the access control).
alter table courses enable row level security;
alter table rounds enable row level security;
alter table guests enable row level security;
alter table comments enable row level security;

create policy "courses are publicly readable" on courses
  for select using (true);

create policy "rounds are publicly readable" on rounds
  for select using (true);
create policy "anyone can create a round" on rounds
  for insert with check (true);
create policy "anyone can update a round" on rounds
  for update using (true);
create policy "anyone can delete a round" on rounds
  for delete using (true);

create policy "guests are publicly readable" on guests
  for select using (true);
create policy "anyone can rsvp" on guests
  for insert with check (true);
create policy "anyone can update an rsvp" on guests
  for update using (true);
create policy "anyone can remove an rsvp" on guests
  for delete using (true);

create policy "comments are publicly readable" on comments
  for select using (true);
create policy "anyone can comment" on comments
  for insert with check (true);

-- Seed data: the original placeholder "dream course" list, now with
-- beginner-facing difficulty ratings instead of slope/rating.
-- Swap this for a real regional directory before shipping.
insert into courses (name, location, holes, par, difficulty, difficulty_tags, price_tier, beginner_friendly, booking_url) values
  ('Pebble Beach Golf Links', 'Pebble Beach, CA', 18, 72, 5, '{ocean wind,fast greens,tight fairways}', 4, false, 'https://www.pebblebeach.com/golf/pebble-beach-golf-links/'),
  ('Augusta National Golf Club', 'Augusta, GA', 18, 72, 5, '{undulating greens,tree-lined fairways}', 4, false, null),
  ('Torrey Pines (South)', 'La Jolla, CA', 18, 72, 4, '{coastal wind,long course}', 3, false, 'https://www.sandiego.gov/park-and-recreation/golf/torreypines'),
  ('Bandon Dunes', 'Bandon, OR', 18, 72, 4, '{wind,links-style,firm fairways}', 4, false, 'https://bandondunesgolf.com'),
  ('Bethpage Black', 'Farmingdale, NY', 18, 71, 5, '{notoriously hard,narrow fairways,deep rough}', 2, false, 'https://parks.ny.gov/golf-courses/23/details.aspx'),
  ('Pinehurst No. 2', 'Pinehurst, NC', 18, 72, 4, '{domed greens,strategic}', 3, false, 'https://www.pinehurst.com'),
  ('TPC Sawgrass', 'Ponte Vedra Beach, FL', 18, 72, 4, '{island green,water hazards}', 4, false, 'https://tpc.com/sawgrass/'),
  ('Whistling Straits', 'Haven, WI', 18, 72, 5, '{bunkers,wind,walking only}', 4, false, 'https://www.destinationkohler.com/golf/whistling-straits'),
  ('Chambers Bay', 'University Place, WA', 18, 72, 4, '{fescue rough,elevation changes}', 3, false, 'https://www.chambersbaygolf.com'),
  ('Kiawah Island (Ocean)', 'Kiawah Island, SC', 18, 72, 5, '{ocean wind,long}', 4, false, 'https://kiawahresort.com/golf/ocean-course/'),
  ('The Olympic Club', 'San Francisco, CA', 18, 71, 4, '{sloped fairways,tight}', 3, false, null),
  ('Erin Hills', 'Erin, WI', 18, 72, 4, '{wide but long,fescue rough}', 3, false, 'https://erinhills.com');
