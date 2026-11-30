/**
 * The six launch categories, in display order. Codes are stable; names can change. After launch admins add,
 * edit and remove categories in the admin panel, so the seed only inserts missing ones and never overwrites.
 */
export const CATEGORIES = [
  { code: 'IRON', nameBn: 'লোহা', nameEn: 'Iron', pricingType: 'PER_KG', icon: 'iron',
    hintBn: 'পুরোনো রড, গ্রিল, টিন, ভাঙা আসবাব', hintEn: 'Old rods, grilles, tin sheets, broken furniture' },
  { code: 'NEWSPAPER', nameBn: 'পুরোনো পত্রিকা', nameEn: 'Old newspaper', pricingType: 'PER_KG', icon: 'newspaper',
    hintBn: 'পত্রিকা, খাতা, বই, কাগজ', hintEn: 'Newspapers, exercise books, books, paper' },
  { code: 'PLASTIC', nameBn: 'প্লাস্টিক', nameEn: 'Plastic', pricingType: 'PER_KG', icon: 'bottle',
    hintBn: 'বোতল, বালতি, কন্টেইনার', hintEn: 'Bottles, buckets, containers' },
  { code: 'CARTON', nameBn: 'কার্টন', nameEn: 'Carton', pricingType: 'PER_KG', icon: 'carton',
    hintBn: 'বাক্স, প্যাকেটের কার্ডবোর্ড', hintEn: 'Boxes and packaging cardboard' },
  { code: 'ALUMINIUM', nameBn: 'অ্যালুমিনিয়াম', nameEn: 'Aluminium', pricingType: 'PER_KG', icon: 'can',
    hintBn: 'হাঁড়ি-পাতিল, ক্যান, জানালার ফ্রেম', hintEn: 'Pots and pans, cans, window frames' },
  { code: 'ELECTRONICS', nameBn: 'ইলেকট্রনিক্স', nameEn: 'Electronics', pricingType: 'ON_INSPECTION', icon: 'device',
    hintBn: 'পুরোনো ফোন, টিভি, ফ্যান; দেখে দাম ঠিক হয়', hintEn: 'Old phones, TVs, fans; priced on inspection' },
] as const;

/** Sample rates for development only (the prototype's numbers), never real market prices. */
export const SAMPLE_RATES: Record<string, number> = {
  IRON: 50,
  NEWSPAPER: 30,
  PLASTIC: 35,
  CARTON: 18,
  ALUMINIUM: 160,
};
