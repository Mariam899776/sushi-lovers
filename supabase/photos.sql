-- dish photography: one source (Unsplash), matched to what the dish actually is
update public.menu_items set image_url = v.url from (values
 ('California Roll',      'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=1200&q=80'),
 ('Crispy Salmon Roll',   'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200&q=80'),
 ('Dragon Roll',          'https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=1200&q=80'),
 ('Philadelphia Roll',    'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1200&q=80'),
 ('Rainbow Roll',         'https://images.unsplash.com/photo-1617196035154-1e7e6e28b0db?w=1200&q=80'),
 ('Salmon Roll',          'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=1200&q=80&fit=crop&crop=bottom'),
 ('Spicy Tuna Roll',      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200&q=80&fit=crop&crop=top'),
 ('Tuna Roll',            'https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=1200&q=80&fit=crop&crop=bottom'),
 ('Salmon Nigiri',        'https://images.unsplash.com/photo-1615361200098-9e630ec29b4e?w=1200&q=80'),
 ('Tuna Nigiri',          'https://images.unsplash.com/photo-1615361200141-f45040f367be?w=1200&q=80'),
 ('Shrimp Nigiri',        'https://images.unsplash.com/photo-1615361200098-9e630ec29b4e?w=1200&q=80&fit=crop&crop=bottom'),
 ('Salmon Sashimi',       'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=1200&q=80'),
 ('Tuna Sashimi',         'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=1200&q=80&fit=crop&crop=bottom'),
 ('Tonkotsu Ramen',       'https://images.unsplash.com/photo-1638866281450-3933540af86a?w=1200&q=80'),
 ('Udon Noodles',         'https://images.unsplash.com/photo-1623341214825-9f4f963727da?w=1200&q=80'),
 ('Japanese Fried Rice',  'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=1200&q=80'),
 ('Gyoza',                'https://images.unsplash.com/photo-1604498149220-bfb7c7cfd19b?w=1200&q=80'),
 ('Tempura Platter',      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=1200&q=80&fit=crop&crop=top'),
 ('Edamame',              'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=1200&q=80'),
 ('Small Sushi Box',      'https://images.unsplash.com/photo-1629684782790-385ed5adb497?w=1200&q=80'),
 ('Medium Sushi Box',     'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=1200&q=80'),
 ('Family Sushi Platter', 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=1200&q=80'),
 ('Premium Combo',        'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=1200&q=80'),
 ('Party Platter',        'https://images.unsplash.com/photo-1602273660127-a0000560a4c1?w=1200&q=80'),
 ('Japanese Green Tea',   'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=1200&q=80'),
 ('Soft Drinks',          'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=1200&q=80'),
 ('Fresh Orange Juice',   'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=1200&q=80'),
 ('Ramune Japanese Soda', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=1200&q=80'),
 ('Mochi Selection',      'https://images.unsplash.com/photo-1629984164142-21c2039de926?w=1200&q=80'),
 ('Japanese Cheesecake',  'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=1200&q=80'),
 ('Matcha Ice Cream',     'https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=1200&q=80')
) as v(name, url) where public.menu_items.name = v.name;

update public.categories set image_url = v.url from (values
 ('Sushi Rolls',          'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=1200&q=80'),
 ('Nigiri & Sashimi',     'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=1200&q=80'),
 ('Japanese Specialties', 'https://images.unsplash.com/photo-1638866281450-3933540af86a?w=1200&q=80'),
 ('Combos & Platters',    'https://images.unsplash.com/photo-1629684782790-385ed5adb497?w=1200&q=80'),
 ('Drinks',               'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=1200&q=80'),
 ('Desserts',             'https://images.unsplash.com/photo-1629984164142-21c2039de926?w=1200&q=80')
) as v(name, url) where public.categories.name = v.name;
