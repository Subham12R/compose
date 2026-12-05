/**
 * Testimonials shown after Sponsors on the home page: public replies to the
 * ComposeUI launch posts on X and LinkedIn. Avatars live in public/testimonials.
 * Entries alternate between the two marquee rows.
 */
export type TestimonialPlatform = "x" | "linkedin" | "github" | "website";

export interface Testimonial {
  quote: string;
  name: string;
  /** Short line under the name, e.g. "@handle" or a headline. */
  role?: string;
  /** Avatar image URL. Initials are shown when omitted. */
  avatar?: string;
  platform: TestimonialPlatform;
  /** Profile or post URL the corner icon links to. */
  href: string;
}

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    quote:
      "Excited to see ComposeUI live! The interface looks clean and intuitive, definitely a game-changer for streamlining workflows.",
    name: "Mehedi Shafayet",
    role: "@shafayeeet",
    avatar: "/testimonials/mehedi-shafayet.png",
    platform: "x",
    href: "https://x.com/shafayeeet",
  },
  {
    quote: "ComposeUI looks handy for quick builds.",
    name: "Yasser Farghal",
    role: "Digital Designer & Front-End Developer",
    avatar: "/testimonials/yasser-farghal.png",
    platform: "linkedin",
    href: "https://www.linkedin.com/search/results/people/?keywords=Yasser%20Farghal",
  },
  {
    quote:
      "Congrats on the launch. 123+ components is a solid library, the web components approach is a nice touch.",
    name: "No Subs Club",
    role: "@NoSubsClub",
    avatar: "/testimonials/nosubsclub.png",
    platform: "x",
    href: "https://x.com/NoSubsClub",
  },
  {
    quote: "Crazy introduction vdo… What a intro. And Obv. Very useful Component library.",
    name: "Sayandeep Pradhan",
    role: "@sayandeep0212",
    avatar: "/testimonials/sayandeep-pradhan.png",
    platform: "x",
    href: "https://x.com/sayandeep0212",
  },
  {
    quote: "Damnn clean asf",
    name: "Sam",
    role: "@samirande_",
    avatar: "/testimonials/samirande.jpg",
    platform: "x",
    href: "https://x.com/samirande_",
  },
  {
    quote: "Thanks bhai 🙂",
    name: "Samriddhi Sinha",
    role: "Software Engineer, Data & AI Product Engineering",
    avatar: "/testimonials/samriddhi-sinha.png",
    platform: "linkedin",
    href: "https://www.linkedin.com/search/results/people/?keywords=Samriddhi%20Sinha",
  },
];
