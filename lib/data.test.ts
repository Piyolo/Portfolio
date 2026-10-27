import { describe, expect, it } from "vitest";
import {
  capabilities,
  contactChannels,
  idCard,
  lookingFor,
  milestones,
  personalProjects,
  projects,
} from "./data";
import { accentBySlug, scrapBySlug, workSlugs } from "./work";

describe("scrapbook config", () => {
  it("has an accent, a scrap record and a short title for every project", () => {
    for (const slug of workSlugs) {
      expect(accentBySlug[slug]).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(scrapBySlug[slug].shortTitle.length).toBeGreaterThan(0);
    }
  });

  it("lists every shipped project in the scrapbook", () => {
    expect(projects.map((p) => p.slug).sort()).toEqual([...workSlugs].sort());
  });
});

describe("page one data", () => {
  it("gives the id card a holder, a role and an id", () => {
    expect(idCard.holder).toBe("Piolo V. Mangilog");
    expect(idCard.id).toMatch(/^PM-\d{4}-\d{4}$/);
    expect(idCard.photo).toBe("/profile.jpg");
    expect(idCard.maskedPhoto).toBe("/profile-masked.jpg");
  });

  it("describes three capabilities with two proof points each", () => {
    expect(capabilities).toHaveLength(3);
    for (const c of capabilities) {
      expect(c.proof).toHaveLength(2);
      expect(c.num).toMatch(/^0[1-3]$/);
    }
  });

  it("lists four milestones and four contact channels", () => {
    expect(milestones).toHaveLength(4);
    expect(contactChannels).toHaveLength(4);
    expect(lookingFor).toHaveLength(3);
  });
});

describe("side projects", () => {
  it("gives every side project a live url and a video path", () => {
    for (const p of personalProjects) {
      expect(p.url).toMatch(/^https:\/\//);
      expect(p.video).toBe(`/showcase/personal/${p.slug}.webm`);
    }
  });
});
