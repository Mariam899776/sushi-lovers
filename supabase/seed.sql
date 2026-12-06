-- Sushi Lovers — demo catalogue
delete from public.order_status_events;
delete from public.order_items;
delete from public.orders;
delete from public.reviews;
delete from public.menu_item_options;
delete from public.menu_item_images;
delete from public.favorites;
delete from public.menu_items;
delete from public.categories;
delete from public.coupons;

insert into public.categories (name, slug, description, image_url, position) values
 ('Sushi Rolls','sushi-rolls','Maki and uramaki rolled to order, rice seasoned with red vinegar.','https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=1200&q=80',1),
 ('Nigiri & Sashimi','nigiri-sashimi','Hand-pressed nigiri and clean-cut sashimi from the daily fish delivery.','https://images.unsplash.com/photo-1563612116625-3012372fccce?w=1200&q=80',2),
 ('Japanese Specialties','japanese-specialties','Ramen, udon and hot plates from the kitchen side of the counter.','https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=1200&q=80',3),
 ('Combos & Platters','combos-platters','Chef-built boxes and platters for two, four, or the whole table.','https://images.unsplash.com/photo-1629684782790-385ed5adb497?w=1200&q=80',4),
 ('Drinks','drinks','Tea, soft drinks and Japanese pours.','https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=1200&q=80',5),
 ('Desserts','desserts','Mochi, cheesecake and matcha to close the meal.','https://images.unsplash.com/photo-1629984164142-21c2039de926?w=1200&q=80',6);

