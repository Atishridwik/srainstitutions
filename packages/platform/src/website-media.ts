export const internationalImageSlots = [
  "logo.webp", "front-1440.webp", "side-1440.webp", "aerial-1440.webp",
  "international-classroom.webp", "international-sports.webp", "international-robotics.webp",
  "classroom.webp", "student.webp", "activities.webp", "arrival.webp", "learning.webp",
  "play.webp", "lunch.webp", "home-time.webp",
].map((name) => ({
  id: name,
  path: `/images/campus/${name}`,
  label: name.replace(/(?:-1440)?\.webp$/, "").replaceAll("-", " "),
}));

export type ImageVariant = { url: string; position: { x: number; y: number } };
export type ImageSlot = { id: string; alt: string; desktop?: ImageVariant; mobile?: ImageVariant };
export const responsiveUploadWidths = [480, 768, 1080, 1440, 1920, 2560] as const;
export type HeroCopy = { eyebrow: string; title: string; body: string };
export const littleBudsHero: HeroCopy = {
  eyebrow: "Montessori-inspired kindergarten",
  title: "A happy place to learn, explore & belong.",
  body: "Playgroup to UKG in Sulur, Coimbatore.",
};
