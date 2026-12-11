export type Recipe = {
  id: string;
  name: string;
  scene: 'pumpkin' | 'mash' | 'tart' | 'thai' | 'lebkuchen';
  grated: string;
  ingredients: string[];
  method: string[];
  note?: string;
};

export const ingredientGroups = [
  { title: '蔬菜', scene: 'veg', alt: '可磨蔬菜插畫', items: ['蒜頭', '薑', '紅蘿蔔', '薯仔', '青瓜', '辣根', '辣椒', '甜椒', '番茄', '翠玉瓜', '洋蔥'] },
  { title: '水果', scene: 'fruit', alt: '可磨水果插畫', items: ['蘋果', '梨', '橙', '檸檬', '青檸', '蜜桃', '士多啤梨', '奇異果', '牛油果', '木瓜', '蜜瓜'] },
  { title: '其他', scene: 'misc', alt: '芝士、香料和其他材料插畫', items: ['Parmesan 芝士', '麵包', '可可', '肉豆蔻', '巴西果仁', '杏仁', '朱古力', '餅乾', '東加豆', '合桃', '肉桂'] }
] as const;

export const preparationSteps = [
  { title: '準備', text: '濕身材料（蒜、薑、洋蔥）：先用少少水把磨板表面弄濕；加一滴油或檸檬汁都得。乾身材料（肉豆蔻、Parmesan）：直接用乾磨板。' },
  { title: '磨', text: '輕力按住，打圈磨；橫磨直磨都可以，睇你手勢。' },
  { title: '收集', text: '用刷／掃輕輕一掃，就可以把磨出嚟嘅材料掃返落嚟，乾淨利落。' }
] as const;

export const recipes: Recipe[] = [
  {
    id: 'pumpkin', name: '南瓜湯', scene: 'pumpkin', grated: '重點磨蓉：蒜／薑／肉豆蔻',
    ingredients: ['1 個細 Hokkaido 或 Butternut 南瓜', '3 條紅蘿蔔', '1 個洋蔥', '2 瓣蒜頭（磨蓉）', '約 5 cm 薑（磨蓉）', '500 ml 菜湯／蔬菜高湯', '200 ml 椰奶', '肉豆蔻（即磨）', '鹽、胡椒、少少豉油、少少油'],
    method: ['南瓜處理好切粒；紅蘿蔔切粒；洋蔥去皮切四份。', '煲加油炒洋蔥至透明；落南瓜＋紅蘿蔔炒約 15 分鐘。', '倒入菜湯，小火煮約 20 分鐘至變軟，打至幼滑。', '加椰奶；拌入磨蓉蒜同薑。', '加即磨肉豆蔻同豉油調味，再以鹽胡椒校味，煮滾一次。', '可用椰奶、香草、南瓜籽裝飾。']
  },
  {
    id: 'mash', name: '薯蓉／薯仔蓉', scene: 'mash', grated: '重點磨蓉：肉豆蔻（可加蒜）',
    ingredients: ['1 kg 粉質薯仔', '100 ml 牛奶（按稀稠加減）', '150 g 牛油', '肉豆蔻（即磨）', '（可選）1 瓣蒜頭（磨蓉）'],
    method: ['薯仔去皮切四份洗淨，加水煮滾。', '約 20 分鐘熟，倒走水，薯仔放返入煲。', '落牛油＋少少牛奶，用壓蓉器壓成蓉；想稀就再加牛奶。', '即磨肉豆蔻拌匀；鹽胡椒調味。（可加磨蓉蒜）']
  },
  {
    id: 'tart', name: '紅蘿蔔鹹撻', scene: 'tart', grated: '重點磨蓉：蒜（拌橄欖油）',
    ingredients: ['250 g Spelt flour（Dinkelmehl）', '125 g 凍牛油', '1 隻蛋黃', '150 g Schmand（酸忌廉）或忌廉芝士', '5–6 條中型紅蘿蔔（切薄片）', '2 瓣蒜頭（磨蓉）', '3 湯匙橄欖油', '鹽、胡椒'],
    method: ['撻皮：粉＋牛油＋蛋黃＋水＋鹽搓成麵糰；雪 30 分鐘。', '擀開入撻模，180°C 預焗 15 分鐘。', 'Schmand／忌廉芝士用鹽胡椒調味，塗上撻皮。', '紅蘿蔔縱切薄片鋪面。', '蒜磨蓉拌橄欖油，掃喺紅蘿蔔面。', '180°C 焗 25–30 分鐘至金黃。']
  },
  {
    id: 'thai', name: '泰式咖喱（豆腐版）', scene: 'thai', grated: '重點磨蓉：蒜／薑',
    ingredients: ['200 g 豆腐', '1 湯匙植物油', '1 瓣蒜頭（磨蓉）', '約 5 cm 薑（磨蓉）', '1 湯匙咖喱醬（Curry paste）', '400 ml 椰奶', '1 隻紅甜椒', '200 g 野生西蘭花／苗西蘭花', '50 g 菠菜', '青檸汁、芫荽、鹽'],
    method: ['熱鑊落油，豆腐切粒煎到金黃，盛起。', '同鑊落咖喱醬炒香約 3 分鐘；加入磨蓉蒜同薑。', '甜椒同西蘭花切細，落鑊炒約 5 分鐘。', '倒入椰奶，小火煮 5–10 分鐘；最後落菠菜拌匀。', '加青檸汁同鹽調味；配豆腐同芫荽上碟，最好配飯。']
  },
  {
    id: 'lebkuchen', name: '德式香料薑餅（盤焗）', scene: 'lebkuchen', grated: '重點磨蓉：新鮮薑／（可可／朱古力）',
    note: 'PDF 文字提到「牛奶」同「朱古力糖霜」，但材料表冇寫份量；你可以按實際麵糊稠度同糖霜需要自行調整。',
    ingredients: ['200 g 牛油', '150 g 糖', '2 隻蛋', '1 包泡打粉', '350 g 麵粉', '3 湯匙 薑餅香料粉（Lebkuchen spice）', '100 g 切碎杏仁', '3 湯匙 甜菜糖漿（Sugar beet syrup）', '3 湯匙 可可粉', '約 5 cm 新鮮薑（磨蓉）'],
    method: ['牛油＋糖打至幼滑；逐隻加蛋拌匀。', '加入杏仁同糖漿略拌。', '麵粉同（牛奶）交替加入拌至幼滑；再加入可可、香料粉同磨蓉薑。', '倒入已搽油／鋪紙嘅烤盤，200°C 焗約 25 分鐘，放涼。', '用（朱古力＋牛油）隔水溶做糖霜，淋面抹平，撒杏仁裝飾。']
  }
];

export const coupons = [
  { id: '5off', title: '新 Reibeschüssel 減 €5', price: '€29,90', was: '€34,90', scene: 'coupon1' },
  { id: 'pro5', title: 'Profi Geschenkset 減 €5', price: '€44,90', was: '€49,90', scene: 'coupon2' }
] as const;