insert into public.menu_items (category_id, name, slug, description, price, image_url, ingredients, allergens, calories, spice_level, is_featured, is_popular, is_new, rating, review_count, prep_time, position)
select c.id, v.name, v.slug, v.description, v.price, v.image, v.ingredients::text[], v.allergens::text[], v.calories, v.spice, v.featured, v.popular, v.new, v.rating, v.reviews, v.prep, v.pos
from (values
 ('sushi-rolls','California Roll','california-roll','Crab stick, avocado and cucumber wrapped in rice and tobiko. The roll that started it all.','https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=1200&q=80',195,'{"Sushi rice","Nori","Crab stick","Avocado","Cucumber","Tobiko","Rice vinegar"}','{"Fish","Shellfish","Egg","Soy","Sesame"}',320,0,true,true,false,4.8,64,15,1),
 ('sushi-rolls','Philadelphia Roll','philadelphia-roll','Cold-smoked salmon, cream cheese and cucumber, finished with chives.','https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=1200&q=80',215,'{"Sushi rice","Nori","Salmon","Cream cheese","Cucumber","Chives"}','{"Fish","Dairy","Sesame"}',360,0,false,true,false,4.7,51,15,2),
 ('sushi-rolls','Salmon Roll','salmon-roll','Salmon and avocado, sesame on the outside. Simple, clean, always right.','https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=1200&q=80',205,'{"Sushi rice","Nori","Salmon","Avocado","Sesame"}','{"Fish","Sesame"}',300,0,false,true,false,4.8,73,15,3),
 ('sushi-rolls','Tuna Roll','tuna-roll','Akami tuna with scallion, wrapped tight.','https://images.unsplash.com/photo-1617196035154-1e7e6e28b0db?w=1200&q=80',210,'{"Sushi rice","Nori","Tuna","Scallion"}','{"Fish","Soy"}',290,0,false,false,false,4.6,38,15,4),
 ('sushi-rolls','Dragon Roll','dragon-roll','Grilled eel and cucumber under a layer of avocado, glazed with unagi sauce.','https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200&q=80',265,'{"Sushi rice","Nori","Eel","Cucumber","Avocado","Unagi sauce","Tobiko"}','{"Fish","Soy","Sesame"}',420,0,true,true,false,4.9,88,18,5),
 ('sushi-rolls','Rainbow Roll','rainbow-roll','Crab and avocado inside, salmon, tuna and prawn laid over the top.','https://images.unsplash.com/photo-1553621042-f6e147245754?w=1200&q=80',285,'{"Sushi rice","Nori","Crab","Avocado","Salmon","Tuna","Prawn"}','{"Fish","Shellfish","Sesame"}',390,0,true,false,false,4.8,45,18,6),
 ('sushi-rolls','Spicy Tuna Roll','spicy-tuna-roll','Chopped tuna with chilli mayo and scallion. Warm heat, no apology.','https://images.unsplash.com/photo-1615361200141-f45040f367be?w=1200&q=80',225,'{"Sushi rice","Nori","Tuna","Spicy mayo","Chilli","Scallion"}','{"Fish","Egg","Soy"}',340,2,false,true,false,4.7,57,15,7),
 ('sushi-rolls','Crispy Salmon Roll','crispy-salmon-roll','Salmon, tempura flakes and spicy mayo for crunch.','https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=1200&q=80',235,'{"Sushi rice","Nori","Salmon","Tempura flakes","Spicy mayo","Tobiko"}','{"Fish","Egg","Gluten","Soy"}',380,1,false,false,true,4.6,22,18,8),
 ('nigiri-sashimi','Salmon Nigiri','salmon-nigiri','Two pieces of salmon over hand-pressed rice, brushed with nikiri.','https://images.unsplash.com/photo-1615361200098-9e630ec29b4e?w=1200&q=80',95,'{"Sushi rice","Salmon","Nikiri soy"}','{"Fish","Soy"}',140,0,false,true,false,4.9,92,8,1),
 ('nigiri-sashimi','Tuna Nigiri','tuna-nigiri','Two pieces of akami tuna, cut against the grain.','https://images.unsplash.com/photo-1615361200141-f45040f367be?w=1200&q=80',105,'{"Sushi rice","Tuna","Nikiri soy"}','{"Fish","Soy"}',130,0,false,true,false,4.8,61,8,2),
 ('nigiri-sashimi','Shrimp Nigiri','shrimp-nigiri','Two pieces of poached prawn, sweet and firm.','https://images.unsplash.com/photo-1563612116625-3012372fccce?w=1200&q=80',100,'{"Sushi rice","Prawn","Nikiri soy"}','{"Shellfish","Soy"}',120,0,false,false,false,4.7,34,8,3),
 ('nigiri-sashimi','Salmon Sashimi','salmon-sashimi','Five slices of salmon, nothing else in the way.','https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=1200&q=80',175,'{"Salmon","Daikon","Shiso"}','{"Fish"}',180,0,true,false,false,4.9,47,8,4),
 ('nigiri-sashimi','Tuna Sashimi','tuna-sashimi','Five slices of tuna, cut thick enough to taste.','https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=1200&q=80',190,'{"Tuna","Daikon","Shiso"}','{"Fish"}',170,0,false,false,false,4.8,29,8,5),
 ('japanese-specialties','Tonkotsu Ramen','tonkotsu-ramen','Pork bone broth cooked 18 hours, chashu, soft egg, bamboo and scallion.','https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=1200&q=80',240,'{"Ramen noodles","Pork broth","Chashu","Soft egg","Bamboo shoot","Scallion","Nori"}','{"Gluten","Egg","Soy"}',680,1,true,true,false,4.8,76,20,1),
 ('japanese-specialties','Udon Noodles','udon-noodles','Thick wheat noodles in a light dashi broth with prawn tempura.','https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=1200&q=80',210,'{"Udon","Dashi","Prawn tempura","Scallion","Shichimi"}','{"Gluten","Shellfish","Fish","Soy"}',560,0,false,false,false,4.6,31,20,2),
 ('japanese-specialties','Japanese Fried Rice','japanese-fried-rice','Day-old rice, egg, spring onion and a little soy. Wok-charred.','https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=1200&q=80',175,'{"Rice","Egg","Spring onion","Soy","Carrot"}','{"Egg","Soy","Gluten"}',520,0,false,true,false,4.7,48,15,3),
 ('japanese-specialties','Gyoza','gyoza','Six pan-fried pork dumplings with ponzu dip.','https://images.unsplash.com/photo-1604498149220-bfb7c7cfd19b?w=1200&q=80',150,'{"Wheat wrapper","Pork","Cabbage","Ginger","Garlic","Ponzu"}','{"Gluten","Soy"}',380,0,false,true,false,4.8,55,15,4),
 ('japanese-specialties','Tempura Platter','tempura-platter','Prawn and seasonal vegetable tempura with tentsuyu.','https://images.unsplash.com/photo-1623341214825-9f4f963727da?w=1200&q=80',195,'{"Prawn","Sweet potato","Courgette","Tempura batter","Tentsuyu"}','{"Shellfish","Gluten","Egg"}',440,0,false,false,false,4.7,26,18,5),
 ('japanese-specialties','Edamame','edamame','Steamed soy beans with sea salt. The right way to start.','https://images.unsplash.com/photo-1618889482923-38250401a84e?w=1200&q=80',85,'{"Edamame","Sea salt"}','{"Soy"}',190,0,false,false,false,4.6,40,6,6),
 ('combos-platters','Small Sushi Box','small-sushi-box','16 pieces: California, salmon roll, salmon nigiri and edamame. For one hungry person.','https://images.unsplash.com/photo-1629684782790-385ed5adb497?w=1200&q=80',480,'{"16 pieces of assorted sushi","Edamame","Ginger","Wasabi"}','{"Fish","Shellfish","Soy","Sesame","Egg"}',900,0,true,true,false,4.8,52,25,1),
 ('combos-platters','Medium Sushi Box','medium-sushi-box','28 pieces across rolls, nigiri and sashimi. Built for two.','https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=1200&q=80',780,'{"28 pieces of assorted sushi","Ginger","Wasabi","Soy"}','{"Fish","Shellfish","Soy","Sesame"}',1500,0,true,true,false,4.9,44,30,2),
 ('combos-platters','Family Sushi Platter','family-sushi-platter','48 pieces, four rolls, twelve nigiri and sashimi, with two sides.','https://images.unsplash.com/photo-1553621042-f6e147245754?w=1200&q=80',1250,'{"48 pieces of assorted sushi","Gyoza","Edamame","Ginger","Wasabi"}','{"Fish","Shellfish","Soy","Sesame","Gluten","Egg"}',2600,0,false,true,false,4.8,33,35,3),
 ('combos-platters','Premium Combo','premium-combo','32 pieces of the chef''s selection: toro, eel, scallop and seasonal fish.','https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200&q=80',1450,'{"32 pieces of chef selection","Toro","Eel","Scallop","Seasonal fish","Miso soup"}','{"Fish","Shellfish","Soy","Sesame"}',1900,0,true,false,false,5.0,19,35,4),
 ('combos-platters','Party Platter','party-platter','80 pieces on a lacquered board, with sauces and sides. Feeds six to eight.','https://images.unsplash.com/photo-1563612116625-3012372fccce?w=1200&q=80',2200,'{"80 pieces of assorted sushi","Four rolls","Nigiri","Sashimi","Sides","Sauces"}','{"Fish","Shellfish","Soy","Sesame","Gluten"}',4200,0,false,false,true,4.9,12,45,5),
 ('drinks','Japanese Green Tea','japanese-green-tea','Sencha, brewed at 80°C. Pot for one.','https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=1200&q=80',55,'{"Sencha leaves","Water"}','{}',5,0,false,false,false,4.7,21,5,1),
 ('drinks','Soft Drinks','soft-drinks','Pepsi, 7Up or Mirinda. Chilled.','https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1200&q=80',40,'{"Carbonated soft drink"}','{}',140,0,false,false,false,4.4,18,3,2),
 ('drinks','Fresh Orange Juice','fresh-orange-juice','Squeezed to order, no sugar added.','https://images.unsplash.com/photo-1551024601-bec78aea704b?w=1200&q=80',65,'{"Oranges"}','{}',120,0,false,false,false,4.6,15,5,3),
 ('drinks','Ramune Japanese Soda','ramune-japanese-soda','The marble bottle. Original flavour.','https://images.unsplash.com/photo-1558326567-98ae2405596b?w=1200&q=80',75,'{"Ramune soda"}','{}',110,0,false,false,true,4.5,9,3,4),
 ('desserts','Mochi Selection','mochi-selection','Three pieces: matcha, black sesame and strawberry.','https://images.unsplash.com/photo-1629984164142-21c2039de926?w=1200&q=80',120,'{"Glutinous rice","Matcha","Black sesame","Strawberry","Sugar"}','{}',260,0,true,true,false,4.8,36,5,1),
 ('desserts','Japanese Cheesecake','japanese-cheesecake','Cotton-soft, jiggly, barely sweet. Slice with whipped cream.','https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=1200&q=80',135,'{"Cream cheese","Egg","Flour","Sugar","Lemon"}','{"Dairy","Egg","Gluten"}',320,0,false,false,false,4.7,24,5,2),
 ('desserts','Matcha Ice Cream','matcha-ice-cream','Two scoops of stone-ground matcha ice cream.','https://images.unsplash.com/photo-1635355347994-b79177b77e5c?w=1200&q=80',95,'{"Milk","Cream","Matcha","Sugar"}','{"Dairy"}',240,0,false,false,false,4.6,28,5,3)
) as v(cat, name, slug, description, image, price, ingredients, allergens, calories, spice, featured, popular, new, rating, reviews, prep, pos)
join public.categories c on c.slug = v.cat;

