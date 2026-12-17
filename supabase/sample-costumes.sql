-- The Tutu Shop: copy the six sample costumes into Supabase.
-- Run this once in Supabase > SQL Editor, after setup.sql.
-- Until you upload photos to Storage > costume-photos > <slug>/, the site keeps
-- showing the placeholder photos that come with the website.
-- Costumes that already exist (same slug) are left unchanged.

insert into public.costumes (slug, name, category, price, description, fabric, sizes, featured, sort_order)
values
  ('swan-lake-white-tutu', 'Swan Lake White Tutu', 'tutus', 389.00, 'A classical platter tutu in ivory tulle with a hand-beaded bodice and feather accents, made for Odette''s Act II entrance.', 'Stretch satin bodice, 12 layers of stiff nylon tulle, glass beads', '{XS,S,M,L}', true, 10),
  ('sugar-plum-fairy-tutu', 'Sugar Plum Fairy Tutu', 'tutus', 425.00, 'A rose-pink platter tutu with a velvet bodice, iridescent sequins and a jewelled headpiece for the Nutcracker''s grand pas de deux.', 'Velvet bodice, layered nylon tulle, sequin appliqué', '{XS,S,M,L}', true, 20),
  ('giselle-romantic-tutu', 'Giselle Romantic Tutu', 'tutus', 295.00, 'A calf-length romantic tutu in soft white tulle with a fitted bodice and puff sleeves, for the Wilis of Act II.', 'Cotton-blend bodice, soft bridal tulle skirt', '{XS,S,M,L}', true, 30),
  ('black-velvet-leotard', 'Black Velvet Leotard', 'leotards', 68.00, 'A long-sleeve velvet leotard with a low back and mesh insert, for class, rehearsal and contemporary pieces.', 'Stretch velvet, power mesh', '{XS,S,M,L}', false, 40),
  ('kitri-don-quixote-dress', 'Kitri Don Quixote Dress', 'character', 245.00, 'A red and black Spanish-style dress with a ruffled skirt and lace trim, cut to move for Kitri''s Act I variation.', 'Stretch satin, chiffon ruffles, cotton lace', '{XS,S,M,L}', false, 50),
  ('little-snowflake-tutu', 'Little Snowflake Tutu', 'kids', 89.00, 'A children''s pull-on tutu in pale blue and silver with a glitter bodice, made for first recitals and the Snow scene.', 'Spandex bodice with glitter print, soft tulle skirt', '{XS,S,M,L}', false, 60)
on conflict (slug) do nothing;
