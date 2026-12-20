import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const SITE_ORIGIN = "https://www.poxiol.com";
// V6: only the root uses the canonical buyer-facing title for sharing.
const ROOT_TITLE = "Custom Teamwear Manufacturer for Teams & Brands | POXIOL";
const ROOT_DESCRIPTION = "Custom teamwear for teams, schools, clubs, brands and resellers. Explore uniforms, request a free mockup and discuss your next teamwear project with POXIOL.";
const HOME_TITLE = "Custom Teamwear & Sports Uniforms Manufacturer | POXIOL";
const HOME_DESCRIPTION =
  "Custom basketball, soccer and baseball uniforms for clubs, schools, youth programs, sports brands and distributors.";
const OUTPUT_DIRECTORY = path.resolve(process.env.POXIOL_OUTPUT_DIR ?? "out");

const PAGES = [
  // Track & Field now owns a landing page, so the discovery card links to it and
  // the CollectionPage ItemList names it alongside the other canonical sports.
  ["/products/", "Custom Teamwear by Sport & Wearing Scenario | POXIOL", "Explore POXIOL custom teamwear by sport or wearing scenario. Product construction, material, quantity and timing are confirmed after project review.", "Custom Teamwear by Sport and Wearing Scenario", "https://www.poxiol.com/products/", "7813b98cb851d3ccac9a67d3c9c6666081d258585291a12c4a8392c8baee3dfb", 3, "41c2257d3f28039729413a085a7e87b4add9609113fc8b4a4d1cc7a5a2a7c9d1", "d8c7e920f08c12fbe1f917b59c66a7fb5fe5ba45161941c86b59ee78f6f53d63"],
  // Four buyer questions render as visible copy. The graph stays breadcrumb +
  // service, because this product family is pinned to one ld+json script.
  ["/products/running-track-uniforms/", "Running & Track Uniforms for Teams | POXIOL", "Plan custom running and track uniforms for clubs, schools or sportswear brands. Review singlet and shorts options, fit, artwork, quantity and delivery needs.", "Running & Track Uniforms", "https://www.poxiol.com/products/running-track-uniforms/", "51a60cd60dd5cc99dafb6e0bfa341923ad009357502d23aa5917880a5fc106e0", 1, "59e17b92b1bcc9a969e0f36f8f0db3f753956aafb03cf428f43b84cf46aa353a", "98e18f8bc5579d4b37f3f9528fea7bb102b500a201ffd4d1db5f3baf3d756f87"],
  ["/products/warm-up-wear/", "Warm-Up Wear and Team Tracksuits | POXIOL", "Plan custom warm-up wear for teams, clubs, schools or sportswear brands. Review jacket and trouser configuration, fit, branding, quantity and delivery needs.", "Warm-Up Wear", "https://www.poxiol.com/products/warm-up-wear/", "9450945eedd46f75eca72ee63e49b4d6848c934144af4f5902023b324940aa0b", 1, "d6e0bc920e455ead8630194a8d5148c7f2e0f95dbe8d3eaabae66865db70a039", "750ea99271d9cae13165a0edfbf98069ba29d5fad1d2efae143028691fad877a"],
  // Filter six redirected guide cards and use the surviving QC destination directly.
  ["/resources/", "Teamwear Knowledge Center | Buying Guides & Specs", "Buying guides, fabric and sizing specs, and manufacturing know-how for custom teamwear buyers, written for clubs, schools, brands and distributors.", "Teamwear Knowledge & Buying Guides", "https://www.poxiol.com/resources/", "52a0506215589a233c29cade61747bdcae221e8b8aa302d0a9609972f7dc4363", 3, "6749903f35dfdb6e9f1e8ea07ea6fbcc7ba7b243c9ceaa3cff6d771276943728", "f2fdbda7cf8ed7c1bb584c91e9b45d7d0a2aa984a234c01265f610d097ac6ad5"],
  // V7.4 labels all five briefs as planning scenarios and removes unverified outcome claims.
  ["/projects/", "Teamwear Planning Scenarios | POXIOL", "Explore planning scenarios for custom teamwear briefs, sample review, quality checkpoints, packing needs and target delivery windows.", "Teamwear Planning Scenarios", "https://www.poxiol.com/projects/", "d98406babddb699a77c4b10ba929b504bfd77cbed383da546f29e32440a88d62", 2, "17573217d120de11931e6befcf356df3ba36aa2d6c736e7d6175566866d51217", "81b3c2d5bef979a01169d9941b5b26359a42f5fa385110f6b88318e33efed9e6"],
  ["/blog/", "Teamwear Ordering Checklists | POXIOL Blog", "Articles on teamwear sourcing, fabric selection, printing methods, sampling and production planning for clubs, schools and sportswear brands.", "Teamwear Ordering Checklists", "https://www.poxiol.com/blog/", "343cd736874b1f714c6dac577507ead3c3d3c95d331a07ee6f10dd6d6e5fd091", 3, "6749903f35dfdb6e9f1e8ea07ea6fbcc7ba7b243c9ceaa3cff6d771276943728", "a31f3b8ec0417abc365a6524878d001c529cdf9369cfe50d9fef0e87cf7742ea"],
  // The published FAQ keeps all 51 questions; reviewed answers change visible text and FAQPage together.
  ["/faq/", "Frequently Asked Questions | Custom Teamwear FAQ | POXIOL", "Find answers to common questions about custom teamwear manufacturing, MOQ, production times, printing methods and sportswear fabrics at POXIOL.", "Frequently Asked Questions", "https://www.poxiol.com/faq/", "d0da224cd63077165f9dde1d3d107b91c8316cf4b7e8eb2f09f1c525a21865e9", 2, "6749903f35dfdb6e9f1e8ea07ea6fbcc7ba7b243c9ceaa3cff6d771276943728", "0657147b9b42aec1f415b878257333da96151b088feaa3357fbce7c288e6d3e3"],
  ["/fabric-guide/", "Sportswear Fabric Guide: Mesh, Interlock & More | POXIOL", "Compare mesh, interlock, bird eye, quick-dry polyester and spandex fabrics by breathability, stretch, durability and printing fit for custom teamwear.", "Sportswear Fabric Guide For Custom Teamwear", "https://www.poxiol.com/fabric-guide/", "3f515ba317a6911578fb4d04db59874f14bac4efacac70a57bc6e8293667f622", 2, "8dfda5577fe47827ab376e6b344f0bc333afc350d4e6c6be6e095c4438225ccb", "3333d2adc12d72580d1599dde3ad52a06786d4c29f6f895b1863c3cf349d2e0f"],
  ["/printing-guide/", "Sportswear Printing Guide | Sublimation & Embroidery", "Compare sublimation, screen printing, embroidery and heat transfer for custom teamwear, basketball uniforms and soccer kits before you specify.", "Sportswear Printing Guide For Custom Teamwear", "https://www.poxiol.com/printing-guide/", "90bb11317da95868496c5b3df88947045c3f82309062fe87e3214a46333d858b", 1, "8dfda5577fe47827ab376e6b344f0bc333afc350d4e6c6be6e095c4438225ccb", "d1bb52f3994e630247fd8d71e04a8f46a1f36bdc51d2a090d2e57231677990d1"],
  ["/certificates-testing/", "Certificates & Testing | Teamwear Quality Documents", "Review POXIOL custom teamwear quality documents, fabric testing options, inspection records and verified production evidence for B2B sportswear buyers.", "Certificates & Testing for Custom Teamwear Buyers", "https://www.poxiol.com/certificates-testing/", "29bc93d49b344125b5488c8ff7f27eb571930e347563e675d1661b448ccbe8ce", 3, "42817471393fddf4bdab0340b61c8424e382b7f72eb737dd7f2fbdb55fcbde0d", "757798a4f25bb7a6503b2e6056e031532a6f6e56fe3f1c11e32f8f648549d5ff"],
  ["/shipping-after-sales/", "Shipping and After-Sales Process | POXIOL", "Review POXIOL production planning, shipping confirmation, tracking updates and the project-specific order issue review process.", "Shipping and After-Sales Process", "https://www.poxiol.com/shipping-after-sales/", "eb2b38fa7b3c4f7fc982b321bf1d4323f2020056299a54f63e48dabae483fffa", 1, "17573217d120de11931e6befcf356df3ba36aa2d6c736e7d6175566866d51217", "77f1ad86c0c353cce7b969849c0d6703dcf7b93ed76324e8ae99d41ccc087cbe"],
  ["/design-gallery/", "Custom Teamwear Design Gallery | POXIOL Inspiration", "Explore our collection of custom basketball uniforms, soccer kits, and training wear designs. Get inspiration for your team's next look with POXIOL.", "Custom Teamwear Design Inspiration", "https://www.poxiol.com/design-gallery/", "9ca6ae615b7447c84b77449c5d289c32bcbd913bb0acda5badac9caff94ae060", 2, "e726020f6f0f178e8a29204b3174c2749c846b776c0bd75cf49940c02536614b", "a31e6c362ecf349d24087dc3afa47d5dc26a3f44682ec0c26b5b9b4f5720db24"],
  ["/guides/oem-odm-sportswear-manufacturing-guide-for-brands/", "OEM vs ODM Sportswear: A Decision Guide for Brands | POXIOL", "Compare OEM and ODM paths for a custom sportswear project. Use a practical decision matrix and project brief checklist before requesting a quote.", "OEM vs ODM Sportswear: A Decision Guide for Brands", "https://www.poxiol.com/guides/oem-odm-sportswear-manufacturing-guide-for-brands/", "793d3cdac71082f40c14d78cefd892beee2724f07e4deb13279089da2cf2d68c", 1, "16419d1fb42f40ae705653ef3f4ff45c6ecb92450f640ea59644583151395dfb", "dc761a95d4cd035e0f387e9bb3b4fbf7ea7af7c581a2f7cfdb41d5477fc33253"],
  ["/privacy-policy/", "Privacy Policy | POXIOL", "How POXIOL handles project inquiry information submitted by B2B custom teamwear buyers, including what we collect and how long we keep it.", "Privacy Policy", "https://www.poxiol.com/privacy-policy/", "f9f5ef6a687f6a0faef38b192ab5368b1f99d727bbc19d5c73fa6e280d25c5a9", 1, "6749903f35dfdb6e9f1e8ea07ea6fbcc7ba7b243c9ceaa3cff6d771276943728", "c2d78d4c7a624fc4bb9979619a3453209e41bc05f92e687a3c99610b73cefa26"],
  ["/terms/", "Terms | POXIOL", "General website and inquiry terms for POXIOL custom teamwear buyers, covering quotes, samples, production schedules and order changes.", "Terms", "https://www.poxiol.com/terms/", "447fa4e170f591a3421d36b52d3b5f1ab3cbb4402b016f02b8ec80e4377e76d8", 2, "6749903f35dfdb6e9f1e8ea07ea6fbcc7ba7b243c9ceaa3cff6d771276943728", "dc0ee376330f101e4679fbabfc9831e9792837ba8123d0b366d07266176b83e8"],
  ["/intellectual-property-policy/", "Intellectual Property Policy | POXIOL", "POXIOL only supports buyer-owned, original or properly authorized artwork for custom teamwear production, including logos, prints and embroidery files.", "Intellectual Property Policy", "https://www.poxiol.com/intellectual-property-policy/", "f742e32acbb354c533be63add6b7b62d1869b3def75af5c41a958fb33595e315", 2, "6749903f35dfdb6e9f1e8ea07ea6fbcc7ba7b243c9ceaa3cff6d771276943728", "eff2dc75d75f7098aa92552c75a783134ae5d9b4bf338b806af4e3a66816eca4"],
  // Buyer V2 retains the canonical and 3 schemas, maps all quote and sample links to Training Sets.
  ["/products/training-wear/", "Custom Training Wear & Team Tracksuits | POXIOL", "Order custom training tops, warm-up jackets and tracksuits for clubs, schools and brands. Compare set prices, fabric options and sample details.", "Custom Training Wear", "https://www.poxiol.com/products/training-wear/", "22453b00657e001486e82a30c9d3e99b7b0c2ab98650590f342977d4380bb22e", 3, "4f020c406226f01bf2b17c5d4861e90a86894941bee5baf5228a097989c24569", "7b402f8ed3f175a4f9e260dad28971756601e80e02ab771396bb247d88d78ca7"],
  ["/products/hoodies-jackets/", "Custom Hoodies & Jackets Manufacturer | POXIOL", "Custom team hoodies, jackets, and outerwear for clubs and brands. POXIOL offers high-color sublimation. Sample timing is confirmed after project review.", "Hoodies & Jackets", "https://www.poxiol.com/products/hoodies-jackets/", "07e0bd83261f697842910704fb61725060fb28fcb3d4b314c2e2a69f32124d6b", 3, "c7ba6d2a45e97638b1c985cda181c56e88065facc8afedc429cc0639d984c122", "4ccbdd6bd68744970253f5dcac4972540e1addbfa2a3a9fab8672d28501a7758"],
  ["/products/team-accessories/", "Custom Team Socks, Bags & Accessories Manufacturer | POXIOL", "Custom team socks, bags and accessories that complete your kit. Colour matching and quality checks before shipment, planned around your project.", "Team Accessories", "https://www.poxiol.com/products/team-accessories/", "ba63c7632617fd12bf0f6e2ba5f65d5d338bb13a6c4be6e71c8b7b7db47c3cd1", 3, "db6823167eadd1bbe03bb933c7a14520445ce72916f30870d82ed3ff358bf6f9", "76554514671b5c6c09a6ba10016e1c8e5a45760b0e4be8bd5d4c28a85343d2c7"],
];

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)));
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([:\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, decodeHtml(value)]));
}

