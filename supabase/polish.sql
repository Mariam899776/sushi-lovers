update public.restaurant_settings set
  address = '12 Road 9, Maadi, Cairo, Egypt',
  map_query = 'Road 9, Maadi, Cairo Governorate, Egypt',
  opening_hours = '[{"day":"Saturday – Thursday","hours":"1:00 PM – 1:00 AM"},{"day":"Friday","hours":"2:00 PM – 2:00 AM"}]'::jsonb,
  delivery_zones = '[{"name":"Maadi","fee":25},{"name":"Downtown","fee":35},{"name":"Zamalek","fee":40},{"name":"Mohandessin","fee":40},{"name":"Nasr City","fee":40},{"name":"Heliopolis","fee":45},{"name":"New Cairo","fee":50},{"name":"Sheikh Zayed","fee":60},{"name":"6th of October","fee":65},{"name":"Al Rehab","fee":65}]'::jsonb,
  announcement = 'Free delivery on orders over EGP 500 · Fresh fish delivered daily · Open until 1 AM',
  updated_at = now()
where id = 1;
