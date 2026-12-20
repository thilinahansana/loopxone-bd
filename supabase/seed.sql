-- ════════════════════════════════════════════════════════════════════
--  Placeholder content. Every row is marked is_placeholder = true and
--  every text says "[Placeholder]" so nothing here can be mistaken for a
--  real memory or message. Replace through the admin dashboard.
--
--  Safe to re-run: uses ON CONFLICT DO NOTHING.
--  Never seeds public wishes: placeholder wishes must never look real.
-- ════════════════════════════════════════════════════════════════════

-- Love letter sections
insert into public.private_letter (section_key, heading, body, sort_order, is_placeholder) values
  ('opening',  'My Love,',                     '[Placeholder] Your opening birthday words go here.', 1, true),
  ('meaning',  'What you mean to me',          '[Placeholder] Write how much she means to you.', 2, true),
  ('special',  'Why you are so special',       '[Placeholder] Write why she is special.', 3, true),
  ('memories', 'The memories we share',        '[Placeholder] Write about memories you share. Only real ones.', 4, true),
  ('promises', 'My promises for our future',   '[Placeholder] Write your promises for the future.', 5, true),
  ('closing',  null,                           'Forever grateful that I have you.', 6, false)
on conflict (section_key) do nothing;

-- 365 reasons: exactly one row per number, cycling through the 8 categories.
insert into public.love_reasons (number, category, reason, is_placeholder)
select
  n,
  (array['her_smile', 'her_personality', 'her_kindness', 'our_memories',
         'her_little_habits', 'things_i_admire', 'our_future', 'cannot_explain'])[((n - 1) % 8) + 1],
  format('[Placeholder] Reason #%s, waiting for your words.', n),
  true
from generate_series(1, 365) as n
on conflict (number) do nothing;

-- Memory timeline placeholders (no images until you upload real ones)
insert into public.private_memories (title, description, memory_date, is_milestone, is_placeholder, sort_order)
select * from (values
  ('[Placeholder] The day we met',     '[Placeholder] Describe this memory.', null::date, true,  true, 1),
  ('[Placeholder] Our first adventure', '[Placeholder] Describe this memory.', null::date, false, true, 2),
  ('[Placeholder] A moment I treasure', '[Placeholder] Describe this memory.', null::date, true,  true, 3)
) as v(title, description, memory_date, is_milestone, is_placeholder, sort_order)
where not exists (select 1 from public.private_memories);

-- Treasure hunt stages (answers are configured later from the admin dashboard)
insert into public.treasure_stages (stage_number, title, clue, hint, reward_message, is_placeholder) values
  (1, 'A special date',       '[Placeholder] A clue about a special date.',                 '[Placeholder] Hint', '[Placeholder] Reward message', true),
  (2, 'A favourite memory',   '[Placeholder] A clue about a favourite memory.',             '[Placeholder] Hint', '[Placeholder] Reward message', true),
  (3, 'Something meaningful', '[Placeholder] A clue about something meaningful between us.', '[Placeholder] Hint', '[Placeholder] Reward message', true),
  (4, 'The final clue',       '[Placeholder] The final clue that unlocks the mystery gifts.', '[Placeholder] Hint', '[Placeholder] Reward message', true)
on conflict (stage_number) do nothing;

-- Mystery gifts
insert into public.mystery_gifts (gift_number, title, teaser, message, unlock_requirement, is_placeholder) values
  (1, 'A Special Memory',      'Open me first',          '[Placeholder] A special memory.',            'none',              true),
  (2, 'A Love Message',        'Words from my heart',    '[Placeholder] A personal love message.',     'none',              true),
  (3, 'A Promise',             'For our future',         '[Placeholder] A future promise.',            'treasure_complete', true),
  (4, 'The Biggest Surprise',  'Save me for last',       '[Placeholder] The biggest real-world surprise.', 'treasure_complete', true)
on conflict (gift_number) do nothing;

-- Private final birthday message (is_public = false: never readable with the anon key)
insert into public.site_settings (key, value, is_public) values
  ('final_birthday_message', '{"text": "[Placeholder] Your final birthday message for the finale."}'::jsonb, false)
on conflict (key) do nothing;