function metaValues(html, key, value) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag)).filter((entry) => entry[key] === value).map((entry) => entry.content);
}

function linkValues(html, rel) {
  return [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attributes(tag)).filter((entry) => entry.rel === rel).map((entry) => entry.href);
}

function elementText(html, tagName) {
  const match = html.match(new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i"));
  assert.ok(match, `Missing <${tagName}>`);
  return decodeHtml(match[1].replace(/<[^>]*>/g, "").trim());
}

function one(values, label) {
  assert.equal(values.length, 1, `${label} must occur exactly once`);
  return values[0];
}

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

function outputFileForRoute(route) {
  return path.join(OUTPUT_DIRECTORY, ...route.split("/").filter(Boolean), "index.html");
}

async function readOutput(route) {
  return readFile(outputFileForRoute(route), "utf8");
}

function paritySnapshot(html) {
  const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(([, json]) => JSON.parse(json));
  const inquiryHrefs = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi)].map(([, href]) => decodeHtml(href)).filter((href) => /(?:get-quote|free-mockup|wa\.me|mailto:)/i.test(href));
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
  const visibleText = decodeHtml(body.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
  return {
    robots: metaValues(html, "name", "robots"),
    schemaHash: digest(JSON.stringify(schemas)),
    schemaCount: schemas.length,
    inquiryHash: digest(JSON.stringify(inquiryHrefs)),
    formCount: [...html.matchAll(/<form\b/gi)].length,
    visibleTextHash: digest(visibleText),
  };
}

