// ─────────────────────────────────────────────────────────────
// RESUME CONTENT
// This is the only file you need to edit to change the words on
// the homepage. The layout reads from here automatically.
//
// Rules of thumb:
//   • Text goes inside "quotes".
//   • Each { ... } is one item. Separate items with commas.
//   • To add an item, copy an existing { ... }, paste it, edit it.
//   • Order here = order on the page.
// If you make a mistake (missing comma, misspelled field), your
// editor will underline it in red and the dev server will tell you.
// ─────────────────────────────────────────────────────────────

/** One row in Education or Experience: a title on the left, a date on the right. */
export interface Entry {
  title: string;
  date: string;
}

/** A link under your name, shown as an embossed logo. */
export interface Link {
  label: string; // read aloud by screen readers, since the icon has no text
  href: string;
  icon: "linkedin" | "github" | "resume";
}

/** A project tile. Everything is optional, so an empty {} is a blank tile. */
export interface Project {
  title?: string;
  description?: string;
  href?: string;
}

export const name = {
  first: "grace",
  last: "theobald",
};

// The intro to the right of your name. Each string is one paragraph.
export const bio: string[] = [
  "Hi! I'm Grace, a 5th year undergrad at Northeastern University in Boston. " +
  "I'm studying CS and neuroscience and am super interested in how the fields both overlap and diverge.",
];

// Links under your name. The resume link expects a PDF at
// public/resume.pdf. Drop your file there with that exact name.
export const links: Link[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/gracelyn-theobald/", icon: "linkedin" },
  { label: "GitHub", href: "https://github.com/getheobald", icon: "github" },
  { label: "Resume (PDF)", href: "/resume.pdf", icon: "resume" },
];

export const education: Entry[] = [
  // { title: "MPhil in NeuroAI and Intelligent Systems, University of Cambridge", date: "Oct 2027 – Jul 2028 [Expected]" },
  { title: "B.S. in Computer Science and Behavioral Neuroscience, Northeastern University", date: "Sep 2022 – May 2027 [Expected]" },
  { title: "NOLS Alaska Mountaineering", date: "Jun 2024 – July 2024" },
  { title: "Lakeside School", date: "Sep 2018 – Jun 2022" },
];

// Same shape as education for now. We can add fields (organization,
// location, description) once you decide what experience rows show.
export const experience: Entry[] = [
  { title: "[Role], [Organization]", date: "[date]" },
  { title: "[Role], [Organization]", date: "[date]" },
];

// Three blank tiles for now. Fill one in like:
//   { title: "Glacier Mapping", description: "…", href: "https://…" },
export const projects: Project[] = [{}, {}, {}];

// A short paragraph, a couple of sentences. Replace the Latin.
export const interests =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";
