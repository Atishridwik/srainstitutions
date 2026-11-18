export type Crop = readonly [number, number, number, number];
export type MediaLayout = "desktop" | "mobile";
export type MediaSource = { url: string; width: number; height: number };
export type MediaSlot = {
  id: string; section: string; label: string; alt: string; kind: "photo" | "object" | "logo";
  desktop: MediaSource; mobile: MediaSource; caption?: string;
};

function photo(id: string, section: string, label: string, n: number, d: Crop, m: Crop, caption?: string, kind: MediaSlot["kind"] = "photo"): MediaSlot {
  const source = (crop: Crop, layout: string) => ({ url: `/images/school/s${n}-${layout}-${crop.join("-")}.webp`, width: crop[2], height: crop[3] });
  return { id, section, label, alt: label, kind, desktop: source(d, "d"), mobile: source(m, kind === "object" ? "d" : "m"), caption };
}

export const mediaCatalog: MediaSlot[] = [
  { id: "school-logo", section: "Brand", label: "School logo", alt: "SRA Little Buds Academy — Success Through Endeavour", kind: "logo", desktop: { url: "/images/logo.jpeg", width: 1080, height: 1080 }, mobile: { url: "/images/logo.jpeg", width: 1080, height: 1080 } },
  photo("hero-learning", "Hero", "Teacher & Montessori learning", 1, [660,132,942,394], [40,632,856,354]),
  photo("hero-playground", "Hero", "Outdoor playground", 1, [659,537,520,192], [41,998,446,180]),
  photo("hero-shapes", "Hero", "Hands-on shape sorting", 1, [1185,537,416,192], [497,998,399,180]),
  photo("object-playgroup", "Program icons", "Playgroup stacking rings", 1, [489,788,77,91], [489,788,77,91], undefined, "object"),
  photo("object-prekg", "Program icons", "Pre-KG shape puzzle", 1, [778,796,88,77], [778,796,88,77], undefined, "object"),
  photo("object-lkg", "Program icons", "LKG illustrated book", 1, [1065,802,113,69], [1065,802,113,69], undefined, "object"),
  photo("object-ukg", "Program icons", "UKG wooden abacus", 1, [1367,793,88,83], [1367,793,88,83], undefined, "object"),
  photo("why-discovery", "Why Little Buds", "Hands-on discovery", 2, [61,278,508,313], [56,338,829,241]),
  photo("why-attention", "Why Little Buds", "Attention to each child", 2, [585,278,507,313], [57,771,828,226]),
  photo("why-care", "Why Little Buds", "Care in the details", 2, [1107,278,508,313], [56,1183,829,199]),
  photo("philosophy-pouring", "Our Philosophy", "Pouring water activity", 3, [22,306,944,538], [20,398,900,509], "REAL ACTIVITY: POURING WATER"),
  photo("program-playgroup", "Programs", "Playgroup learning", 4, [31,247,411,291], [30,310,405,295]),
  photo("program-prekg", "Programs", "Pre-KG learning", 4, [844,247,409,291], [30,632,405,289]),
  photo("program-lkg", "Programs", "LKG learning", 4, [31,559,411,277], [30,945,405,269]),
  photo("program-ukg", "Programs", "UKG learning", 4, [845,559,408,277], [30,1239,405,272]),
  photo("day-welcome", "School Life", "A warm welcome", 5, [30,294,413,426], [51,370,449,273]),
  photo("day-discover", "School Life", "Explore & discover", 5, [452,345,380,379], [51,683,449,270]),
  photo("day-play", "School Life", "Move & make friends", 5, [847,293,387,420], [50,992,450,237]),
  photo("day-create", "School Life", "Create & express", 5, [1241,324,402,400], [51,1268,449,257]),
  photo("campus-classroom", "Campus & Safety", "Welcoming classrooms", 6, [13,249,1004,518], [20,443,903,449], "Welcoming classrooms"),
  photo("campus-play", "Campus & Safety", "Indoor & outdoor play", 6, [1024,249,636,241], [20,908,443,255], "Indoor & outdoor play"),
  photo("campus-arrival", "Campus & Safety", "Thoughtful arrival routines", 6, [1024,497,636,270], [477,908,446,255], "Thoughtful arrival routines"),
  photo("gallery-learning", "Gallery", "Learning by doing", 7, [13,273,721,297], [23,454,439,345]),
  photo("gallery-art", "Gallery", "Art & expression", 7, [749,272,352,298], [481,454,437,345]),
  photo("gallery-outdoors", "Gallery", "Outdoor exploration", 7, [1115,272,544,298], [23,820,439,319]),
  photo("gallery-story", "Gallery", "Story time", 7, [13,584,510,260], [481,820,437,319]),
  photo("gallery-building", "Gallery", "Building together", 7, [538,584,671,260], [23,1159,439,327]),
  photo("gallery-discovery", "Gallery", "Curious discoveries", 7, [1225,584,434,260], [481,1159,437,327]),
  photo("contact-campus", "Contact", "School entrance", 9, [1278,590,350,214], [400,1250,492,277]),
];

export const mediaSections = [...new Set(mediaCatalog.map(slot => slot.section))];
export const mediaById = new Map(mediaCatalog.map(slot => [slot.id, slot]));
const mediaBySource = new Map(mediaCatalog.map(slot => [slot.desktop.url, slot]));
export function findMediaSlot(desktopUrl: string) { return mediaBySource.get(desktopUrl); }