// The full V7.4 page is checked first. Reverse only the new training copy to
// keep every historical choice, planning, FAQ and inquiry snapshot intact.
function beforeTrainingPurchasingUpdate(html) {
  const question = "How can I reorder one part of a team tracksuit?";
  const answer = "Send the approved set reference and mark which jackets or pants you need by size. Keep the original trim and fabric references. Ask to compare the new colour against the retained garment and check the minimum for that piece before ordering.";
  const entry = {"@type":"Question", name:question, acceptedAnswer:{"@type":"Answer", text:answer}};
  const faq = one([...html.matchAll(/<details\b[^>]*>[\s\S]*?<\/details>/gi)]
    .map(([block]) => block).filter(block => block.includes(question) && block.includes(answer)), "Training replacement FAQ");
  return html.replace(faq, "").replace("," + JSON.stringify(entry), "")
    .replace("List player and staff quantities by style, colour and size. Ask if youth and adult sizes count together and if spare jackets or pants have separate minimums.",
      "Ask for the bulk minimum by style and colour, including the proposed size mix.")
    .replace(/<a\b[^>]*href="\/customization\/fabric-options\/"[^>]*>Check fabric options for each layer[\s\S]*?<\/a>/, "")
    .replace(/<a\b[^>]*href="\/customization\/logo-name-number\/"[^>]*>Plan names, initials and numbers[\s\S]*?<\/a>/, "");
}

