import type { IngredientDetail } from '../types';

export const ECODES_DATA: IngredientDetail[] = [
  {
    id: 'e231',
    code: 'E231',
    name: '2-hydroxybiphenyl',
    status: 'Halal',
    shortDesc: 'It is a synthetic food preservative.',
    description:
      'It is a synthetic food preservative used to prevent mold and mildew on the surface of non-organic citrus fruits, apples, pears, and bananas. Because it is synthesized chemically without animal-derived ingredients or intoxicating alcohol, it is classified as Halal, though rinsing and peeling treated fruit skin is recommended.',
    uses: ['Preservative', 'Surface anti-fungal treatment for citrus'],
    aliases: ['orthophenyl phenol', '2-phenylphenol', 'e231'],
  },
  {
    id: 'e233',
    code: 'E233',
    name: '2-(thiazol-4-yl)benzimidazole',
    status: 'Halal',
    shortDesc: 'Synthetic food preservative and fungicide.',
    description:
      'Also known as Thiabendazole, E233 is a synthetic chemical preservative applied to the surface of citrus fruits and bananas to inhibit mold growth during transport. Produced entirely through chemical synthesis with no animal or alcohol derivatives.',
    uses: ['Preservative', 'Fungicide'],
    aliases: ['thiabendazole', 'e233'],
  },
  {
    id: 'e950',
    code: 'E950',
    name: 'Acesulfame Potassium',
    status: 'Halal',
    shortDesc: 'Synthetic non-nutritive sweetener (Acesulfame K).',
    description:
      'Acesulfame Potassium (Ace-K) is a calorie-free synthetic sweetener roughly 200 times sweeter than sucrose. Manufactured via chemical synthesis from acetoacetic acid and potassium compounds; contains no animal-derived or alcoholic components.',
    uses: ['Artificial sweetener', 'Flavor enhancer in sugar-free beverages'],
    aliases: ['acesulfame k', 'ace-k', 'e950'],
  },
  {
    id: 'e260',
    code: 'E260',
    name: 'Acetic Acid',
    status: 'Halal',
    shortDesc: 'Common food additive and acidity regulator (vinegar acid).',
    description:
      'Acetic acid is the primary organic acid in vinegar. Whether produced by natural fermentation or synthetic carbonylation, acetic acid is universally accepted as Halal in Islamic dietary jurisprudence.',
    uses: ['Acidity regulator', 'Preservative', 'Flavoring agent'],
    aliases: ['vinegar', 'e260'],
  },
  {
    id: 'e472a',
    code: 'E472A',
    name: 'Acetic And Fatty Acid Esters Of Glycerol',
    status: 'Mushbooh',
    shortDesc: 'Natural emulsifier and antioxidant; source must be verified.',
    description:
      'E472a is an emulsifier created by esterifying glycerol with acetic acid and fatty acids. While often derived from vegetable oils (soy, palm, rapeseed), the fatty acids or glycerol can occasionally originate from animal fats. Verify plant-based sourcing or Halal certification.',
    uses: ['Emulsifier', 'Stabilizer', 'Aeration agent in baked goods'],
    aliases: ['acetem', 'e472a'],
  },
  {
    id: 'e929',
    code: 'E929',
    name: 'Acetone Peroxide',
    status: 'Mushbooh',
    shortDesc: 'Flour bleaching and maturing agent requiring source verification.',
    description:
      'Historically used as a flour-bleaching and maturing additive in commercial milling. Classified as Mushbooh due to industrial processing aids and restricted food-grade status in several regions.',
    uses: ['Flour treatment agent', 'Bleaching agent'],
    aliases: ['e929'],
  },
  {
    id: 'caseinate',
    name: 'Caseinate',
    status: 'Haram',
    shortDesc: 'Derived from milk protein; can involve non-halal animal rennet.',
    description:
      'Derived from milk casein precipitated with acid or animal-derived enzymes (rennet). In conventional Western snack seasonings where the enzyme source is unspecified or porcine/non-zabiha bovine rennet is used, it is flagged as Haram unless certified Halal.',
    uses: ['Protein supplement in foods', 'Flavor carrier and texture stabilizer'],
    aliases: ['sodium caseinate', 'calcium caseinate', 'casein'],
  },
  {
    id: 'disodium-inosinate',
    code: 'E631',
    name: 'Disodium Inosinate',
    status: 'Mushbooh',
    shortDesc: 'Savory flavor enhancer (E631); can be plant, fish, or animal derived.',
    description:
      'E631 is a ribonucleotide flavor enhancer frequently paired with MSG in savory chips and soups. It can be manufactured via bacterial fermentation of plant starch (Halal), sardines/fish (Halal), or porcine/meat extracts (Haram). Requires manufacturer confirmation.',
    uses: ['Flavor enhancer', 'Umami booster in snacks'],
    aliases: ['e631', 'inosinate'],
  },
  {
    id: 'mono-diglycerides',
    code: 'E471',
    name: 'Mono And Diglycerides Of Fatty Acids',
    status: 'Mushbooh',
    shortDesc: 'Common emulsifier (E471) sourced from either vegetable oil or animal fat.',
    description:
      'E471 is one of the most widespread food emulsifiers in bread, ice cream, chips, and spreads. Because fatty acids can come from soybean/palm oil (Halal) or tallow/lard (Haram), E471 is Mushbooh unless labeled "vegetable origin" or Halal certified.',
    uses: ['Emulsifier', 'Dough conditioner', 'Texture stabilizer'],
    aliases: ['e471', 'mono- and diglycerides', 'mono and diglycerides'],
  },
  {
    id: 'gelatin',
    code: 'E441',
    name: 'Gelatin',
    status: 'Haram',
    shortDesc: 'Animal collagen protein typically sourced from pork or non-zabiha beef.',
    description:
      'Gelatin (E441) is obtained by partial hydrolysis of collagen from animal skin, hides, and bones. Unless explicitly certified as Halal beef or fish gelatin, standard commercial gelatin is predominantly porcine or non-zabiha bovine and therefore Haram.',
    uses: ['Gelling agent in gummies and marshmallows', 'Softgel capsules', 'Stabilizer'],
    aliases: ['e441', 'gelatine', 'pork gelatin', 'beef gelatin'],
  },
  {
    id: 'carmine',
    code: 'E120',
    name: 'Carmine / Cochineal',
    status: 'Haram',
    shortDesc: 'Crimson red dye extracted from crushed cochineal insects.',
    description:
      'E120 (Carmine / Cochineal extract) is a red coloring obtained from dried female Dactylopius coccus scale insects. Considered Haram by the majority of Islamic jurists (Hanafi, Shafi\'i, Hanbali) because it is derived from insects.',
    uses: ['Red food coloring', 'Yogurt, candy, and beverage tint'],
    aliases: ['e120', 'cochineal', 'carminic acid', 'natural red 4'],
  },
  {
    id: 'shellac',
    code: 'E904',
    name: 'Shellac',
    status: 'Mushbooh',
    shortDesc: 'Confectionery glazing resin secreted by the lac bug.',
    description:
      'E904 is a resin secreted by the female lac insect, often dissolved in ethanol for spraying onto candies and fruit as a shiny glaze. Scholars differ on insect secretions and alcohol carrier solvents, making it Mushbooh.',
    uses: ['Confectionery glaze', 'Candy coating', 'Fruit wax'],
    aliases: ['e904', 'confectioner glaze', 'resinous glaze'],
  },
  {
    id: 'l-cysteine',
    code: 'E920',
    name: 'L-Cysteine',
    status: 'Mushbooh',
    shortDesc: 'Dough conditioner (E920) sometimes sourced from duck feathers or hair.',
    description:
      'E920 is an amino acid used to soften commercial bread and pastry dough. Historically extracted from human hair or poultry feathers (Haram/Mushbooh), though modern synthetic/microbial fermentation versions exist.',
    uses: ['Dough conditioner', 'Flour treatment agent'],
    aliases: ['e920', 'cysteine'],
  },
  {
    id: 'e503',
    code: 'E503',
    name: 'Ammonium Bicarbonate',
    status: 'Halal',
    shortDesc: 'Inorganic mineral leavening agent used in biscuits and crackers.',
    description:
      'Ammonium bicarbonate (E503) is a pure inorganic salt used in baking flat, crisp biscuits and cookies. It decomposes into carbon dioxide, water, and ammonia gas during baking and contains no animal derivatives.',
    uses: ['Raising agent', 'Acidity regulator in biscuits'],
    aliases: ['ammonium bicarbonate e503', 'e503', 'ammonium carbonates'],
  },
  {
    id: 'e339',
    code: 'E339',
    name: 'Disodium Phosphate',
    status: 'Halal',
    shortDesc: 'Mineral salt used as an emulsifier and acidity regulator.',
    description:
      'Disodium phosphate (E339) is an inorganic sodium salt of phosphoric acid derived from mineral deposits. Widely used to stabilize baked goods, dairy, and pasta with zero animal origin.',
    uses: ['Acidity regulator', 'Emulsifying salt', 'Texture stabilizer'],
    aliases: ['e339', 'sodium phosphate'],
  },
  {
    id: 'e322',
    code: 'E322',
    name: 'Soy Lecithin',
    status: 'Halal',
    shortDesc: 'Plant-based emulsifier derived from soybeans or sunflower.',
    description:
      'Soy and sunflower lecithin (E322) are plant-derived phospholipids used to blend cocoa butter and sugar smoothly in chocolate and biscuits. Halal when sourced from soy, sunflower, or egg yolk.',
    uses: ['Emulsifier in chocolate', 'Anti-sticking agent'],
    aliases: ['e322', 'lecithin', 'sunflower lecithin', 'soya lecithin'],
  },
  {
    id: 'e330',
    code: 'E330',
    name: 'Citric Acid',
    status: 'Halal',
    shortDesc: 'Natural citrus/fermented organic acid used for tartness.',
    description:
      'Citric acid (E330) occurs naturally in citrus fruits and is produced commercially by microbial fermentation of plant sugars (molasses or corn starch). Universally Halal.',
    uses: ['Acidity regulator', 'Flavoring', 'Antioxidant'],
    aliases: ['e330'],
  },
  {
    id: 'e627',
    code: 'E627',
    name: 'Disodium Guanylate',
    status: 'Halal',
    shortDesc: 'Plant- or yeast-fermented savory flavor enhancer.',
    description:
      'Disodium guanylate (E627) is commonly produced from dried yeast extract or tapioca starch fermentation. Used alongside salt to enhance savory taste profiles.',
    uses: ['Flavor enhancer', 'Savory seasoning'],
    aliases: ['e627'],
  },
  {
    id: 'e270',
    code: 'E270',
    name: 'Lactic Acid',
    status: 'Halal',
    shortDesc: 'Organic acid produced via carbohydrate fermentation.',
    description:
      'Lactic acid (E270) is commercially manufactured by fermenting plant carbohydrates such as beet sugar or cornstarch using lactic acid bacteria. Contains no animal tissue or alcohol.',
    uses: ['Preservative', 'Acidity regulator', 'Flavoring'],
    aliases: ['e270'],
  },
  {
    id: 'e296',
    code: 'E296',
    name: 'Malic Acid',
    status: 'Halal',
    shortDesc: 'Fruit acid naturally found in apples and pears.',
    description:
      'Malic acid (E296) is an organic acid responsible for the crisp tart taste of green apples. Produced synthetically or extracted from fruit; completely Halal.',
    uses: ['Acidity regulator', 'Sour flavoring'],
    aliases: ['e296'],
  },
  {
    id: 'e422',
    code: 'E422',
    name: 'Glycerol / Glycerin',
    status: 'Mushbooh',
    shortDesc: 'Humectant and sweetener; verify vegetable vs. animal origin.',
    description:
      'Glycerol (E422) retains moisture in soft granola bars, cakes, and icings. It can be synthesized from petrochemicals or plant oils (Halal), or from animal tallow/pork fat (Haram). Confirm vegetable glycerin.',
    uses: ['Humectant', 'Sweetener', 'Solvent for flavors'],
    aliases: ['e422', 'glycerin', 'glycerine'],
  },
  {
    id: 'e500',
    code: 'E500',
    name: 'Sodium Bicarbonate',
    status: 'Halal',
    shortDesc: 'Baking soda — pure mineral leavening agent.',
    description:
      'Sodium bicarbonate (E500) is a naturally occurring mineral compound commonly known as baking soda. Purely inorganic and universally Halal.',
    uses: ['Leavening agent', 'Acidity regulator'],
    aliases: ['e500', 'baking soda', 'sodium carbonates'],
  },
  {
    id: 'e100',
    code: 'E100',
    name: 'Curcumin',
    status: 'Halal',
    shortDesc: 'Natural golden-yellow pigment extracted from turmeric root.',
    description:
      'Curcumin (E100) is derived from the rhizome of the turmeric plant (Curcuma longa). Plant-based and Halal (verify non-alcoholic carrier in liquid extracts).',
    uses: ['Natural yellow food color', 'Antioxidant'],
    aliases: ['e100', 'turmeric extract'],
  },
  {
    id: 'e160a',
    code: 'E160a',
    name: 'Beta-Carotene',
    status: 'Halal',
    shortDesc: 'Natural orange-yellow plant pigment found in carrots.',
    description:
      'Beta-carotene (E160a) is a provitamin A carotenoid found abundantly in carrots and algae, or produced synthetically. Note: occasionally encapsulated with gelatin in supplements, though standard food color E160a is plant-based.',
    uses: ['Natural food coloring', 'Nutrient fortification'],
    aliases: ['e160a', 'carotenes'],
  },
  {
    id: 'e621',
    code: 'E621',
    name: 'Monosodium Glutamate (MSG)',
    status: 'Halal',
    shortDesc: 'Plant-fermented umami flavor enhancer.',
    description:
      'MSG (E621) is the sodium salt of glutamic acid produced commercially by fermenting sugarcane, sugar beets, or cassava starch. Entirely plant-fermented and Halal.',
    uses: ['Savory flavor enhancer'],
    aliases: ['e621', 'msg', 'monosodium glutamate'],
  },
  {
    id: 'e150d',
    code: 'E150d',
    name: 'Sulphite Ammonia Caramel',
    status: 'Halal',
    shortDesc: 'Caramelized sugar colorant used in colas and baked goods.',
    description:
      'E150d is a dark brown food coloring created by heating food-grade carbohydrates (glucose, sucrose) with sulfite and ammonium compounds. Free from animal products and alcohol.',
    uses: ['Food coloring', 'Beverage tinting'],
    aliases: ['e150d', 'caramel color', 'caramel colour'],
  },
  {
    id: 'whey',
    name: 'Whey Powder',
    status: 'Mushbooh',
    shortDesc: 'Cheese-making dairy byproduct; check microbial vs. animal rennet.',
    description:
      'Whey is the liquid remaining after milk has been curdled and strained during cheese production. If microbial/vegetable enzymes were used, whey is Halal; if porcine or non-zabiha calf rennet was used, it becomes Mushbooh/Haram.',
    uses: ['Dairy flavor in snacks', 'Baked goods browning', 'Chocolate filler'],
    aliases: ['whey', 'sweet whey', 'whey protein'],
  },
  {
    id: 'natural-flavors',
    name: 'Natural Flavors',
    status: 'Mushbooh',
    shortDesc: 'Unspecified flavor extracts; may use alcohol carriers or animal derivatives.',
    description:
      'Natural flavors can be extracted from botanicals, spices, fruit, or animal sources, and are occasionally carried in ethyl alcohol. Marked Mushbooh unless confirmed plant-based and alcohol-free.',
    uses: ['Aroma and taste enhancement'],
    aliases: ['natural flavour', 'natural flavorings', 'flavourings'],
  },
  {
    id: 'vanilla-extract',
    name: 'Vanilla Extract',
    status: 'Mushbooh',
    shortDesc: 'Vanilla bean extract often macerated in ethyl alcohol.',
    description:
      'Pure vanilla extract is traditionally prepared by steeping vanilla pods in an ethanol-water solution (often 35% alcohol by volume). While synthetic vanillin and alcohol-free vanilla powder are Halal, standard alcohol-based vanilla extract is Mushbooh.',
    uses: ['Sweet flavoring in chocolate and baked goods'],
    aliases: ['pure vanilla extract'],
  },
  {
    id: 'enzymes',
    name: 'Enzymes (Unspecified)',
    status: 'Mushbooh',
    shortDesc: 'Coagulating or dough enzymes that can be microbial or animal-sourced.',
    description:
      'Food enzymes used in cheese, crackers, and bread can originate from microbial fermentation (Halal), plants (Halal), or animal stomachs/pancreas (Haram if porcine or non-zabiha). Verify microbial origin.',
    uses: ['Cheese coagulation', 'Dough conditioning'],
    aliases: ['rennet', 'cheese enzymes', 'animal enzymes'],
  },
  {
    id: 'milk-protein',
    name: 'Milk Protein',
    status: 'Halal',
    shortDesc: 'Pure dairy protein concentrate isolated from cow milk.',
    description:
      'Milk protein concentrates isolated through ultrafiltration of pasteurized cow milk without animal-derived rennet are Halal and widely used in biscuits and nutrition bars.',
    uses: ['Texture and nutrition in biscuits', 'Dairy enrichment'],
    aliases: ['milk proteins', 'skimmed milk powder', 'cultured nonfat milk'],
  },
  {
    id: 'ethyl-alcohol',
    name: 'Alcohol / Ethanol',
    status: 'Haram',
    shortDesc: 'Intoxicating beverage alcohol or added ethanol.',
    description:
      'Added beverage alcohol (wine, rum, liqueur, beer, or intoxicating ethanol) is strictly Haram in Islamic dietary law.',
    uses: ['Flavor solvent', 'Preservative in certain European cakes'],
    aliases: ['ethanol', 'wine', 'rum', 'liqueur', 'beer', 'brandy'],
  },
];

export function findIngredientByNameOrCode(query: string): IngredientDetail | undefined {
  const norm = query.trim().toLowerCase();
  if (!norm) return undefined;
  return ECODES_DATA.find(
    (item) =>
      item.id === norm ||
      item.code?.toLowerCase() === norm ||
      item.name.toLowerCase() === norm ||
      item.aliases?.some((a) => a.toLowerCase() === norm)
  );
}
