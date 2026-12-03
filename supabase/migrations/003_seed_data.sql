-- ============================================================================
-- YOGESWAR PHOTOGRAPHY STUDIO — 003: DEFAULT SETTINGS & 12 SERVICES SEED DATA
-- Run this third in Supabase SQL Editor. Safe to re-run (idempotent).
-- ============================================================================

INSERT INTO public.studio_settings (
  id, studio_name, tagline, tagline_hi, phone, whatsapp_number, email,
  address, address_hi, instagram_url, youtube_url, facebook_url,
  upi_id, upi_payee_name, upi_qr_url, advance_percentage
) VALUES (
  1,
  'YOGESWAR PHOTOGRAPHY STUDIO',
  'Capturing Moments, Creating Memories.',
  'पलों को संजोना, यादें बनाना।',
  '+91 98765 43210',
  '919876543210',
  'contact@yogeswarphotography.com',
  'MG Road, Main Market, Pune, Maharashtra 411001',
  'एमजी रोड, मेन मार्केट, पुणे, महाराष्ट्र 411001',
  'https://instagram.com',
  'https://youtube.com',
  'https://facebook.com',
  'yogeswarstudio@upi',
  'Yogeswar Photography Studio',
  '',
  30
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('wedding-photography', 'Wedding Photography', 'विवाह फोटोग्राफी', 'Timeless candid and editorial wedding coverage capturing every ritual, emotion, and celebration.', 'हर रस्म, भावना और उत्सव को संजोने वाली शाही और कैंडिड विवाह फोटोग्राफी।', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80', 1, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Wedding', 'सिल्वर वेडिंग', 45000, '1 Day', 'Essential single-day wedding coverage.', 'एक दिन की संपूर्ण विवाह कवरेज।', '["1 Candid + 1 Traditional Photographer", "300+ Color-Graded Photos", "Online Private Gallery", "1 Standard Printed Album (30 Sheets)"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'wedding-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Wedding', 'गोल्ड वेडिंग', 85000, '2 Days', 'Full wedding + Haldi/Mehendi photography.', 'विवाह और हल्दी/मेहंदी की प्रीमियम कवरेज।', '["2 Candid + 1 Traditional Photographer", "600+ Edited High-Res Photos", "Luxury Canvera Album (45 Sheets)", "Private Cloud Gallery + Pen Drive", "Same-Day Preview (25 Photos)"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'wedding-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Wedding', 'रॉयल वेडिंग', 145000, '3 Days', 'Complete luxury destination & grand wedding suite.', 'भव्य और डेस्टिनेशन वेडिंग का संपूर्ण रॉयल पैकेज।', '["3 Candid + 2 Traditional Photographers", "1000+ Retouched Editorial Photos", "2 Luxury Metallic Albums (60 Sheets)", "4K Highlight Reel + Drone Shots", "Dedicated Private Client Portal"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'wedding-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('pre-wedding-photography', 'Pre-Wedding Photography', 'प्री-वेडिंग फोटोग्राफी', 'Romantic outdoor and destination couple shoots crafted with magazine-grade lighting and direction.', 'रोमांटिक आउटडोर और डेस्टिनेशन कपल शूट, शानदार लाइटिंग और सिनेमैटिक स्टाइल के साथ।', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80', 2, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Pre-Wedding', 'सिल्वर प्री-वेडिंग', 18000, 'Half Day (4 Hrs)', 'Single iconic location couple shoot.', 'एक प्रमुख लोकेशन पर कपल शूट।', '["1 Senior Photographer", "60 Edited High-Res Photos", "2 Outfit Changes", "Private Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'pre-wedding-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Pre-Wedding', 'गोल्ड प्री-वेडिंग', 35000, 'Full Day (8 Hrs)', 'Multi-location shoot with cinematic teaser.', 'मल्टी-लोकेशन शूट और सिनेमैटिक टीज़र।', '["1 Photographer + 1 Cinematographer", "120 Retouched Photos", "2-Minute Save-the-Date Teaser", "4 Outfit Changes", "Printed Coffee Table Book"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'pre-wedding-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Pre-Wedding', 'रॉयल प्री-वेडिंग', 65000, '2 Days Destination', 'Full destination experience with aerial drone.', '2 दिन का डेस्टिनेशन शूट और ड्रोन कवरेज।', '["2 Photographers + Cinematographer + Drone", "200+ Magazine-Style Photos", "4K Cinematic Pre-Wedding Film (5 Min)", "Unlimited Outfit Changes", "Luxury Layflat Album + Private Portal"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'pre-wedding-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('birthday-photography', 'Birthday Photography', 'जन्मदिन फोटोग्राफी', 'Vibrant, joyful birthday photography for milestone celebrations, kids parties, and private gatherings.', 'बच्चों की पार्टी और यादगार जन्मदिन समारोह के लिए जीवंत और सुंदर फोटोग्राफी।', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80', 3, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Birthday', 'सिल्वर बर्थडे', 8500, '3 Hours', 'Intimate birthday celebration coverage.', 'घरेलू और निजी जन्मदिन समारोह कवरेज।', '["1 Photographer", "120 Edited Photos", "Cake-Cutting & Family Portraits", "Private Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'birthday-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Birthday', 'गोल्ड बर्थडे', 16000, '5 Hours', 'Complete party photography + highlight reel.', 'पूरी पार्टी की फोटोग्राफी और हाइलाइट वीडियो।', '["1 Candid + 1 Traditional Photographer", "250+ Edited Photos", "2-Minute Highlight Reel", "20-Sheet Printed Photobook"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'birthday-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Birthday', 'रॉयल बर्थडे', 28000, 'Full Event', 'Grand milestone birthday photo & video team.', 'भव्य जन्मदिन उत्सव के लिए संपूर्ण फोटो व वीडियो टीम।', '["2 Photographers + 1 Videographer", "400+ Retouched Photos", "Full Event HD Video + Instagram Reel", "35-Sheet Premium Album", "Private Client Download Portal"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'birthday-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('engagement-photography', 'Engagement Photography', 'सगाई फोटोग्राफी', 'Elegant ring ceremony and engagement photography capturing families, rituals, and couple portraits.', 'रिंग सेरेमनी, परिवार के मिलन और कपल पोर्ट्रेट्स की शानदार सगाई फोटोग्राफी।', 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1000&q=80', 4, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Engagement', 'सिल्वर सगाई', 15000, '4 Hours', 'Ring ceremony and stage portrait coverage.', 'रिंग सेरेमनी और स्टेज पोर्ट्रेट कवरेज।', '["1 Candid Photographer", "150 Edited Photos", "Ring Exchange Close-Ups", "Private Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'engagement-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Engagement', 'गोल्ड सगाई', 28000, '6 Hours', 'Candid + traditional photo & teaser coverage.', 'कैंडिड और पारंपरिक फोटोग्राफी व टीज़र।', '["1 Candid + 1 Traditional Photographer", "300+ Edited Photos", "25-Sheet Designer Album", "Couple Mini Portrait Session"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'engagement-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Engagement', 'रॉयल सगाई', 48000, 'Full Day', 'Grand engagement photo, cinema & drone suite.', 'भव्य सगाई के लिए फोटो, सिनेमा और ड्रोन पैकेज।', '["2 Photographers + 1 Cinematographer", "500+ Retouched Photos", "4K Engagement Film + Teaser", "40-Sheet Velvet Box Album"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'engagement-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('cinematic-wedding', 'Cinematic Wedding', 'सिनेमैटिक वेडिंग', 'Story-driven 4K wedding filmmaking with cinema lenses, gimbal stabilization, and rich sound design.', 'सिनेमा लेंस, गिम्बल और दमदार साउंड डिज़ाइन के साथ 4K स्टोरी-बेस्ड वेडिंग फिल्म।', 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80', 5, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Cinema', 'सिल्वर सिनेमा', 40000, '1 Day', 'Single-day 4K cinematic highlight film.', 'एक दिन की 4K सिनेमैटिक हाइलाइट फिल्म।', '["1 Lead Cinematographer", "4K Highlight Film (4-5 Mins)", "1 Instagram Teaser (60 Sec)", "Licensed Music & Color Grading"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'cinematic-wedding'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Cinema', 'गोल्ड सिनेमा', 75000, '2 Days', 'Multi-camera cinematic wedding film & audio vows.', 'मल्टी-कैमरा सिनेमैटिक वेडिंग फिल्म और ऑडियो।', '["2 Cinematographers + Audio Recording", "4K Cinematic Trailer (3 Mins)", "Full Wedding Feature Film (25-35 Mins)", "Drone Aerial Establishing Shots", "Private Video Streaming Gallery"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'cinematic-wedding'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Cinema', 'रॉयल सिनेमा', 130000, '3 Days', 'Feature-grade multi-day wedding documentary.', '3 दिन की भव्य सिनेमैटिक वेडिंग डॉक्यूमेंट्री।', '["3 Cinematographers + Drone Pilot", "Same-Day Edit Teaser", "Director''s Cut 4K Film (45-60 Mins)", "Couple & Family Interviews", "Custom Engraved USB + Private Portal"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'cinematic-wedding'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('maternity-photography', 'Maternity Photography', 'मैटरनिटी फोटोग्राफी', 'Graceful, comfortable indoor and outdoor maternity shoots celebrating motherhood with artistic warmth.', 'मातृत्व के सुंदर एहसास को संजोने वाला आरामदायक और कलात्मक मैटरनिटी शूट।', 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1000&q=80', 6, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Maternity', 'सिल्वर मैटरनिटी', 10000, '2 Hours', 'Studio portrait session with soft lighting.', 'सॉफ्ट लाइटिंग के साथ स्टूडियो पोर्ट्रेट सेशन।', '["1 Specialist Photographer", "25 Retouched Fine-Art Photos", "2 Gown/Outfit Changes", "Private Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'maternity-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Maternity', 'गोल्ड मैटरनिटी', 18000, '4 Hours', 'Studio + outdoor golden hour session.', 'स्टूडियो और आउटडोर गोल्डन आवर सेशन।', '["1 Photographer + Lighting Assistant", "50 Retouched Photos", "3 Outfit Changes + Partner Shots", "15-Sheet Keepsake Photobook"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'maternity-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Maternity', 'रॉयल मैटरनिटी', 30000, 'Full Session', 'Luxury styled maternity photo & short reel.', 'लग्ज़री स्टाइल्ड मैटरनिटी फोटो और रील।', '["1 Senior Photographer + Cinematographer", "80+ Fine-Art Retouched Photos", "90-Second Emotional Maternity Reel", "25-Sheet Velvet Album + Framed Print"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'maternity-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('baby-photography', 'Baby Photography', 'बेबी फोटोग्राफी', 'Gentle, safe newborn and baby milestone photography using sanitized props and warm natural setups.', 'नवजात और बच्चों के लिए सुरक्षित, कोमल और प्यारे प्रॉप्स के साथ बेबी फोटोग्राफी।', 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1000&q=80', 7, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Baby', 'सिल्वर बेबी', 9000, '2 Hours', 'Cozy studio newborn or milestone shoot.', 'आरामदायक स्टूडियो बेबी शूट।', '["2 Themed Prop Setups", "25 High-End Retouched Photos", "Sanitized Wraps & Accessories", "Private Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'baby-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Baby', 'गोल्ड बेबी', 16500, '3.5 Hours', 'Multi-theme baby & parents portrait session.', 'मल्टी-थीम बेबी और पेरेंट्स पोर्ट्रेट सेशन।', '["4 Themed Prop Setups + Cake Smash Option", "50 Retouched Photos", "Parents & Sibling Portraits Included", "20-Sheet Baby Story Album"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'baby-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Baby', 'रॉयल बेबी', 27000, 'Half Day', 'Complete luxury newborn/toddler photo + video.', 'लग्ज़री बेबी फोटो और मेमोरी रील पैकेज।', '["5 Custom Setups (Studio or Home)", "80+ Retouched Photos", "2-Minute Baby Memory Video", "30-Sheet Keepsake Album + 2 Wall Frames"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'baby-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('couple-photography', 'Couple Photography', 'कपल फोटोग्राफी', 'Expressive anniversary, lifestyle, and romantic couple portraits tailored to your unique chemistry.', 'एनिवर्सरी, लाइफस्टाइल और रोमांटिक कपल पोर्ट्रेट्स, आपकी खास केमिस्ट्री के अनुसार।', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80', 8, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Couple', 'सिल्वर कपल', 8000, '2 Hours', 'Golden-hour portrait walk at 1 location.', 'एक लोकेशन पर गोल्डन-आवर कपल शूट।', '["1 Photographer", "35 Color-Graded Photos", "1 Location", "Private Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'couple-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Couple', 'गोल्ड कपल', 15000, '4 Hours', 'Editorial lifestyle shoot with 2 locations.', '2 लोकेशन पर एडिटोरियल लाइफस्टाइल शूट।', '["1 Senior Photographer", "75 Retouched Photos", "2 Locations + 2 Outfit Looks", "60-Sec Portrait Reel"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'couple-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Couple', 'रॉयल कपल', 26000, 'Full Day', 'Luxury magazine couple editorial & film.', 'लग्ज़री मैगज़ीन स्टाइल कपल शूट और फिल्म।', '["Photographer + Cinematographer", "130+ Retouched Photos", "3-Min Cinematic Couple Story", "25-Sheet Coffee Table Book"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'couple-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('traditional-photography', 'Traditional Photography', 'पारंपरिक फोटोग्राफी', 'Comprehensive, crystal-clear traditional event documentation ensuring every guest and ritual is captured.', 'हर मेहमान, परिवार और पारंपरिक रस्म की स्पष्ट और संपूर्ण पारंपरिक फोटोग्राफी।', 'https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?auto=format&fit=crop&w=1000&q=80', 9, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Traditional', 'सिल्वर पारंपरिक', 14000, '1 Event (6 Hrs)', 'Single ceremony complete guest & ritual coverage.', 'एक समारोह की संपूर्ण पारंपरिक कवरेज।', '["1 Traditional Photographer", "300+ Color-Corrected Photos", "All Family & Group Portraits", "Private Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'traditional-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Traditional', 'गोल्ड पारंपरिक', 26000, '1 Full Day', 'Full-day traditional photo + HD video coverage.', 'पूरे दिन की पारंपरिक फोटो और एचडी वीडियो।', '["1 Traditional Photo + 1 Traditional Video", "500+ Edited Photos", "Full Traditional Event Video", "30-Sheet Classic Album"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'traditional-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Traditional', 'रॉयल पारंपरिक', 45000, '2 Full Days', 'Two-day grand family ceremonies complete pack.', 'दो दिवसीय भव्य पारिवारिक समारोह पैकेज।', '["2 Traditional Photographers + 1 Videographer", "900+ Edited Photos", "Full HD Multi-Event Video on USB", "50-Sheet Deluxe Karizma Album"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'traditional-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('videography', 'Videography', 'वीडियोग्राफी', 'Crisp 4K event, commercial, and celebration videography with professional audio and editing.', 'प्रोफेशनल ऑडियो और एडिटिंग के साथ क्रिस्प 4K इवेंट और सेलिब्रेशन वीडियोग्राफी।', 'https://images.unsplash.com/photo-1579632652768-6cb9dcf85912?auto=format&fit=crop&w=1000&q=80', 10, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Video', 'सिल्वर वीडियो', 15000, '4 Hours', 'Single-camera 4K event coverage & edit.', 'सिंगल-कैमरा 4K इवेंट कवरेज और एडिटिंग।', '["1 4K Videographer", "Edited Full Video (Up to 30 Mins)", "Clean Wireless Audio Capture", "Private Digital Delivery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'videography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Video', 'गोल्ड वीडियो', 29000, '8 Hours', 'Multi-angle coverage with highlight reel.', 'मल्टी-एंगल कवरेज और हाइलाइट रील।', '["2 4K Cameras + Gimbal Stabilizer", "Full Event Edit + 3-Min Highlight", "Pro Color Grading & Sound Mix", "Online Portal + USB Delivery"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'videography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Video', 'रॉयल वीडियो', 52000, 'Full Production', 'Cinema-grade production with drone & lighting.', 'ड्रोन और प्रो लाइटिंग के साथ सिनेमा प्रोडक्शन।', '["2 Cinema Cameras + Aerial Drone", "Director-Cut Feature + 3 Social Reels", "Studio Lighting Rig & Lapel Mics", "Priority 7-Day Express Delivery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'videography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('drone-photography', 'Drone Photography', 'ड्रोन फोटोग्राफी', 'Breathtaking 4K aerial photos and cinematic flyovers for weddings, venues, estates, and outdoor events.', 'विवाह, वेन्यू और आउटडोर इवेंट्स के लिए शानदार 4K एरियल ड्रोन फोटो और वीडियो।', 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1000&q=80', 11, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Drone', 'सिल्वर ड्रोन', 9500, '2 Hours', 'Quick aerial coverage for venue or baraat.', 'वेन्यू या बारात के लिए क्विक ड्रोन कवरेज।', '["DGCA-Compliant Licensed Pilot", "25 Aerial High-Res Photos", "Raw + Graded 4K Aerial Clips", "Private Online Download"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'drone-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Drone', 'गोल्ड ड्रोन', 18000, 'Half Day (5 Hrs)', 'Extended aerial photography & flyover cinema.', 'हाफ-डे एरियल फोटोग्राफी और फ्लाईओवर वीडियो।', '["4K 60fps Aerial Videography", "50+ Edited Aerial Photos", "2-Minute Edited Aerial Montage", "Multiple Battery Sets Included"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'drone-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Drone', 'रॉयल ड्रोन', 32000, 'Full Day', 'Full-day aerial + FPV dynamic flythroughs.', 'पूरे दिन की ड्रोन और एफपीवी सिनेमैटिक कवरेज।', '["Cinema Drone + FPV Indoor/Outdoor Drone", "100+ Aerial Photos + Full 4K Footage", "Color-Graded Aerial Highlight Film", "Priority Cloud Gallery Delivery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'drone-photography'
ON CONFLICT (service_id, tier) DO NOTHING;

INSERT INTO public.services (slug, name_en, name_hi, description_en, description_hi, cover_image_url, display_order, is_active)
VALUES ('event-photography', 'Event Photography', 'इवेंट फोटोग्राफी', 'Polished coverage for corporate summits, concerts, exhibitions, cultural galas, and private launches.', 'कॉर्पोरेट समिट, कंसर्ट, प्रदर्शनी और भव्य इवेंट्स के लिए प्रोफेशनल फोटोग्राफी।', 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80', 12, TRUE)
ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Silver', 'Silver Event', 'सिल्वर इवेंट', 14000, '4 Hours', 'Focused photography for corporate or social events.', 'कॉर्पोरेट या सोशल इवेंट के लिए फोकस्ड कवरेज।', '["1 Event Photographer", "200+ Edited High-Res Photos", "48-Hour Quick Turnaround", "Private Branded Online Gallery"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'event-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Gold', 'Gold Event', 'गोल्ड इवेंट', 28000, '8 Hours', 'Full-day dual photographer + press highlights.', 'पूरे दिन के लिए 2 फोटोग्राफर और प्रेस हाइलाइट्स।', '["2 Event Photographers", "450+ Retouched Photos", "Same-Day Social Media Pack (30 Photos)", "Stage, Keynote & Networking Coverage"]'::jsonb, TRUE, TRUE
FROM public.services WHERE slug = 'event-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
INSERT INTO public.packages (service_id, tier, name_en, name_hi, price, duration, description_en, description_hi, features, is_popular, is_active)
SELECT id, 'Royal', 'Royal Event', 'रॉयल इवेंट', 55000, 'Full Conference / Gala', 'Complete media team: photo, 4K video & drone.', 'संपूर्ण मीडिया टीम: फोटो, 4K वीडियो और ड्रोन।', '["2 Photographers + 1 4K Videographer", "800+ Edited Photos + 3-Min Aftermovie", "Live Same-Day Media Drops", "Dedicated Private Client Portal"]'::jsonb, FALSE, TRUE
FROM public.services WHERE slug = 'event-photography'
ON CONFLICT (service_id, tier) DO NOTHING;
