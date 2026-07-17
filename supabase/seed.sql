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

insert into public.products (category_id, name, slug, description, price, is_featured, is_active)
select c.id, p.name, p.slug, p.description, p.price, p.is_featured, true
from (values
  ('celebration-cakes', 'Rose Gold Elegance', 'rose-gold-elegance', 'Vanilla chiffon layered with silky buttercream, finished with hand-piped rosettes.', 2450.00, true),
  ('celebration-cakes', 'Midnight Chocolate Drip', 'midnight-chocolate-drip', 'Rich dark chocolate cake with a glossy ganache drip and gold leaf accents.', 2650.00, true),
  ('celebration-cakes', 'Lavender Dream', 'lavender-dream', 'Lavender-infused sponge with honey buttercream and edible florals.', 2800.00, false),
  ('cupcakes', 'Classic Velvet Dozen', 'classic-velvet-dozen', 'A dozen red velvet cupcakes with cream cheese frosting.', 720.00, true),
  ('cupcakes', 'Salted Caramel Cupcakes', 'salted-caramel-cupcakes', 'Brown butter cupcakes topped with salted caramel swiss meringue.', 780.00, false),
  ('pastries', 'Butter Croissant', 'butter-croissant', 'Laminated 36-hour proofed croissant, baked to order.', 130.00, false),
  ('pastries', 'Ube Cheese Pandesal', 'ube-cheese-pandesal', 'Soft pandesal swirled with ube and filled with cheese.', 95.00, true),
  ('whole-cakes', 'Purple Yam Dream Cake', 'purple-yam-dream-cake', 'Ube chiffon cake with macapuno buttercream — a shop signature.', 1450.00, true),
  ('whole-cakes', 'Classic Mango Cake', 'classic-mango-cake', 'Chiffon layers with fresh mango cream and graham crumble.', 1350.00, false)
) as p(cat_slug, name, slug, description, price, is_featured)
join public.categories c on c.slug = p.cat_slug
on conflict (slug) do nothing;

insert into public.testimonials (customer_name, rating, message, is_published) values
  ('Andrea Villanueva', 5, 'The Rose Gold Elegance cake was the centerpiece of my wedding — stunning and even better tasting than it looked.', true),
  ('Marco Dizon', 5, 'Ordered the Midnight Chocolate Drip for my dad''s birthday. Everyone asked where we got it!', true),
  ('Katrina Reyes', 5, 'Yumi''s cupcakes are our go-to for office celebrations. Always fresh, always beautiful.', true),
  ('Paolo Santos', 4, 'Great flavors and very accommodating with custom requests for our anniversary cake.', true)
on conflict do nothing;

insert into public.faqs (question, answer, sort_order, is_published) values
  ('How far in advance should I order a custom cake?', 'We recommend booking custom celebration cakes at least 5-7 days in advance, especially for weekends and holidays.', 1, true),
  ('Do you offer delivery?', 'Yes, we deliver within Paranaque and nearby cities. Delivery fees vary by distance and are calculated at checkout or confirmed via our contact form.', 2, true),
  ('Can you accommodate dietary restrictions?', 'We offer eggless and reduced-sugar options for most cakes. Let us know your requirements when placing your order.', 3, true),
  ('What payment methods do you accept?', 'We accept cash on pickup/delivery, bank transfer, and GCash. A 50% deposit is required for custom orders.', 4, true),
  ('Do you do cake tastings?', 'Yes! Tastings are available by appointment for orders above ₱5,000. Message us to schedule one.', 5, true)
on conflict do nothing;