-- options: rolls get size + spice + extras + add-ons
insert into public.menu_item_options (menu_item_id, group_name, option_name, price_delta, is_default, position)
select mi.id, o.g, o.n, o.d, o.def, o.p
from public.menu_items mi
join public.categories c on c.id = mi.category_id
join (values
  ('sushi-rolls','Size','Regular',0,true,1),
  ('sushi-rolls','Size','Large (10 pcs)',60,false,2),
  ('combos-platters','Portion','As listed',0,true,1),
  ('combos-platters','Portion','Add 8 pieces',180,false,2),
  ('drinks','Size','Regular',0,true,1),
  ('drinks','Size','Large',15,false,2),
  ('desserts','Portion','As listed',0,true,1),
  ('desserts','Portion','Extra scoop',40,false,2)
) as o(cat, g, n, d, def, p) on o.cat = c.slug;

insert into public.menu_item_options (menu_item_id, group_name, option_name, price_delta, is_default, position)
select mi.id, o.g, o.n, o.d, o.def, o.p
from public.menu_items mi
join public.categories c on c.id = mi.category_id
join (values
  ('sushi-rolls','Spice Level','Mild',0,true,1),
  ('sushi-rolls','Spice Level','Medium',0,false,2),
  ('sushi-rolls','Spice Level','Hot',0,false,3),
  ('sushi-rolls','Spice Level','Extra hot',0,false,4),
  ('japanese-specialties','Spice Level','Mild',0,true,1),
  ('japanese-specialties','Spice Level','Medium',0,false,2),
  ('japanese-specialties','Spice Level','Hot',0,false,3)
) as o(cat, g, n, d, def, p) on o.cat = c.slug;

