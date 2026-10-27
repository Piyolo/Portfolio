import type { ReactNode } from "react";

/**
 * Page one is a stack of full-width sections: hero, about me, what I do,
 * skills, experience, milestones.
 *
 * The ID badge lives inside the "about me" section, not here — the
 * professional portrait and the badge belong with the About section only,
 * so they are gone by the time the What I Do band arrives.
 */
export default function AboutLayout({ children }: { children: ReactNode }) {
  return <main id="main" className="relative z-10">{children}</main>;
}
