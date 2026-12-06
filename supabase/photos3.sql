-- photography pass 3: three cards where the photo was right but the words did not match it
-- (found in the rendered page, card by card, after pass 2)

-- the photo is wok-fried wheat noodles, not rice
update public.menu_items
   set name = 'Yakisoba',
       slug = 'yakisoba',
       description = 'Wok-fried wheat noodles with cabbage, spring onion and a little soy.',
       ingredients = '{"Wheat noodles","Cabbage","Spring onion","Carrot","Soy"}',
       allergens = '{"Gluten","Soy"}',
       calories = 520
 where slug = 'japanese-fried-rice';

-- the photo is a baked cheesecake with a blueberry compote, not a japanese cotton cheesecake
update public.menu_items
   set name = 'Blueberry Cheesecake',
       slug = 'blueberry-cheesecake',
       description = 'Baked vanilla cheesecake, barely sweet, under a blueberry compote.',
       ingredients = '{"Cream cheese","Egg","Flour","Sugar","Vanilla","Blueberry"}'
 where slug = 'japanese-cheesecake';

-- the photo is a cola can in ice; the old copy named a different brand
update public.menu_items
   set description = 'Cola, lemon-lime or orange, served ice cold.',
       ingredients = '{"Carbonated soft drink"}'
 where slug = 'soft-drinks';
