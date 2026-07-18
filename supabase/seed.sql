-- ============================================================================
-- Yumi's Cake Shop — sample seed data
-- Run after schema.sql. Safe to re-run (uses ON CONFLICT DO NOTHING on slugs).
-- ============================================================================

insert into public.categories (name, slug, description, sort_order) values
  ('Celebration Cakes', 'celebration-cakes', 'Custom-designed cakes for birthdays, weddings, and milestones.', 1),
  ('Cupcakes', 'cupcakes', 'Hand-piped cupcakes in classic and seasonal flavors.', 2),
  ('Pastries', 'pastries', 'Flaky, buttery pastries baked fresh daily.', 3),
  ('Whole Cakes', 'whole-cakes', 'Everyday whole cakes by the slice or whole.', 4)
on conflict (slug) do nothing;

insert into public.products (category_id, name, slug, description, price, is_featured, is_active, image_url)
select c.id, p.name, p.slug, p.description, p.price, p.is_featured, true, p.image_url
from (values
  ('celebration-cakes', 'Rose Gold Elegance', 'rose-gold-elegance', 'Vanilla chiffon layered with silky buttercream, finished with hand-piped rosettes.', 2450.00, true, 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=800&q=80&auto=format&fit=crop'),
  ('celebration-cakes', 'Midnight Chocolate Drip', 'midnight-chocolate-drip', 'Rich dark chocolate cake with a glossy ganache drip and gold leaf accents.', 2650.00, true, 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800&q=80&auto=format&fit=crop'),
  ('celebration-cakes', 'Lavender Dream', 'lavender-dream', 'Lavender-infused sponge with honey buttercream and edible florals.', 2800.00, false, 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=800&q=80&auto=format&fit=crop'),
  ('cupcakes', 'Classic Velvet Dozen', 'classic-velvet-dozen', 'A dozen red velvet cupcakes with cream cheese frosting.', 720.00, true, 'https://images.unsplash.com/photo-1603532648955-039310d9ed75?w=800&q=80&auto=format&fit=crop'),
  ('cupcakes', 'Salted Caramel Cupcakes', 'salted-caramel-cupcakes', 'Brown butter cupcakes topped with salted caramel swiss meringue.', 780.00, false, 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=800&q=80&auto=format&fit=crop'),
  ('pastries', 'Butter Croissant', 'butter-croissant', 'Laminated 36-hour proofed croissant, baked to order.', 130.00, false, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=80&auto=format&fit=crop'),
  ('pastries', 'Ube Cheese Pandesal', 'ube-cheese-pandesal', 'Soft pandesal swirled with ube and filled with cheese.', 95.00, true, 'https://images.unsplash.com/photo-1534432182912-63863115e106?w=800&q=80&auto=format&fit=crop'),
  ('whole-cakes', 'Purple Yam Dream Cake', 'purple-yam-dream-cake', 'Ube chiffon cake with macapuno buttercream — a shop signature.', 1450.00, true, 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=800&q=80&auto=format&fit=crop'),
  ('whole-cakes', 'Classic Mango Cake', 'classic-mango-cake', 'Chiffon layers with fresh mango cream and graham crumble.', 1350.00, false, 'https://images.unsplash.com/photo-1602351447937-745cb720612f?w=800&q=80&auto=format&fit=crop')
) as p(cat_slug, name, slug, description, price, is_featured, image_url)
join public.categories c on c.slug = p.cat_slug
on conflict (slug) do update set image_url = excluded.image_url;

create unique index if not exists gallery_image_url_key on public.gallery (image_url);

insert into public.gallery (image_url, caption, category, sort_order) values
  ('https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?w=800&q=80&auto=format&fit=crop', 'Fresh from the oven', 'cakes', 1),
  ('https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=800&q=80&auto=format&fit=crop', 'Custom cake detailing', 'cakes', 2),
  ('https://images.unsplash.com/photo-1649773288716-4640be330759?w=800&q=80&auto=format&fit=crop', 'Hand-piped icing', 'process', 3),
  ('https://images.unsplash.com/photo-1712150183533-faf7c5c0efcd?w=800&q=80&auto=format&fit=crop', 'Finishing touches', 'process', 4),
  ('https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&q=80&auto=format&fit=crop', 'Fresh cupcakes ready to go', 'cupcakes', 5)
on conflict (image_url) do update set caption = excluded.caption, category = excluded.category, sort_order = excluded.sort_order;

-- lets the insert below upsert by name instead of duplicating rows on re-run
create unique index if not exists testimonials_customer_name_key on public.testimonials (customer_name);

insert into public.testimonials (customer_name, rating, message, is_published, avatar_url) values
  ('Andrea Villanueva', 5, 'The Rose Gold Elegance cake was the centerpiece of my wedding — stunning and even better tasting than it looked.', true, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80&auto=format&fit=crop'),
  ('Marco Dizon', 5, 'Ordered the Midnight Chocolate Drip for my dad''s birthday. Everyone asked where we got it!', true, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop'),
  ('Katrina Reyes', 5, 'Yumi''s cupcakes are our go-to for office celebrations. Always fresh, always beautiful.', true, 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80&auto=format&fit=crop'),
  ('Paolo Santos', 4, 'Great flavors and very accommodating with custom requests for our anniversary cake.', true, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80&auto=format&fit=crop')
on conflict (customer_name) do update set
  rating = excluded.rating, message = excluded.message, is_published = excluded.is_published, avatar_url = excluded.avatar_url;

insert into public.faqs (question, answer, sort_order, is_published) values
  ('How far in advance should I order a custom cake?', 'We recommend booking custom celebration cakes at least 5-7 days in advance, especially for weekends and holidays.', 1, true),
  ('Do you offer delivery?', 'Yes, we deliver within Paranaque and nearby cities. Delivery fees vary by distance and are calculated at checkout or confirmed via our contact form.', 2, true),
  ('Can you accommodate dietary restrictions?', 'We offer eggless and reduced-sugar options for most cakes. Let us know your requirements when placing your order.', 3, true),
  ('What payment methods do you accept?', 'We accept cash on pickup/delivery, bank transfer, and GCash. A 50% deposit is required for custom orders.', 4, true),
  ('Do you do cake tastings?', 'Yes! Tastings are available by appointment for orders above ₱5,000. Message us to schedule one.', 5, true)
on conflict do nothing;
