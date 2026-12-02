import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { githubSlug } from "@/lib/heading-ids";
import { contentUrl, getContent, getDoc, IGNORED_IMAGES, IMAGE_EXT, loadContent } from "@/lib/content";

const content = getContent();

describe("content loader (real notes)", () => {
  it("has unique, URL-safe slugs and a title for every doc", () => {
    const slugs = content.docs.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of content.docs) {
      expect(d.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/);
      expect(d.title.trim()).not.toBe("");
    }
  });

  it("maps a README to its folder URL and returns undefined for a missing doc", () => {
    expect(getDoc("fundamentals")?.file).toBe("01-fundamentals/README.md");
    expect(getDoc("fundamentals/overview")?.file).toBe("README.md");
    expect(getDoc("does/not/exist")).toBeUndefined();
  });

  it("hides the Project Architecture section from the overview", () => {
    const body = getDoc("fundamentals/overview")!.body;
    expect(body).not.toContain("Project Architecture");
    expect(body).toContain("Prerequisites");
  });

  it("resolves every note-to-note link, including #section anchors", () => {
    const ids = (body: string) => {
      let fence = false;
      return body.split("\n").flatMap((l) => {
        if (/^\s*(```|~~~)/.test(l)) fence = !fence;
        const h = !fence && l.match(/^#{1,6}\s+(.*)$/);
        return h ? [githubSlug(h[1].replace(/[`*_]|\[([^\]]*)\]\([^)]*\)/g, "$1"))] : [];
      });
    };
    const bad: string[] = [];
    for (const d of content.docs)
      for (const [, url, hash] of d.body.matchAll(/\]\((\/docs\/[^)#\s]+)(?:#([^)\s]+))?\)/g)) {
        const target = getDoc(url.slice(6));
        if (!target) bad.push(`${d.slug} → ${url}`);
        else if (hash && !ids(target.body).includes(hash)) bad.push(`${d.slug} → ${url}#${hash}`);
      }
    expect(bad).toEqual([]);
  });

  it("links a folder without a README to its first note", () => {
    expect(getDoc("fundamentals/overview")!.body).toContain("](/docs/core-techniques/zero-shot-prompting)");
  });

  it("never titles a doc 'Concept'", () => {
    expect(content.docs.filter((d) => d.title === "Concept")).toEqual([]);
  });

  it("shows every repo image on at least one page", () => {
    const images = content.assets.filter((a) => IMAGE_EXT.includes(path.extname(a).toLowerCase()) && !IGNORED_IMAGES.includes(a));
    const missing = images.filter((a) => {
      const url = contentUrl(a);
      return !content.docs.some((d) => d.body.includes(url) || d.images.some((i) => i.src === url));
    });
    expect(missing).toEqual([]);
  });

  it("never exposes website, .git or .claude files as assets", () => {
    expect(content.assets.filter((a) => /^(website|\.git|\.claude)\//.test(a) || a.includes("/node_modules/"))).toEqual([]);
  });
});

describe("content loader (fixture)", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
  const write = (rel: string, text = "") => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  };
  write("README.md", "# Repo\n\nRoot readme paragraph that is long enough.");
  write("01_Intro/concept.md", "# Concept\n\nSome intro text here for the page.");
  write("01_Intro/validation-vs-sanitization.md", "# Validation\n\nSee [missing](./nope.md) and [intro](./concept.md).");
  write("01_Intro/validation.svg", "<svg/>");
  write("01_Intro/diagrams/flow.svg", "<svg/>");
  write("01_Intro/empty.md", "");
  write("website/secret.svg", "<svg/>");
  const c = loadContent(root);

  it("gives an image-only folder its own page with its diagram", () => {
    const d = c.docs.find((x) => x.slug === "intro/diagrams");
    expect(d?.images.map((i) => i.src)).toEqual(["/content/01_Intro/diagrams/flow.svg"]);
  });

  it("places an image on the doc whose file name contains its words", () => {
    expect(c.docs.find((d) => d.slug === "intro/validation-vs-sanitization")?.images[0]?.src).toBe("/content/01_Intro/validation.svg");
  });

  it("titles concept.md after its folder and rewrites/drops note links", () => {
    expect(c.docs.find((d) => d.slug === "intro/concept")?.title).toBe("Intro");
    const body = c.docs.find((d) => d.slug === "intro/validation-vs-sanitization")!.body;
    expect(body).toContain("[intro](/docs/intro/concept)");
    expect(body).toContain("See missing and");
  });

  it("skips the website folder", () => {
    expect(c.assets).not.toContain("website/secret.svg");
  });
});