test("V7.5 core uniform specifications and FAQs retain inquiry links and schema counts", async () => {
  const pages = [
    ["/products/soccer-jerseys/", "fe0d889b813605ca1dd818b99f0b93b5cdf1b9110c2637150d19bdf8c5b8f644", "cd978b6c00f7f0321a65c77f3d000f120ddfaa8362c53c29c4ae81a6c9decfff", "8799ede7ce9d9af22193d5678fcf96bb334aa24dc848a9bd899895ce7beb4216"],
    ["/products/basketball-uniforms/", "a26154b85d86551b5d64014a1381ef1fbb7a6aaab50ef5706bdd15bfb3fe1aeb", "273566f2599a1384314fbb478162e01e08cb446b14a60243ba761e44034fe76d", "732e57de30a37cc5d3e21180b6ea20a8b08bbb825d946d981a378b324ea13378"],
    ["/custom-baseball-softball-uniforms/", "8c41893317a171d6fcc92aea3cf0dafdb60d6f19cc4aa3ea0c6144c8b74920c5", "d9851a28f1140c159d8ae248f72f082d962a3c82177f7e3dfef5b9db27c263c7", "3d824868da4d01cf1c28d67b5f8a5afa0053c1c2d69387ab8fd5888859418dbd"],
  ];
  for (const [route, schemaHash, inquiryHash, visibleTextHash] of pages) {
    assert.deepEqual(paritySnapshot(await readOutput(route)), {
      robots: [], schemaHash, schemaCount: 3, inquiryHash, formCount: 0, visibleTextHash,
    }, route + " V7.5 purchasing content");
  }
});

