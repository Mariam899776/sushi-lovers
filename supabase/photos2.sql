-- photography pass 2: self-hosted dish images (public/img/menu), checked card by card
-- every photo below was looked at against its dish name and description before being used.

-- 1. two dishes whose photos could not be matched honestly, so the menu was tightened.
--    spicy tuna roll -> the only good photo is a plain vegetable maki, so the dish now says what it is
update public.menu_items
   set name = 'Vegetable Maki',
       slug = 'vegetable-maki',
       description = 'Cucumber, avocado and pickled radish, rolled in rice and nori. Light and clean.',
       ingredients = '{"Sushi rice","Nori","Cucumber","Avocado","Pickled radish","Sesame"}',
       allergens = '{"Sesame"}',
       calories = 260,
       spice_level = 0,
       is_popular = false
 where slug = 'spicy-tuna-roll';

--    the ramune photo is a lime and mint soda, so the drink is named for what is in the glass
update public.menu_items
   set name = 'Lime & Mint Soda',
       slug = 'lime-mint-soda',
       description = 'Fresh lime, mint and soda over ice.',
       ingredients = '{"Lime","Mint","Soda water","Ice"}',
       calories = 90
 where slug = 'ramune-japanese-soda';

--    the tuna roll and shrimp nigiri had no photo of their own (they were borrowing other dishes')
delete from public.menu_items where slug in ('tuna-roll', 'shrimp-nigiri');

-- 2. dish photos, all served from the repo so the page does not depend on other people's CDNs
update public.menu_items set image_url = v.url from (values
 ('Philadelphia Roll',    '/img/menu/philadelphia-roll.jpg'),
 ('Salmon Roll',          '/img/menu/salmon-roll.jpg'),
 ('Vegetable Maki',       '/img/menu/vegetable-maki.jpg'),
 ('Salmon Sashimi',       '/img/menu/salmon-sashimi.jpg'),
 ('Tuna Sashimi',         '/img/menu/tuna-sashimi.jpg'),
 ('Udon Noodles',         '/img/menu/udon-noodles.jpg'),
 ('Tempura Platter',      '/img/menu/tempura-platter.jpg'),
 ('Gyoza',                '/img/menu/gyoza.jpg'),
 ('Edamame',              '/img/menu/edamame.jpg'),
 ('Small Sushi Box',      '/img/menu/small-sushi-box.jpg'),
 ('Matcha Ice Cream',     '/img/menu/matcha-ice-cream.jpg'),
 ('Japanese Green Tea',   '/img/menu/japanese-green-tea.jpg'),
 ('Lime & Mint Soda',     '/img/menu/lime-mint-soda.jpg')
) as v(name, url) where public.menu_items.name = v.name;

-- 3. category headers use the same photography
update public.categories set image_url = v.url from (values
 ('sushi-rolls',          '/img/menu/philadelphia-roll.jpg'),
 ('nigiri-sashimi',       '/img/menu/salmon-sashimi.jpg'),
 ('japanese-specialties', '/img/menu/udon-noodles.jpg'),
 ('combos-platters',      '/img/menu/small-sushi-box.jpg'),
 ('drinks',               '/img/menu/japanese-green-tea.jpg'),
 ('desserts',             '/img/menu/matcha-ice-cream.jpg')
) as v(slug, url) where public.categories.slug = v.slug;

-- 4. keep the rolls and nigiri in reading order after the two removals
update public.menu_items mi set position = s.pos
from (values
 ('california-roll',1), ('philadelphia-roll',2), ('salmon-roll',3), ('dragon-roll',4),
 ('rainbow-roll',5), ('vegetable-maki',6), ('crispy-salmon-roll',7)
) as s(slug, pos)
where mi.slug = s.slug;

update public.menu_items mi set position = s.pos
from (values
 ('salmon-nigiri',1), ('tuna-nigiri',2), ('salmon-sashimi',3), ('tuna-sashimi',4)
) as s(slug, pos)
where mi.slug = s.slug;