insert into public.menu_item_options (menu_item_id, group_name, option_name, price_delta, is_default, position)
select mi.id, o.g, o.n, o.d, o.def, o.p
from public.menu_items mi
join public.categories c on c.id = mi.category_id
join (values
  ('sushi-rolls','Extra Sauce','Spicy mayo',15,false,1),
  ('sushi-rolls','Extra Sauce','Unagi sauce',20,false,2),
  ('sushi-rolls','Extra Sauce','Ponzu',12,false,3),
  ('sushi-rolls','Extra Sauce','Extra soy',10,false,4),
  ('nigiri-sashimi','Extra Sauce','Extra soy',10,false,1),
  ('nigiri-sashimi','Extra Sauce','Ponzu',12,false,2),
  ('japanese-specialties','Extra Sauce','Chilli oil',15,false,1),
  ('japanese-specialties','Extra Sauce','Extra broth',20,false,2),
  ('combos-platters','Extra Sauce','Spicy mayo',15,false,1),
  ('combos-platters','Extra Sauce','Unagi sauce',20,false,2),
  ('combos-platters','Extra Sauce','Extra soy',10,false,3)
) as o(cat, g, n, d, def, p) on o.cat = c.slug;

insert into public.menu_item_options (menu_item_id, group_name, option_name, price_delta, is_default, position)
select mi.id, o.g, o.n, o.d, o.def, o.p
from public.menu_items mi
join public.categories c on c.id = mi.category_id
join (values
  ('sushi-rolls','Add-ons','Avocado',25,false,1),
  ('sushi-rolls','Add-ons','Tobiko',30,false,2),
  ('sushi-rolls','Add-ons','Tempura flakes',20,false,3),
  ('sushi-rolls','Add-ons','Extra ginger',10,false,4),
  ('sushi-rolls','Add-ons','Wasabi',8,false,5),
  ('nigiri-sashimi','Add-ons','Extra ginger',10,false,1),
  ('nigiri-sashimi','Add-ons','Wasabi',8,false,2),
  ('japanese-specialties','Add-ons','Soft egg',25,false,1),
  ('japanese-specialties','Add-ons','Extra noodles',30,false,2),
  ('combos-platters','Add-ons','Extra ginger',10,false,1),
  ('combos-platters','Add-ons','Wasabi',8,false,2)
) as o(cat, g, n, d, def, p) on o.cat = c.slug;

