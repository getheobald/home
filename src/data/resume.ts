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

/** A link under your name. */
export interface Link {
  label: string;
  href: string;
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
  "Hi! I'm a [placeholder: a sentence or two about who you are].",
];

// Links under your name. The resume link expects a PDF at
// public/resume.pdf. Drop your file there with that exact name.
export const links: Link[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/your-handle" },
  { label: "GitHub", href: "https://github.com/your-handle" },
  { label: "Resume", href: "/resume.pdf" },
];

export const education: Entry[] = [
  { title: "MPhil in [field], [institution]", date: "[date]" },
  { title: "B.S. in [field], [institution]", date: "[date]" },
  { title: "NOLS [course]", date: "[date]" },
  { title: "Lakeside [school]", date: "[date]" },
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

export const interests: string[] = [
  "[interest]",
  "[interest]",
  "[interest]",
];
