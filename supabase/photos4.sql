-- photography pass 4: the party platter card showed a ramen set, not an 80 piece platter
update public.menu_items set image_url = '/img/menu/party-platter.jpg' where slug = 'party-platter';

-- gyoza photo is the folded dumplings before they hit the pan, so the copy stops claiming the pan
update public.menu_items
   set description = 'Six pork and cabbage dumplings, folded by hand, with ponzu dip.'
 where slug = 'gyoza';