insert into public.coupons (code, description, type, value, min_order, max_discount, expires_at, usage_limit, is_active) values
 ('WELCOME10','10% off your first order','percent',10,300,100, now() + interval '90 days', null, true),
 ('SUSHI50','50 EGP off orders over 600','fixed',50,600,null, now() + interval '60 days', 200, true),
 ('NIGIRI15','15% off, maximum 150 EGP','percent',15,500,150, now() + interval '30 days', 100, true);

insert into public.restaurant_settings (id, name, tagline, phone, email, address, map_query, opening_hours, delivery_fee, free_delivery_threshold, min_order, prep_time, delivery_zones, payment_cod, payment_card, announcement, instagram, facebook, whatsapp)
values (1, 'Sushi Lovers', 'Discover the Art of Sushi', '+20 100 123 4567', 'hello@sushilovers.eg',
 '12 Road 9, Maadi, Cairo, Egypt', 'Road 9, Maadi, Cairo, Egypt',
 '[{"day":"Saturday – Thursday","hours":"12:00 PM – 12:00 AM"},{"day":"Friday","hours":"1:00 PM – 1:00 AM"}]'::jsonb,
 35, 500, 150, 35,
 '[{"name":"Maadi","fee":25},{"name":"Zamalek","fee":35},{"name":"Nasr City","fee":40},{"name":"New Cairo","fee":45},{"name":"6th of October","fee":50}]'::jsonb,
 true, false, 'Free delivery on orders over EGP 500 · Fresh fish delivered daily',
 'https://instagram.com', 'https://facebook.com', '+201001234567')
on conflict (id) do update set name = excluded.name, phone = excluded.phone, email = excluded.email,
  address = excluded.address, map_query = excluded.map_query, opening_hours = excluded.opening_hours,
  delivery_fee = excluded.delivery_fee, free_delivery_threshold = excluded.free_delivery_threshold,
  min_order = excluded.min_order, prep_time = excluded.prep_time, delivery_zones = excluded.delivery_zones,
  payment_cod = excluded.payment_cod, payment_card = excluded.payment_card, announcement = excluded.announcement,
  instagram = excluded.instagram, facebook = excluded.facebook, whatsapp = excluded.whatsapp, updated_at = now();

insert into public.reviews (menu_item_id, author_name, rating, comment, is_published, created_at)
select mi.id, r.author, r.rating, r.comment, true, now() - (r.days || ' days')::interval
from (values
 ('dragon-roll','Nour H.',5,'The dragon roll is the best I have had in Cairo. The eel was warm and the avocado cold, exactly right.',12),
 ('dragon-roll','Omar S.',5,'Ordered for a birthday. Arrived on time and still cold.',5),
 ('california-roll','Salma K.',4,'Classic and generous. Wish the tobiko was a little more.',20),
 ('tonkotsu-ramen','Youssef A.',5,'Broth tastes like it took a day. The egg was perfect.',8),
 ('tonkotsu-ramen','Mariam T.',4,'Rich and salty in the good way. Portion is big.',15),
 ('salmon-nigiri','Karim E.',5,'Fish was cold, rice was warm. That is the whole test and they passed.',3),
 ('medium-sushi-box','Laila M.',5,'We ordered the medium box for two and could not finish it. Great value.',9),
 ('medium-sushi-box','Hassan R.',4,'Everything fresh, packaging is beautiful.',18),
 ('spicy-tuna-roll','Dina F.',5,'Actually spicy. Finally.',6),
 ('mochi-selection','Nada B.',5,'The black sesame mochi is unreal.',11),
 ('japanese-cheesecake','Ahmed Z.',4,'Light and jiggly, not too sweet.',14),
 ('gyoza','Rania M.',5,'Crispy bottoms, juicy filling. Ordered twice in one week.',4),
 ('premium-combo','Sherif A.',5,'Pricey but worth it for the toro alone.',22),
 ('edamame','Mona L.',4,'Simple and done right.',26)
) as r(slug, author, rating, comment, days)
join public.menu_items mi on mi.slug = r.slug;

