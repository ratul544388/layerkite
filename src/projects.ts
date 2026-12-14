// Copy an entry and use a unique id. Covers default to public/images/<id>.webp.
// Set image to a filename like "shop.jpg" to override it. Each platform gets a filter.
type Project = {
  id: string;
  name: string;
  platform: string;
  description: string;
  url: string;
  featured?: boolean;
  image?: string;
  screenshot?: boolean;
};

export const projects: Project[] = [
  {
    id: "turban-glory",
    name: "Turban Glory",
    platform: "Wix",
    description: "A Canadian turban store with custom lengths, stitching options, and gift hampers.",
    url: "https://www.turbanglory.com/",
    featured: true,
  },
  {
    id: "the-ai-mall",
    name: "The AI Mall",
    platform: "Wix",
    description: "A course storefront that takes learners from browsing AI tools to opening their own library.",
    url: "https://www.theaimall.ai/",
    featured: true,
  },
  {
    id: "green-oasis",
    name: "Green Oasis Outdoor",
    platform: "Wix",
    description: "A seasonal landing page with upfront pricing and a quick way to request a cleanup quote.",
    url: "https://www.greenoasisoutdoor.com/leaf-removal",
    featured: true,
  },
  {
    id: "untapped-60",
    name: "Untapped 60",
    platform: "Wix",
    description: "A resilience platform connecting the founders’ stories with their book and online courses.",
    url: "https://www.untapped60.com/",
    featured: true,
  },
  {
    id: "self-love",
    screenshot: true,
    name: "The Gift of Self Love",
    platform: "Wix Studio",
    description: "A space for families and educators to explore books, workshops, and giving programs.",
    url: "https://www.thegiftofselflove.org/",
  },
  {
    id: "aspinhaus",
    screenshot: true,
    name: "Aspinhaus",
    platform: "Squarespace",
    description: "A furnished rental site with a Hostaway integration for availability and direct bookings.",
    url: "https://www.aspinhaus.com/",
  },
  {
    id: "goldenglow",
    screenshot: true,
    name: "GoldenGlow Auto Spa",
    platform: "Squarespace",
    description: "A detailing site where Orlando drivers can compare services and book a visit.",
    url: "https://www.goldenglowautospa.com/",
  },
  {
    id: "vwa1",
    screenshot: true,
    name: "VWA1 Foundation",
    platform: "Wix Studio",
    description: "A rare disease foundation site with research, family resources, and searchable FAQs.",
    url: "https://vwa1foundation.wixstudio.com/vwa1",
  },
];

export const email = "ratul.layerkite@gmail.com";
export const whatsapp = "https://wa.me/8801815555105";