test("all 19 Stage 2 outputs mirror exact existing metadata into Open Graph", async () => {
  assert.equal(PAGES.length, 19);
  assert.equal(new Set(PAGES.map(([route]) => route)).size, 19);

  for (const [route, title, description, h1, canonical, schemaHash, schemaCount, inquiryHash, visibleTextHash] of PAGES) {
    const html = await readOutput(route);
    assert.equal(elementText(html, "title"), title, `${route} title`);
    assert.equal(one(metaValues(html, "name", "description"), `${route} description`), description);
    assert.equal(one(linkValues(html, "canonical"), `${route} canonical`), canonical);
    assert.equal(elementText(html, "h1"), h1, `${route} H1`);
    assert.equal(one(metaValues(html, "property", "og:title"), `${route} og:title`), title);
    assert.equal(one(metaValues(html, "property", "og:description"), `${route} og:description`), description);
    assert.equal(one(metaValues(html, "property", "og:url"), `${route} og:url`), canonical);
    assert.equal(one(metaValues(html, "property", "og:type"), `${route} og:type`), "website");
    assert.equal(one(metaValues(html, "property", "og:site_name"), `${route} og:site_name`), "POXIOL Teamwear");
    assert.deepEqual(metaValues(html, "property", "og:image"), [], `${route} must not gain og:image`);
    const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>") + "</footer>".length);
    assert.equal((footer.match(/<address\b/g) ?? []).length, 1, `${route} must have one footer company block`);
    const copyrightAt = footer.indexOf("© 2026 POXIOL Teamwear. All rights reserved.");
    assert.ok(copyrightAt >= 0, `${route} copyright row must remain`);
    assert.ok(footer.indexOf("<address") > copyrightAt, `${route} company block must follow the copyright row`);
    assert.equal(one(metaValues(html, "name", "twitter:card"), `${route} twitter:card`), "summary");
    assert.equal(one(metaValues(html, "name", "twitter:title"), `${route} twitter:title`), route === "/projects/" ? title : HOME_TITLE);
    assert.equal(one(metaValues(html, "name", "twitter:description"), `${route} twitter:description`), route === "/projects/" ? description : HOME_DESCRIPTION);
    const original = { robots: [], schemaHash, schemaCount, inquiryHash, formCount: 0, visibleTextHash }
    if (route === '/products/training-wear/') {
      assert.deepEqual(paritySnapshot(html), {...original,
        schemaHash:'3b73ed6360a4f05b121e5aeb2a065f845b3bd43a32ffff59dc238fc320d7fb27',
        inquiryHash:'06012b6e9f57dedb6525f94652a73bca2484568b81b68264120f09d4659c47f4',
        visibleTextHash:'b505458e2b1740459c693e5d7dd8f0b57396739629320c2317df1bd4cfe75234',
      }, 'Training V7.4 full content, FAQ and inquiry paths');
      const training = beforeTrainingPurchasingUpdate(html);
      const v5 = training.replace(/<div class="mt-4 flex flex-wrap items-center gap-x-4 text-sm"><strong[^>]*>Selected:[\s\S]*?<\/div>/, '')
      assert.notEqual(v5,training,'The training choice must be visible')
      assert.deepEqual(paritySnapshot(training), {...original,
        inquiryHash:'06012b6e9f57dedb6525f94652a73bca2484568b81b68264120f09d4659c47f4',
        visibleTextHash:'e0051da542ed279e960999d4f27860c2cc9dc343bb0672a69add03104fd1c895',
      })
      // V3 adds exactly one planning section. Protect both the V2 page without it
      // and the complete new copy and link list, including the kit planner.
      const withoutPlanner = v5.replace(/<section id="order-planning"[\s\S]*?<\/section>/, '')
      assert.notEqual(withoutPlanner,v5)
      assert.deepEqual(paritySnapshot(withoutPlanner), original, 'V2 training content must stay intact')
      assert.deepEqual(paritySnapshot(v5), {...original,
        inquiryHash:'06012b6e9f57dedb6525f94652a73bca2484568b81b68264120f09d4659c47f4',
        visibleTextHash:'1b40a42f4ff46451e3b07cbfe360f17fa5ac1b8a1840aa288f8f7dbcb8b19c2d',
      })
    } else if (route === '/products/running-track-uniforms/') {
      // Canonical product spelling including "&" in the form and WhatsApp links.
      assert.deepEqual(paritySnapshot(html), {...original,
        inquiryHash:'e3d2e44719ae641fd48a1b5b286ecb1e6da7aea2249583ce828cb1e8a411e3f2',
      })
    } else {
      assert.deepEqual(paritySnapshot(html), original, route + ' non-OG parity')
    }
  }
});