update public.menu_items mi set rating = round(sub.avg_rating::numeric, 1), review_count = sub.cnt
from (select menu_item_id, avg(rating) as avg_rating, count(*) as cnt from public.reviews group by menu_item_id) sub
where mi.id = sub.menu_item_id;

-- demo order history so the dashboard has something real to show
do $$
declare
  v_order uuid; v_number text; v_sub numeric; v_del numeric; v_total numeric; v_day int;
  v_item record; v_qty int; v_i int; v_status text; v_names text[] := array['Nour H.','Omar S.','Salma K.','Youssef A.','Laila M.','Karim E.','Dina F.','Sherif A.'];
  v_phones text[] := array['+201001112223','+201002223334','+201003334445','+201004445556','+201005556667','+201006667778','+201007778889','+201008889990'];
begin
  for v_day in 0..13 loop
    for v_i in 1..(2 + (v_day % 3)) loop
      v_sub := 0; v_del := 35;
      v_number := 'SL-DEMO-' || lpad((v_day * 10 + v_i)::text, 4, '0');
      insert into public.orders (order_number, customer_name, phone, address, zone, subtotal, delivery_fee, discount, total,
        payment_method, payment_status, status, estimated_minutes, created_at, updated_at)
      values (v_number, v_names[1 + ((v_day + v_i) % 8)], v_phones[1 + ((v_day + v_i) % 8)],
        jsonb_build_object('street', '12 Road 9', 'area', 'Maadi', 'city', 'Cairo'),
        'Maadi', 0, 35, 0, 0, 'cod', 'unpaid',
        case when v_day = 0 and v_i = 1 then 'received'
             when v_day = 0 and v_i = 2 then 'preparing'
             when v_day = 0 and v_i = 3 then 'out_for_delivery'
             else 'delivered' end,
        50, now() - (v_day || ' days')::interval - (v_i || ' hours')::interval,
        now() - (v_day || ' days')::interval)
      returning id into v_order;

      for v_item in select id, name, price, image_url from public.menu_items order by random() limit 2 loop
        v_qty := 1 + (v_i % 2);
        insert into public.order_items (order_id, menu_item_id, name, image_url, unit_price, quantity, options, line_total)
        values (v_order, v_item.id, v_item.name, v_item.image_url, v_item.price, v_qty, '[]'::jsonb, v_item.price * v_qty);
        v_sub := v_sub + v_item.price * v_qty;
      end loop;

      if v_sub >= 500 then v_del := 0; end if;
      v_total := v_sub + v_del;
      update public.orders set subtotal = v_sub, delivery_fee = v_del, total = v_total where id = v_order;

      insert into public.order_status_events (order_id, status, note, created_at)
      values (v_order, 'received', 'Order placed by the customer.', now() - (v_day || ' days')::interval - (v_i || ' hours')::interval);
      if v_day > 0 or v_i > 1 then
        insert into public.order_status_events (order_id, status, note, created_at)
        values (v_order, 'confirmed', 'Confirmed by the kitchen.', now() - (v_day || ' days')::interval - ((v_i || ' hours')::interval) + interval '4 minutes');
        insert into public.order_status_events (order_id, status, note, created_at)
        values (v_order, 'preparing', 'In the kitchen.', now() - (v_day || ' days')::interval - ((v_i || ' hours')::interval) + interval '10 minutes');
      end if;
      if v_day > 0 then
        insert into public.order_status_events (order_id, status, note, created_at)
        values (v_order, 'out_for_delivery', 'With the courier.', now() - (v_day || ' days')::interval - ((v_i || ' hours')::interval) + interval '30 minutes');
        insert into public.order_status_events (order_id, status, note, created_at)
        values (v_order, 'delivered', 'Delivered to the customer.', now() - (v_day || ' days')::interval - ((v_i || ' hours')::interval) + interval '55 minutes');
      end if;
    end loop;
  end loop;
end $$;
