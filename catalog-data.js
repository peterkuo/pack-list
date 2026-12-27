'use strict';

// Curated PackList catalog data: categories, climates, activities, bag presets,
// weight-estimated packing rules (all weights stored in integer grams), and starter templates.
const PACK_CATEGORIES = [
  'documents',
  'clothing',
  'toiletries',
  'electronics',
  'health',
  'gear',
  'custom'
];

const PACK_CLIMATES = ['hot', 'mild', 'cool', 'cold'];

const PACK_ACTIVITIES = [
  'city',
  'business',
  'hiking',
  'beach',
  'gym',
  'photo',
  'formal',
  'family'
];

const PACK_BAG_PRESETS = {
  ultralight: 5000,
  carryon: 7000,
  cabin: 10000,
  checked: 20000
};

// Rule object fields:
//   id, cat, w (unit grams), c (default carry-on), q (quantity mode or number),
//   en, zh, noteEn?, noteZh?, match?(trip)
const PACK_RULES = [
  // --- Documents & Essentials ---
  { id: 'doc-id', cat: 'documents', w: 15, c: true, q: 1, en: 'ID card / Driver’s license', zh: '身分證／駕照' },
  { id: 'doc-wallet', cat: 'documents', w: 95, c: true, q: 1, en: 'Wallet & cards', zh: '錢包與信用卡' },
  { id: 'doc-keys', cat: 'documents', w: 65, c: true, q: 1, en: 'House keys', zh: '家門鑰匙' },
  { id: 'doc-passport', cat: 'documents', w: 35, c: true, q: 1, en: 'Passport', zh: '護照', noteEn: 'Check 6-month validity', noteZh: '確認效期滿 6 個月', match: t => t.intl },
  { id: 'doc-visa', cat: 'documents', w: 10, c: true, q: 1, en: 'Visa / Entry docs', zh: '簽證／入境文件', match: t => t.intl },
  { id: 'doc-insurance', cat: 'documents', w: 10, c: true, q: 1, en: 'Travel insurance copy', zh: '旅平險保單影本', match: t => t.intl },
  { id: 'doc-cash', cat: 'documents', w: 25, c: true, q: 1, en: 'Local currency cash', zh: '當地貨幣現鈔', match: t => t.intl },
  { id: 'doc-itinerary', cat: 'documents', w: 10, c: true, q: 1, en: 'Booking & flight info', zh: '機票與住宿確認單', match: t => t.intl || t.days >= 3 },
  { id: 'doc-transit', cat: 'documents', w: 10, c: true, q: 1, en: 'Transit card', zh: '交通卡', match: t => t.activities.includes('city') },
  { id: 'doc-bizcards', cat: 'documents', w: 40, c: true, q: 1, en: 'Business cards & badge', zh: '名片與識別證', match: t => t.activities.includes('business') },

  // --- Clothing ---
  { id: 'clo-underwear', cat: 'clothing', w: 55, c: false, q: 'underwear', en: 'Underwear', zh: '內褲' },
  { id: 'clo-socks', cat: 'clothing', w: 45, c: false, q: 'socks', en: 'Everyday socks', zh: '襪子' },
  { id: 'clo-tshirt', cat: 'clothing', w: 180, c: false, q: 'tops', en: 'T-shirts / breathable tops', zh: '短袖／透氣上衣', match: t => t.climate === 'hot' || t.climate === 'mild' },
  { id: 'clo-longsleeve', cat: 'clothing', w: 240, c: false, q: 'tops', en: 'Long-sleeve shirts', zh: '長袖上衣', match: t => t.climate === 'cool' || t.climate === 'cold' },
  { id: 'clo-bottoms', cat: 'clothing', w: 420, c: false, q: 'bottoms', en: 'Pants / shorts', zh: '長褲／短褲' },
  { id: 'clo-sleepwear', cat: 'clothing', w: 260, c: false, q: 1, en: 'Sleepwear', zh: '睡衣', match: t => t.days >= 2 },
  { id: 'clo-sweater', cat: 'clothing', w: 380, c: false, q: 1, en: 'Mid-layer sweater / fleece', zh: '針織衫／刷毛中層衣', match: t => t.climate === 'cool' || t.climate === 'cold' },
  { id: 'clo-lightjacket', cat: 'clothing', w: 340, c: true, q: 1, en: 'Light jacket / cardigan', zh: '薄外套／開襟衫', match: t => t.climate === 'mild' || t.climate === 'hot' },
  { id: 'clo-warmcoat', cat: 'clothing', w: 680, c: true, q: 1, en: 'Insulated jacket / coat', zh: '保暖羽絨／大衣', match: t => t.climate === 'cool' || t.climate === 'cold' },
  { id: 'clo-thermal', cat: 'clothing', w: 190, c: false, q: 'thermals', en: 'Thermal base layer set', zh: '發熱衣褲組', match: t => t.climate === 'cold' },
  { id: 'clo-beanie', cat: 'clothing', w: 75, c: true, q: 1, en: 'Beanie & warm gloves', zh: '毛帽與保暖手套', match: t => t.climate === 'cold' },
  { id: 'clo-scarf', cat: 'clothing', w: 110, c: true, q: 1, en: 'Scarf / neck gaiter', zh: '圍巾／脖圍', match: t => t.climate === 'cold' || t.climate === 'cool' },
  { id: 'clo-shell', cat: 'clothing', w: 310, c: true, q: 1, en: 'Waterproof rain jacket', zh: '防水防風雨衣', match: t => t.rain || t.activities.includes('hiking') },
  { id: 'clo-shoes-walk', cat: 'clothing', w: 580, c: false, q: 1, en: 'Comfortable walking shoes', zh: '好走休閒鞋', match: t => t.activities.includes('city') || t.days >= 2 },
  { id: 'clo-belt', cat: 'clothing', w: 140, c: false, q: 1, en: 'Belt', zh: '皮帶', match: t => t.activities.includes('business') || t.activities.includes('formal') },
  { id: 'clo-bizshirt', cat: 'clothing', w: 230, c: false, q: 'worktops', en: 'Dress shirts / blouses', zh: '商務襯衫', match: t => t.activities.includes('business') },
  { id: 'clo-blazer', cat: 'clothing', w: 620, c: true, q: 1, en: 'Blazer / suit jacket', zh: '西裝外套', match: t => t.activities.includes('business') || t.activities.includes('formal') },
  { id: 'clo-formal', cat: 'clothing', w: 520, c: false, q: 1, en: 'Formal outfit / dress', zh: '正式服裝／洋裝', match: t => t.activities.includes('formal') },
  { id: 'clo-formalshoes', cat: 'clothing', w: 680, c: false, q: 1, en: 'Dress shoes', zh: '正式皮鞋／跟鞋', match: t => t.activities.includes('formal') },
  { id: 'clo-swimsuit', cat: 'clothing', w: 140, c: false, q: 1, en: 'Swimsuit', zh: '泳衣／泳褲', match: t => t.activities.includes('beach') },
  { id: 'clo-flipflops', cat: 'clothing', w: 210, c: false, q: 1, en: 'Sandals / flip-flops', zh: '拖鞋／涼鞋', match: t => t.activities.includes('beach') || t.climate === 'hot' },
  { id: 'clo-gymkit', cat: 'clothing', w: 280, c: false, q: 1, en: 'Workout top & shorts', zh: '運動上衣與褲子', match: t => t.activities.includes('gym') },
  { id: 'clo-gymshoes', cat: 'clothing', w: 560, c: false, q: 1, en: 'Training shoes', zh: '運動鞋', match: t => t.activities.includes('gym') },
  { id: 'clo-hikesocks', cat: 'clothing', w: 70, c: false, q: 'hikesocks', en: 'Merino hiking socks', zh: '登山羊毛襪', match: t => t.activities.includes('hiking') },
  { id: 'clo-hikeboots', cat: 'clothing', w: 860, c: false, q: 1, en: 'Hiking boots / trail shoes', zh: '登山鞋／健行鞋', match: t => t.activities.includes('hiking') },
  { id: 'clo-laundrybag', cat: 'clothing', w: 60, c: false, q: 1, en: 'Foldable laundry bag', zh: '摺疊髒衣袋', match: t => t.days >= 3 || t.laundry },

  // --- Toiletries ---
  { id: 'toi-brush', cat: 'toiletries', w: 35, c: true, q: 1, en: 'Toothbrush & paste (≤100ml)', zh: '牙刷與小牙膏 (≤100ml)' },
  { id: 'toi-wash', cat: 'toiletries', w: 140, c: false, q: 1, en: 'Body wash & shampoo travel kit', zh: '旅行組洗髮精／沐浴乳', noteEn: 'Liquid >100ml goes in checked bag', noteZh: '液體超過 100ml 需託運' },
  { id: 'toi-skincare', cat: 'toiletries', w: 110, c: true, q: 1, en: 'Facial cleanser & moisturizer', zh: '洗面乳與保濕乳液' },
  { id: 'toi-deo', cat: 'toiletries', w: 60, c: true, q: 1, en: 'Deodorant', zh: '體香劑／止汗劑' },
  { id: 'toi-lip', cat: 'toiletries', w: 15, c: true, q: 1, en: 'Lip balm & hand cream', zh: '護唇膏與護手霜', match: t => t.climate === 'cool' || t.climate === 'cold' || t.intl },
  { id: 'toi-sunscreen', cat: 'toiletries', w: 95, c: true, q: 1, en: 'Sunscreen SPF 50+', zh: '防曬乳 SPF 50+', match: t => t.climate === 'hot' || t.activities.includes('beach') || t.activities.includes('hiking') },
  { id: 'toi-tissue', cat: 'toiletries', w: 45, c: true, q: 1, en: 'Pocket tissues & wet wipes', zh: '隨身面紙與濕紙巾' },
  { id: 'toi-shave', cat: 'toiletries', w: 80, c: false, q: 1, en: 'Razor / grooming kit', zh: '刮鬍刀／修容組', match: t => t.days >= 3 || t.activities.includes('business') },
  { id: 'toi-towel', cat: 'toiletries', w: 180, c: false, q: 1, en: 'Quick-dry towel', zh: '快乾毛巾', match: t => t.activities.includes('beach') || t.activities.includes('hiking') || t.activities.includes('gym') },
  { id: 'toi-detergent', cat: 'toiletries', w: 40, c: false, q: 1, en: 'Laundry sheets / detergent', zh: '旅行洗衣紙／洗衣精', match: t => t.laundry },

  // --- Electronics ---
  { id: 'ele-phone', cat: 'electronics', w: 195, c: true, q: 1, en: 'Smartphone', zh: '智慧型手機' },
  { id: 'ele-charger', cat: 'electronics', w: 120, c: true, q: 1, en: 'USB-C charger & cable', zh: '快充頭與充電線' },
  { id: 'ele-powerbank', cat: 'electronics', w: 225, c: true, q: 1, en: 'Power bank', zh: '行動電源', noteEn: 'Must go in carry-on', noteZh: '必須隨身登機，不可託運' },
  { id: 'ele-earbuds', cat: 'electronics', w: 55, c: true, q: 1, en: 'Earbuds / headphones', zh: '耳機' },
  { id: 'ele-adapter', cat: 'electronics', w: 135, c: true, q: 1, en: 'Universal plug adapter', zh: '萬國轉接頭', match: t => t.intl },
  { id: 'ele-esim', cat: 'electronics', w: 0, c: true, q: 1, en: 'SIM pin / eSIM QR ready', zh: '退卡針／確認 eSIM 開通', match: t => t.intl },
  { id: 'ele-laptop', cat: 'electronics', w: 1350, c: true, q: 1, en: 'Laptop & charger', zh: '筆電與充電器', match: t => t.activities.includes('business') },
  { id: 'ele-mouse', cat: 'electronics', w: 95, c: true, q: 1, en: 'Travel mouse / dongle', zh: '無線滑鼠／轉接器', match: t => t.activities.includes('business') },
  { id: 'ele-camera', cat: 'electronics', w: 620, c: true, q: 1, en: 'Camera & spare lens', zh: '相機與備用鏡頭', match: t => t.activities.includes('photo') },
  { id: 'ele-sd', cat: 'electronics', w: 45, c: true, q: 1, en: 'Memory cards & spare battery', zh: '記憶卡與備用電池', match: t => t.activities.includes('photo') },
  { id: 'ele-tripod', cat: 'electronics', w: 480, c: false, q: 1, en: 'Compact travel tripod', zh: '輕便旅行腳架', match: t => t.activities.includes('photo') },

  // --- Health & Safety ---
  { id: 'hea-meds', cat: 'health', w: 50, c: true, q: 1, en: 'Personal medications', zh: '個人常備藥與處方藥', noteEn: 'Keep in carry-on', noteZh: '建議隨身攜帶' },
  { id: 'hea-firstaid', cat: 'health', w: 75, c: true, q: 1, en: 'Mini first-aid kit & plasters', zh: '迷你急救包與 OK 繃', match: t => t.days >= 3 || t.activities.includes('hiking') || t.activities.includes('family') },
  { id: 'hea-masks', cat: 'health', w: 20, c: true, q: 1, en: 'Face masks', zh: '備用口罩', match: t => t.intl || t.activities.includes('city') },
  { id: 'hea-bug', cat: 'health', w: 70, c: false, q: 1, en: 'Insect repellent', zh: '防蚊液', match: t => t.activities.includes('hiking') || t.activities.includes('beach') || t.climate === 'hot' },
  { id: 'hea-eyemask', cat: 'health', w: 40, c: true, q: 1, en: 'Eye mask & earplugs', zh: '眼罩與耳塞', match: t => t.intl || t.days >= 3 },
  { id: 'hea-motion', cat: 'health', w: 20, c: true, q: 1, en: 'Motion sickness tablets', zh: '暈車／暈船藥', match: t => t.activities.includes('beach') || t.activities.includes('hiking') || t.activities.includes('family') },

  // --- Gear & Accessories ---
  { id: 'gea-bottle', cat: 'gear', w: 190, c: true, q: 1, en: 'Reusable water bottle', zh: '環保水壺' },
  { id: 'gea-daypack', cat: 'gear', w: 260, c: true, q: 1, en: 'Packable daypack / tote', zh: '輕量隨身後背包／購物袋' },
  { id: 'gea-sunglasses', cat: 'gear', w: 45, c: true, q: 1, en: 'Sunglasses', zh: '太陽眼鏡', match: t => t.climate === 'hot' || t.climate === 'mild' || t.activities.includes('beach') || t.activities.includes('hiking') },
  { id: 'gea-cap', cat: 'gear', w: 80, c: true, q: 1, en: 'Sun hat / cap', zh: '遮陽帽／棒球帽', match: t => t.climate === 'hot' || t.activities.includes('beach') || t.activities.includes('hiking') },
  { id: 'gea-umbrella', cat: 'gear', w: 240, c: true, q: 1, en: 'Compact umbrella', zh: '摺疊傘', match: t => t.rain || t.activities.includes('city') },
  { id: 'gea-raincover', cat: 'gear', w: 90, c: false, q: 1, en: 'Pack rain cover / dry bag', zh: '背包防水套／防水袋', match: t => t.rain && t.activities.includes('hiking') },
  { id: 'gea-poles', cat: 'gear', w: 460, c: false, q: 1, en: 'Trekking poles', zh: '登山杖', noteEn: 'Check airline rules (usually checked)', noteZh: '通常須辦理託運', match: t => t.activities.includes('hiking') },
  { id: 'gea-headlamp', cat: 'gear', w: 85, c: true, q: 1, en: 'Headlamp', zh: '頭燈', match: t => t.activities.includes('hiking') },
  { id: 'gea-beachbag', cat: 'gear', w: 180, c: false, q: 1, en: 'Waterproof phone pouch', zh: '手機防水袋', match: t => t.activities.includes('beach') },
  { id: 'gea-goggles', cat: 'gear', w: 65, c: false, q: 1, en: 'Swim goggles', zh: '泳鏡', match: t => t.activities.includes('beach') },
  { id: 'gea-lock', cat: 'gear', w: 70, c: true, q: 1, en: 'Padlock / gym lock', zh: '行李鎖／健身房小鎖', match: t => t.intl || t.activities.includes('gym') },
  { id: 'gea-neckpillow', cat: 'gear', w: 230, c: true, q: 1, en: 'Neck pillow', zh: '充氣／記憶頸枕', match: t => t.intl && t.days >= 4 },
  { id: 'gea-pen', cat: 'gear', w: 15, c: true, q: 1, en: 'Pen & small notebook', zh: '原子筆與小筆記本', match: t => t.intl || t.activities.includes('business') },
  { id: 'gea-snacks', cat: 'gear', w: 160, c: true, q: 1, en: 'Trail snacks / kids snacks', zh: '行動糧／隨身點心', match: t => t.activities.includes('hiking') || t.activities.includes('family') },
  { id: 'gea-diapers', cat: 'gear', w: 320, c: true, q: 1, en: 'Baby essentials & spare clothes', zh: '嬰幼兒用品與備用衣物', match: t => t.activities.includes('family') },
  { id: 'gea-bottles', cat: 'gear', w: 210, c: true, q: 1, en: 'Kids cup & bib', zh: '兒童水杯與圍兜', match: t => t.activities.includes('family') }
];