test("homepage Open Graph and Twitter mirror the canonical SEO copy", async () => {
  const html = await readOutput("/");
  assert.equal(one(metaValues(html, "property", "og:title"), "home og:title"), ROOT_TITLE);
  assert.equal(one(metaValues(html, "property", "og:description"), "home og:description"), ROOT_DESCRIPTION);
  assert.deepEqual(metaValues(html, "property", "og:url"), [SITE_ORIGIN + "/"]);
  assert.equal(elementText(html, "title"), ROOT_TITLE);
  assert.deepEqual(metaValues(html, "name", "description"), [ROOT_DESCRIPTION]);
  assert.equal(one(metaValues(html, "name", "twitter:card"), "home twitter:card"), "summary");
  assert.equal(one(metaValues(html, "name", "twitter:title"), "home twitter:title"), ROOT_TITLE);
  assert.equal(one(metaValues(html, "name", "twitter:description"), "home twitter:description"), ROOT_DESCRIPTION);
});

test("Sitemap URLs stay unique and no indexed page uses generic Open Graph", async () => {
  const sitemap = await readFile(path.join(OUTPUT_DIRECTORY, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => decodeHtml(url));
  assert.ok(urls.includes(SITE_ORIGIN + "/"), "missing canonical home URL");
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(!urls.includes(`${SITE_ORIGIN}/products/warm-up-wear/`), "Sitemap must exclude retired Warm-Up Wear");
  assert.ok(urls.includes(`${SITE_ORIGIN}/products/training-wear/`), "Sitemap must retain Training Wear survivor");
  for (const [route] of PAGES) {
    if (route === "/products/warm-up-wear/") continue;
    assert.ok(urls.includes(`${SITE_ORIGIN}${route}`), `Sitemap missing ${route}`);
  }

  let genericCount = 0;
  for (const url of urls) {
    const route = new URL(url).pathname;
    const html = await readOutput(route);
    if (one(metaValues(html, "property", "og:title"), `${route} og:title`) === HOME_TITLE) genericCount += 1;
  }
  assert.equal(genericCount, 0);
});
