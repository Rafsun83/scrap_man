/**
 * The fixed set of scrap category icons. An admin picks one per category (`Category.icon`); every app can draw
 * all of them. Web apps (admin, landing) use these 24 px stroke paths; the mobile app maps each key to a Feather
 * icon (`apps/mobile/src/ui/parts.tsx`). Adding a key means a contract change (CategoryIcon) and a mobile mapping.
 */
export const CATEGORY_ICON_PATHS = {
  iron: 'M4 7h16M4 12h16M4 17h16M7 4v16M17 4v16',
  newspaper: 'M4 5h13v14H6a2 2 0 0 1-2-2V5ZM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4',
  bottle: 'M10 2h4v3l2 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3V2ZM8 12h8',
  carton: 'M3 8l9-4 9 4v9l-9 4-9-4V8ZM3 8l9 4 9-4M12 12v9',
  can: 'M7 5c0-1.1 2.2-2 5-2s5 .9 5 2v14c0 1.1-2.2 2-5 2s-5-.9-5-2V5ZM7 5c0 1.1 2.2 2 5 2s5-.9 5-2M7 9h10',
  device: 'M3 5h18v11H3zM8 20h8M12 16v4',
  glass: 'M8 3h8M9 3v3L7 9v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9l-2-3V3M7 13h10',
  wire: 'M3 17c3 0 3-10 6-10s3 10 6 10 3-10 6-10',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5ZM4 19a2 2 0 0 1 2-2h13M8 7h7',
  battery: 'M3 8h15v8H3zM21 11v2M6 11v2M9 11v2',
  box: 'M4 8h16v12H4zM2 4h20v4H2zM10 12h4',
} as const;

export type CategoryIcon = keyof typeof CATEGORY_ICON_PATHS;

/** Icon keys in picker order. */
export const CATEGORY_ICONS = Object.keys(CATEGORY_ICON_PATHS) as [CategoryIcon, ...CategoryIcon[]];

/**
 * The code a new category gets from its English name: upper case ASCII words joined by `_`, at most 30 characters
 * ("Copper wire" -> COPPER_WIRE). Null when the name has no English letter or digit. The API makes the code; the
 * admin panel shows the same preview.
 */
export function categoryCodeFromName(nameEn: string): string | null {
  const code = nameEn
    .normalize('NFKD')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 30)
    .replace(/_+$/, '');
  return code === '' ? null : code;
}