function computePackQty(mode, trip) {
  if (typeof mode === 'number') return mode;
  const days = Math.max(1, Math.min(30, Math.round(Number(trip.days) || 1)));
  const laundry = Boolean(trip.laundry);
  switch (mode) {
    case 'underwear':
    case 'socks':
      return Math.min(days + 1, laundry ? 5 : 14);
    case 'tops':
      return Math.min(days, laundry ? 4 : 10);
    case 'worktops':
      return Math.min(Math.max(1, days - (days > 2 ? 1 : 0)), laundry ? 4 : 7);
    case 'bottoms':
      return Math.max(1, Math.ceil(Math.min(days, laundry ? 6 : 10) / 3));
    case 'thermals':
      return Math.min(Math.max(1, Math.ceil(days / 2)), laundry ? 2 : 4);
    case 'hikesocks':
      return Math.min(Math.max(2, Math.ceil(days / 2)), 4);
    default:
      return 1;
  }
}

function generatePackingItems(trip, lang = 'en') {
  const isZh = lang === 'zh-TW';
  const items = [];
  for (const rule of PACK_RULES) {
    if (rule.match && !rule.match(trip)) continue;
    const qty = computePackQty(rule.q, trip);
    if (qty <= 0) continue;
    items.push({
      id: rule.id,
      ruleId: rule.id,
      name: isZh ? rule.zh : rule.en,
      category: rule.cat,
      qty,
      weightG: rule.w,
      checked: false,
      carryOn: Boolean(rule.c),
      note: isZh ? (rule.noteZh || '') : (rule.noteEn || ''),
      custom: false
    });
  }
  return items;
}

