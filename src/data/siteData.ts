export interface ServiceItem {
  name: string;
  icon: string;
}

export interface GalleryItem {
  category: 'wedding' | 'pre-wedding' | 'sangeet' | 'haldi' | 'mehendi' | 'reception' | 'portrait';
  chip: string;
  src: string;
  alt: string;
  label: string;
}

export interface ReelItem {
  category: 'wedding' | 'pre-wedding' | 'haldi' | 'sangeet' | 'mehendi' | 'highlights' | 'drone';
  chip: string;
  embedUrl: string;
  thumb: string;
  alt: string;
  title: string;
  likes: string;
  views: string;
}

export interface PackageFeature {
  text: string;
  included: boolean;
}

export interface PackagePlan {
  name: string;
  tagline: string;
  icon: string;
  price: string;
  suffix: string;
  featured?: boolean;
  badgeText?: string;
  ctaText: string;
  ctaIcon: string;
  ctaVariant: 'outline' | 'gold' | 'solid';
  features: PackageFeature[];
}

export interface TestimonialItem {
  quote: string;
  name: string;
  meta: string;
  avatar: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SITE_CONFIG = {
  brandName: 'VIWeds',
  tagline: 'Your Vision, Our Video.',
  phoneDisplay: '+91 98765 43210',
  phoneHref: 'tel:+919876543210',
  whatsappHref: 'https://wa.me/919876543210',
  email: 'hello@viweds.com',
  instagramHandle: '@viweddesign',
  instagramUrl: 'https://www.instagram.com/viweddesign',
  youtubeUrl: 'https://www.youtube.com/@viweds',
  facebookUrl: 'https://www.facebook.com/viweds',
  pinterestUrl: 'https://www.pinterest.com/viweds',
  locationShort: 'Lucknow, UP, India',
  locationFull: 'Uttar Pradesh, India · Pan-India coverage',
};

export const HOME_VIDEO_SERVICES: ServiceItem[] = [
  { name: 'Wedding Film', icon: 'fa-solid fa-clapperboard' },
  { name: 'Pre-Wedding Shoot', icon: 'fa-solid fa-heart' },
  { name: 'Wedding Highlights', icon: 'fa-solid fa-star' },
  { name: 'Wedding Trailer', icon: 'fa-solid fa-film' },
  { name: 'Save The Date', icon: 'fa-regular fa-calendar-check' },
  { name: 'Engagement Film', icon: 'fa-solid fa-ring' },
  { name: 'Baby Shower', icon: 'fa-solid fa-baby' },
  { name: 'Birthday Film', icon: 'fa-solid fa-cake-candles' },
  { name: 'Anniversary Film', icon: 'fa-solid fa-champagne-glasses' },
  { name: 'Drone Coverage', icon: 'fa-solid fa-helicopter' },
  { name: 'Cinematic Reels', icon: 'fa-solid fa-video' },
  { name: 'Same Day Edit', icon: 'fa-solid fa-bolt' },
  { name: 'Instagram Reels', icon: 'fa-brands fa-instagram' },
  { name: 'Photo Slideshow', icon: 'fa-solid fa-images' },
  { name: 'Documentary Style', icon: 'fa-solid fa-microphone' },
  { name: 'Candid Photography', icon: 'fa-solid fa-camera' },
  { name: 'Indoor Shoot', icon: 'fa-solid fa-building' },
  { name: 'Outdoor Shoot', icon: 'fa-solid fa-tree' },
  { name: 'Studio Shoot', icon: 'fa-solid fa-lightbulb' },
  { name: 'Reception Coverage', icon: 'fa-solid fa-martini-glass' },
  { name: 'Mehendi Coverage', icon: 'fa-solid fa-hand-sparkles' },
  { name: 'Haldi Coverage', icon: 'fa-solid fa-sun' },
  { name: 'Sangeet Coverage', icon: 'fa-solid fa-music' },
  { name: 'Vidaai Coverage', icon: 'fa-solid fa-dove' },
  { name: 'Baraat Coverage', icon: 'fa-solid fa-horse' },
  { name: 'Ring Ceremony', icon: 'fa-solid fa-gem' },
  { name: 'Sagan Ceremony', icon: 'fa-solid fa-fire-flame-curved' },
  { name: 'Court Marriage Film', icon: 'fa-solid fa-scroll' },
  { name: 'Short Film', icon: 'fa-solid fa-clapperboard' },
  { name: 'Music Video', icon: 'fa-solid fa-record-vinyl' },
];

export const HOME_CUSTOM_SERVICES: ServiceItem[] = [
  { name: 'Tent Cards', icon: 'fa-solid fa-id-card' },
  { name: 'Thankyou & Welcome Card', icon: 'fa-solid fa-envelope-open' },
  { name: 'Hamper Tags', icon: 'fa-solid fa-gift' },
  { name: 'Wedding Countdown', icon: 'fa-solid fa-hourglass-half' },
  { name: 'Door Danglers', icon: 'fa-solid fa-door-open' },
  { name: 'Journal', icon: 'fa-solid fa-book' },
  { name: 'Parking Tickets', icon: 'fa-solid fa-square-parking' },
  { name: 'Acrylic Cards', icon: 'fa-solid fa-gem' },
  { name: 'Car Stickers', icon: 'fa-solid fa-car' },
  { name: 'Gift Tags', icon: 'fa-solid fa-tag' },
  { name: 'Logo Stickers', icon: 'fa-solid fa-stamp' },
  { name: '3D Invitation', icon: 'fa-solid fa-envelopes-bulk' },
  { name: 'Moving Caricature', icon: 'fa-solid fa-paintbrush' },
  { name: 'Candles', icon: 'fa-solid fa-fire' },
  { name: 'Doodle', icon: 'fa-solid fa-pencil' },
];

export const SERVICES_PAGE_VIDEO: ServiceItem[] = HOME_VIDEO_SERVICES.map((item) => {
  if (item.name === 'Save The Date') return { ...item, name: 'Save The Date Video' };
  if (item.name === 'Baby Shower') return { ...item, name: 'Baby Shower Film' };
  return item;
});

export const SERVICES_PAGE_INVITATION: ServiceItem[] = [
  { name: 'Wedding Invitation Video', icon: 'fa-solid fa-video' },
  { name: 'Digital E-Invite', icon: 'fa-solid fa-mobile-screen' },
  { name: 'Save The Date Card', icon: 'fa-regular fa-calendar-check' },
  { name: 'Wedding Card Printing', icon: 'fa-solid fa-print' },
  { name: 'Premium Invitation Cards', icon: 'fa-solid fa-envelope-open-text' },
  { name: 'Acrylic / Velvet / Box Invites', icon: 'fa-solid fa-box-open' },
  { name: 'Wedding Tags & Labels', icon: 'fa-solid fa-tags' },
  { name: 'Return Gift Tags', icon: 'fa-solid fa-gift' },
  { name: 'RSVP Cards', icon: 'fa-solid fa-circle-check' },
  { name: 'Envelope Designing', icon: 'fa-solid fa-envelope' },
  { name: 'Custom Couple Logo / Monogram', icon: 'fa-solid fa-pen-nib' },
  { name: 'WhatsApp Wedding Invite', icon: 'fa-brands fa-whatsapp' },
  { name: 'Instagram Wedding Reel Invite', icon: 'fa-brands fa-instagram' },
  { name: 'Haldi / Mehndi / Sangeet Invite', icon: 'fa-solid fa-hand-sparkles' },
  { name: 'LED Screen Wedding Invite', icon: 'fa-solid fa-tv' },
  { name: 'QR Code RSVP', icon: 'fa-solid fa-qrcode' },
  { name: 'Thank You Cards', icon: 'fa-solid fa-heart' },
  { name: 'Wedding Stationery Set', icon: 'fa-solid fa-layer-group' },
];

export const SERVICES_PAGE_CUSTOM: ServiceItem[] = HOME_CUSTOM_SERVICES.map((item) => {
  if (item.name === 'Thankyou & Welcome Card') return { ...item, name: 'Thank You & Welcome Card' };
  if (item.name === 'Doodle') return { ...item, name: 'Doodle Art' };
  return item;
});

export const HOME_GALLERY_IMAGES: string[] = [
  'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1600&q=85',
  'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1600&q=85',
  'https://images.unsplash.com/photo-1631194758628-71ec7c35137e?w=1600&q=85',
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=85',
  'https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?w=1600&q=85',
  'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1600&q=85',
  'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1600&q=85',
  'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1600&q=85',
  'https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=85',
];

export const HOME_GALLERY_CARDS = [
  { src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=82', alt: 'Bride' },
  { src: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&q=82', alt: 'Couple' },
  { src: 'https://images.unsplash.com/photo-1631194758628-71ec7c35137e?w=800&q=82', alt: 'Wedding' },
  { src: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=82', alt: 'Wedding' },
  { src: 'https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?w=800&q=82', alt: 'Ceremony' },
  { src: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800&q=82', alt: 'Bride' },
  { src: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=800&q=82', alt: 'Reception' },
  { src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=82', alt: 'Baraat' },
  { src: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=82', alt: 'Pre-wedding' },
];

export const HOME_REELS = [
  { title: 'Aanya & Rohan', likes: '12.4K', thumb: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&q=80', alt: 'Reel 1' },
  { title: 'Sangeet Night', likes: '9.8K', thumb: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80', alt: 'Reel 2' },
  { title: 'Haldi Magic', likes: '18.2K', thumb: 'https://images.unsplash.com/photo-1631194758628-71ec7c35137e?w=600&q=80', alt: 'Reel 3' },
  { title: 'Pre-Wedding', likes: '21.7K', thumb: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80', alt: 'Reel 4' },
  { title: '3D Invitation', likes: '7.1K', thumb: 'https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?w=600&q=80', alt: 'Reel 5' },
  { title: 'Mehendi', likes: '14.5K', thumb: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&q=80', alt: 'Reel 6' },
  { title: 'Reception', likes: '11.3K', thumb: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=600&q=80', alt: 'Reel 7' },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  { category: 'wedding', chip: 'Wedding', src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80', alt: 'The Sacred Vows · Lucknow 2024', label: 'The Sacred Vows' },
  { category: 'pre-wedding', chip: 'Pre-Wedding', src: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&q=80', alt: 'Golden Hour · Udaipur 2024', label: 'Golden Hour' },
  { category: 'haldi', chip: 'Haldi', src: 'https://images.unsplash.com/photo-1631194758628-71ec7c35137e?w=800&q=80', alt: 'The Haldi Glow · Jaipur 2024', label: 'The Haldi Glow' },
  { category: 'portrait', chip: 'Portrait', src: 'https://images.unsplash.com/photo-1594552072238-b8a33785b261?w=800&q=80', alt: 'Bridal Portrait · Lucknow 2025', label: 'Bridal Portrait' },
  { category: 'sangeet', chip: 'Sangeet', src: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80', alt: 'Sangeet Nights · Mumbai 2024', label: 'Sangeet Nights' },
  { category: 'wedding', chip: 'Wedding', src: 'https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?w=800&q=80', alt: 'First Look · Delhi 2025', label: 'First Look' },
  { category: 'reception', chip: 'Reception', src: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800&q=80', alt: 'Reception Evening · Goa 2025', label: 'Reception Evening' },
  { category: 'mehendi', chip: 'Mehendi', src: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=800&q=80', alt: 'Mehendi Mornings · Jaipur 2024', label: 'Mehendi Mornings' },
  { category: 'pre-wedding', chip: 'Pre-Wedding', src: 'https://images.unsplash.com/photo-1620510625142-b45cbb784397?w=800&q=80', alt: 'Desert Dream · Rajasthan 2024', label: 'Desert Dream' },
  { category: 'portrait', chip: 'Portrait', src: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80', alt: 'The Couple · Lucknow 2025', label: 'The Couple' },
  { category: 'wedding', chip: 'Wedding', src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=900&q=80', alt: 'Phera Moments · Varanasi 2024', label: 'Phera Moments' },
  { category: 'reception', chip: 'Reception', src: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=900&q=80', alt: 'Candlelit Reception · Mumbai 2025', label: 'Candlelit Reception' },
  { category: 'sangeet', chip: 'Sangeet', src: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=900&q=80', alt: 'Dance & Joy · Delhi 2024', label: 'Dance & Joy' },
  { category: 'haldi', chip: 'Haldi', src: 'https://images.unsplash.com/photo-1631194758628-71ec7c35137e?w=900&q=80', alt: 'Yellow & Gold · Agra 2025', label: 'Yellow & Gold' },
  { category: 'portrait', chip: 'Portrait', src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', alt: 'Groom Portraits · Lucknow 2025', label: 'Groom Portraits' },
  { category: 'mehendi', chip: 'Mehendi', src: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=900&q=80', alt: 'Art on Hands · Jaipur 2025', label: 'Art on Hands' },
  { category: 'pre-wedding', chip: 'Pre-Wedding', src: 'https://images.unsplash.com/photo-1620510625142-b45cbb784397?w=900&q=80', alt: 'Haveli Sunset · Jodhpur 2024', label: 'Haveli Sunset' },
  { category: 'wedding', chip: 'Wedding', src: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=900&q=80', alt: 'The Vidaai · Lucknow 2025', label: 'The Vidaai' },
];

export const REELS_ITEMS: ReelItem[] = [
  { category: 'wedding', chip: 'Wedding', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_1/embed/', thumb: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&q=80', alt: 'The Sacred Vows · Lucknow 2024', title: 'The Sacred Vows', likes: '4.2K', views: '38K' },
  { category: 'haldi', chip: 'Haldi', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_2/embed/', thumb: 'https://images.unsplash.com/photo-1631194758628-71ec7c35137e?w=600&q=80', alt: 'The Haldi Glow · Jaipur 2024', title: 'The Haldi Glow', likes: '6.8K', views: '72K' },
  { category: 'pre-wedding', chip: 'Pre-Wedding', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_3/embed/', thumb: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80', alt: 'Golden Hour · Udaipur 2024', title: 'Golden Hour · Udaipur', likes: '9.1K', views: '95K' },
  { category: 'sangeet', chip: 'Sangeet', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_4/embed/', thumb: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80', alt: 'Sangeet Nights · Mumbai 2024', title: 'Sangeet Nights · Mumbai', likes: '5.4K', views: '54K' },
  { category: 'highlights', chip: 'Highlights', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_5/embed/', thumb: 'https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?w=600&q=80', alt: 'Cinematic Highlight', title: '3-Min Cinematic Highlight', likes: '12K', views: '120K' },
  { category: 'drone', chip: 'Drone', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_6/embed/', thumb: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80', alt: 'Aerial Haveli Jaipur', title: 'Aerial · Haveli Jaipur', likes: '8.3K', views: '88K' },
  { category: 'mehendi', chip: 'Mehendi', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_7/embed/', thumb: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=600&q=80', alt: 'Mehendi Mornings', title: 'Mehendi Mornings', likes: '3.9K', views: '41K' },
  { category: 'wedding', chip: 'Wedding', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_8/embed/', thumb: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&q=80', alt: 'Reception Goa', title: 'Reception · Goa Beachside', likes: '7.1K', views: '76K' },
  { category: 'highlights', chip: 'Highlights', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_9/embed/', thumb: 'https://images.unsplash.com/photo-1620510625142-b45cbb784397?w=600&q=80', alt: 'Same Day Edit', title: 'Same-Day Edit · Live Show', likes: '15K', views: '160K' },
  { category: 'pre-wedding', chip: 'Pre-Wedding', embedUrl: 'https://www.instagram.com/p/REPLACE_POST_ID_10/embed/', thumb: 'https://images.unsplash.com/photo-1594552072238-b8a33785b261?w=600&q=80', alt: 'Desert Dream Rajasthan', title: 'Desert Dream · Rajasthan', likes: '11K', views: '108K' },
];

export const VIDEO_PACKAGES: PackagePlan[] = [
  {
    name: 'Silver',
    tagline: 'Perfect Beginning',
    icon: 'fa-solid fa-video',
    price: '49,999',
    suffix: 'onwards',
    ctaText: 'Enquire Now',
    ctaIcon: 'fa-solid fa-envelope-open-text',
    ctaVariant: 'outline',
    features: [
      { text: '1 Cinematographer + 1 Assistant', included: true },
      { text: 'Full-day Wedding Coverage (10 hrs)', included: true },
      { text: '4K Cinematic Wedding Film (8–12 min)', included: true },
      { text: '3-min Instagram Highlight Reel', included: true },
      { text: 'Private Online Gallery Delivery', included: true },
      { text: '48-hr Social Reel Delivery', included: true },
      { text: 'Drone Coverage', included: false },
      { text: 'Same-Day Edit', included: false },
      { text: 'Pre-Wedding Shoot', included: false },
    ],
  },
  {
    name: 'Gold',
    tagline: 'The Complete Story',
    icon: 'fa-solid fa-film',
    price: '89,999',
    suffix: 'onwards',
    featured: true,
    badgeText: '✦ Most Loved ✦',
    ctaText: 'Book This Package',
    ctaIcon: 'fa-solid fa-star',
    ctaVariant: 'gold',
    features: [
      { text: '2 Cinematographers + 2 Assistants', included: true },
      { text: 'Full Wedding Coverage (All Functions)', included: true },
      { text: '4K Cinematic Wedding Film (15–20 min)', included: true },
      { text: 'Drone Aerial Coverage', included: true },
      { text: 'Same-Day Edit at Reception', included: true },
      { text: '5-min Cinematic Trailer', included: true },
      { text: 'Instagram Reels (×3)', included: true },
      { text: 'Private Online Gallery + USB Delivery', included: true },
      { text: 'Pre-Wedding Shoot', included: false },
    ],
  },
  {
    name: 'Platinum',
    tagline: 'The VIWeds Experience',
    icon: 'fa-solid fa-crown',
    price: '1,49,999',
    suffix: 'onwards',
    ctaText: 'Enquire Now',
    ctaIcon: 'fa-solid fa-crown',
    ctaVariant: 'solid',
    features: [
      { text: 'Full Dedicated Team (4+ Crew)', included: true },
      { text: 'All Functions — Multi-Day Coverage', included: true },
      { text: 'Feature-Length 4K Wedding Film (30+ min)', included: true },
      { text: 'Drone + Gimbal + Stabilised Cams', included: true },
      { text: 'Same-Day Edit + Live Screening', included: true },
      { text: 'Pre-Wedding Shoot (2 Locations)', included: true },
      { text: '3D Invitation + Custom Stationery', included: true },
      { text: 'Instagram Reels (×6) + Photo Slideshow', included: true },
      { text: 'Luxury USB + Premium Box Delivery', included: true },
    ],
  },
];

export const CUSTOM_PACKAGES: PackagePlan[] = [
  {
    name: 'Essentials',
    tagline: 'Stationery Starter',
    icon: 'fa-solid fa-envelope-open-text',
    price: '12,999',
    suffix: 'onwards',
    ctaText: 'Enquire Now',
    ctaIcon: 'fa-solid fa-envelope-open-text',
    ctaVariant: 'outline',
    features: [
      { text: 'Digital 3D Wedding Invitation', included: true },
      { text: 'Save the Date Card (Digital)', included: true },
      { text: '10 Custom Tent Cards', included: true },
      { text: 'Thank You Cards (×25)', included: true },
      { text: 'Wedding Hashtag Logo', included: true },
      { text: 'Moving Caricature', included: false },
      { text: 'Printed Acrylic Cards', included: false },
      { text: 'Custom Candles', included: false },
    ],
  },
  {
    name: 'Signature',
    tagline: 'Premium Creation',
    icon: 'fa-solid fa-paintbrush',
    price: '29,999',
    suffix: 'onwards',
    featured: true,
    badgeText: '✦ Most Popular ✦',
    ctaText: 'Book This Package',
    ctaIcon: 'fa-solid fa-star',
    ctaVariant: 'gold',
    features: [
      { text: '3D Animated Wedding Invitation', included: true },
      { text: 'Moving Caricature of the Couple', included: true },
      { text: 'Printed Acrylic Invitation (×50)', included: true },
      { text: 'Custom Stationery Set (Full Suite)', included: true },
      { text: 'Door Danglers + Hamper Tags', included: true },
      { text: 'Custom Candles (×12)', included: true },
      { text: 'Car Stickers + Parking Tickets', included: true },
      { text: 'Wedding Journal (Bespoke)', included: false },
    ],
  },
  {
    name: 'Bespoke',
    tagline: 'The Full Creative Suite',
    icon: 'fa-solid fa-wand-magic-sparkles',
    price: '54,999',
    suffix: 'onwards',
    ctaText: 'Enquire Now',
    ctaIcon: 'fa-solid fa-wand-magic-sparkles',
    ctaVariant: 'solid',
    features: [
      { text: 'Everything in Signature', included: true },
      { text: 'Bespoke Illustrated Wedding Journal', included: true },
      { text: 'Custom Doodle Artwork (Framed)', included: true },
      { text: 'Wedding Countdown Video (Digital)', included: true },
      { text: 'Printed Acrylic Cards (×100)', included: true },
      { text: 'Full Logo & Branding Suite', included: true },
      { text: 'Unlimited Revisions', included: true },
      { text: 'Dedicated Design Coordinator', included: true },
    ],
  },
];

export const ALA_CARTE_ITEMS = [
  { name: 'Wedding Film', price: '29,999', icon: 'fa-solid fa-clapperboard' },
  { name: 'Pre-Wedding Shoot', price: '18,999', icon: 'fa-solid fa-heart' },
  { name: 'Drone Coverage', price: '12,000', icon: 'fa-solid fa-helicopter' },
  { name: 'Same-Day Edit', price: '15,000', icon: 'fa-solid fa-bolt' },
  { name: '3D Invitation', price: '7,999', icon: 'fa-solid fa-envelopes-bulk' },
  { name: 'Moving Caricature', price: '5,999', icon: 'fa-solid fa-paintbrush' },
  { name: 'Instagram Reels', price: '8,999', icon: 'fa-brands fa-instagram' },
  { name: 'Custom Stationery', price: '9,999', icon: 'fa-solid fa-id-card' },
  { name: 'Acrylic Cards', price: '6,999', icon: 'fa-solid fa-gem' },
  { name: 'Photo Slideshow', price: '4,999', icon: 'fa-solid fa-images' },
  { name: 'Wedding Countdown', price: '3,999', icon: 'fa-solid fa-hourglass-half' },
  { name: 'Custom Candles', price: '2,999', icon: 'fa-solid fa-fire' },
];

export const CORE_TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "From the very first call, the team at VIWeds felt like family. Our wedding film isn't a video — it's a memory we can step back into. We cry every time we watch it. Magic, simply magic.",
    name: 'Aanya & Veer Khanna',
    meta: 'Jaipur · December 2024',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80',
  },
  {
    quote:
      'The 3D invitation they designed had our guests calling us before the wedding even began. The wedding film was beyond cinematic — every frame felt like a page from a Sabyasachi lookbook.',
    name: 'Riya & Ishaan Mehta',
    meta: 'Udaipur · February 2025',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80',
  },
  {
    quote:
      'Their drone work over the haveli, the same-day edit at our reception, the gentle attention through every ritual — VIWeds quietly delivered everything they promised, and a great deal more.',
    name: 'Sara & Karan Bajaj',
    meta: 'Lucknow · March 2025',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&q=80',
  },
];

export const PACKAGES_FAQS: FaqItem[] = [
  {
    question: 'Are the prices fixed or negotiable?',
    answer:
      "Prices listed are starting points. Every wedding is unique — city, number of functions, and specific requirements all affect the final quote. Contact us and we'll put together a fully transparent, bespoke proposal within 24 hours.",
  },
  {
    question: 'How far in advance should we book?',
    answer:
      'We recommend booking at least 3–6 months in advance for peak season (October–February). For destination weddings, 6–9 months is ideal. We do take last-minute bookings if our calendar allows, so always reach out.',
  },
  {
    question: 'Do you travel for destination weddings?',
    answer:
      'Absolutely. We have covered weddings across 25+ cities in India including Jaipur, Udaipur, Goa, Mumbai, Delhi, and more. Travel and accommodation for the crew are charged separately and included transparently in your quote.',
  },
  {
    question: 'How long does it take to deliver the final film?',
    answer:
      'Instagram reels and highlights are delivered within 48 hours. The full cinematic wedding film takes 6–10 weeks depending on the package. We keep you updated throughout the editing process and share preview cuts along the way.',
  },
  {
    question: 'Can we mix services from videography and custom creation?',
    answer:
      'Yes — that\'s exactly what our "Build Your Own" section is for. You can combine a video package with à la carte custom creation items. We are a full-service studio under one roof, so everything works seamlessly together.',
  },
  {
    question: 'What is your cancellation and rescheduling policy?',
    answer:
      'We understand that plans change. A 20% booking deposit secures your date. Rescheduling to another available date is always possible. Cancellations made more than 60 days before the event receive a full refund of the remaining amount. Please contact us for specific terms.',
  },
];

export const CONTACT_FAQS: FaqItem[] = [
  {
    question: 'How soon will you reply after I fill the form?',
    answer:
      'We respond to every enquiry within 24 hours — usually much faster. For urgent queries, WhatsApp us directly at +91 98765 43210.',
  },
  {
    question: 'Do you offer a free consultation before booking?',
    answer:
      'Yes — always. We schedule a free 30-minute call or in-person meeting at our Lucknow studio to understand your vision before any commitment is made.',
  },
  {
    question: 'Can we visit your studio in Lucknow?',
    answer:
      "Absolutely. Our studio is open Monday to Saturday, 10 AM – 7 PM. We'd love to meet you, show you sample films and discuss your wedding in person. Please WhatsApp us first to schedule a visit.",
  },
  {
    question: 'How much do I need to pay to confirm my booking?',
    answer:
      "A 20% booking deposit is all that's needed to lock your date exclusively. The remaining amount is split into milestones leading up to and after your wedding day — no lump sums.",
  },
  {
    question: 'We are outside Lucknow — can we still book?',
    answer:
      'Of course. We cover 25+ cities across India and regularly travel for destination weddings in Jaipur, Udaipur, Goa, Mumbai, Delhi and beyond. Travel costs are included transparently in your quote.',
  },
];