const PACK_STARTER_TEMPLATES = [
  {
    id: 'starter-tokyo-autumn',
    builtin: true,
    nameEn: 'Tokyo Autumn Weekend',
    nameZh: '東京秋日輕旅行',
    trip: {
      titleEn: 'Tokyo Autumn Weekend',
      titleZh: '東京秋日輕旅行',
      days: 4,
      climate: 'cool',
      rain: true,
      laundry: false,
      intl: true,
      activities: ['city', 'photo'],
      bagLimitG: 7000
    },
    preCheckedIds: ['doc-passport', 'doc-id', 'doc-wallet', 'ele-phone', 'ele-powerbank']
  },
  {
    id: 'starter-business-overnight',
    builtin: true,
    nameEn: 'Business Trip (2 Days)',
    nameZh: '兩天一夜商務出差',
    trip: {
      titleEn: 'Business Trip',
      titleZh: '商務出差',
      days: 2,
      climate: 'mild',
      rain: false,
      laundry: false,
      intl: false,
      activities: ['business'],
      bagLimitG: 7000
    },
    preCheckedIds: ['doc-id', 'doc-wallet', 'ele-laptop']
  },
  {
    id: 'starter-alpine-hike',
    builtin: true,
    nameEn: 'Alpine Trail Hike (3 Days)',
    nameZh: '高山健行三日遊',
    trip: {
      titleEn: 'Alpine Trail Hike',
      titleZh: '高山健行',
      days: 3,
      climate: 'cool',
      rain: true,
      laundry: false,
      intl: false,
      activities: ['hiking', 'photo'],
      bagLimitG: 10000
    },
    preCheckedIds: ['gea-bottle', 'hea-firstaid']
  },
  {
    id: 'starter-beach-escape',
    builtin: true,
    nameEn: 'Island Beach Escape (5 Days)',
    nameZh: '海島度假五日遊',
    trip: {
      titleEn: 'Island Beach Escape',
      titleZh: '海島度假',
      days: 5,
      climate: 'hot',
      rain: false,
      laundry: true,
      intl: true,
      activities: ['beach', 'city'],
      bagLimitG: 10000
    },
    preCheckedIds: ['doc-passport', 'toi-sunscreen', 'clo-swimsuit']
  }
];

if (typeof module !== 'undefined') {
  module.exports = {
    PACK_CATEGORIES,
    PACK_CLIMATES,
    PACK_ACTIVITIES,
    PACK_BAG_PRESETS,
    PACK_RULES,
    PACK_STARTER_TEMPLATES,
    computePackQty,
    generatePackingItems
  };
}
