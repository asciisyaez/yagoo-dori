import { expect, test } from "@playwright/test";
import { nativeGuideBySlug, publicCardById, type PublicCard } from "@yagoo-dori/core";

const GUIDES = [
  {
    talent: "AZKi",
    cardTitle: "A Flower in Full Bloom",
    standardLeaderCardTitle: "A Flower in Full Bloom",
    guideSlug: "azki-a-flower-in-full-bloom-team-guide",
    cardSlug: "azki-a-flower-in-full-bloom-card-00013-5-uniq-0002-00",
  },
  {
    talent: "Usada Pekora",
    cardTitle: "Playful Rabbit Field",
    standardLeaderCardTitle: "Playful Rabbit Field",
    guideSlug: "usada-pekora-playful-rabbit-field-card-00019-5-uniq-0016-00-team-guide",
    cardSlug: "usada-pekora-playful-rabbit-field-card-00019-5-uniq-0016-00",
  },
  {
    talent: "Oozora Subaru",
    cardTitle: "Vibrant Sun Splash!",
    standardLeaderCardTitle: "Duckling Noon Jam",
    guideSlug: "oozora-subaru-vibrant-sun-splash-card-00012-5-uniq-0062-00-team-guide",
    cardSlug: "oozora-subaru-vibrant-sun-splash-card-00012-5-uniq-0062-00",
  },
  {
    talent: "Shirogane Noel",
    cardTitle: "Serene Wave Knight",
    standardLeaderCardTitle: "Serene Wave Knight",
    guideSlug: "shirogane-noel-serene-wave-knight-card-00022-5-uniq-0063-00-team-guide",
    cardSlug: "shirogane-noel-serene-wave-knight-card-00022-5-uniq-0063-00",
  },
  {
    talent: "Shiranui Flare",
    cardTitle: "Sparks at Sunset",
    standardLeaderCardTitle: "Sparks at Sunset",
    guideSlug: "shiranui-flare-sparks-at-sunset-card-00021-5-uniq-0064-00-team-guide",
    cardSlug: "shiranui-flare-sparks-at-sunset-card-00021-5-uniq-0064-00",
  },
  {
    talent: "Tsunomaki Watame",
    cardTitle: "Floatie Float Time",
    standardLeaderCardTitle: "Woolly Smile Festival",
    guideSlug: "tsunomaki-watame-floatie-float-time-card-00026-5-uniq-0065-00-team-guide",
    cardSlug: "tsunomaki-watame-floatie-float-time-card-00026-5-uniq-0065-00",
  },
  {
    talent: "Otonose Kanade",
    cardTitle: "Breezy Smile Chords",
    standardLeaderCardTitle: "Breezy Smile Chords",
    guideSlug: "otonose-kanade-breezy-smile-chords-card-06002-5-uniq-0066-00-team-guide",
    cardSlug: "otonose-kanade-breezy-smile-chords-card-06002-5-uniq-0066-00",
  },
  {
    talent: "Sakura Miko",
    cardTitle: "Radiant Beach Shot",
    standardLeaderCardTitle: "Radiant Beach Shot",
    guideSlug: "sakura-miko-radiant-beach-shot-card-00015-5-uniq-0067-00-team-guide",
    cardSlug: "sakura-miko-radiant-beach-shot-card-00015-5-uniq-0067-00",
  },
  {
    talent: "Hoshimachi Suisei",
    cardTitle: "Water Gun Arpeggio",
    standardLeaderCardTitle: "Water Gun Arpeggio",
    guideSlug: "hoshimachi-suisei-water-gun-arpeggio-card-00018-5-uniq-0068-00-team-guide",
    cardSlug: "hoshimachi-suisei-water-gun-arpeggio-card-00018-5-uniq-0068-00",
  },
  {
    talent: "Nakiri Ayame",
    cardTitle: "Oni Way: Breezy Resort",
    standardLeaderCardTitle: "Oni Way: Breezy Resort",
    guideSlug: "nakiri-ayame-oni-way-breezy-resort-card-00010-5-uniq-0069-00-team-guide",
    cardSlug: "nakiri-ayame-oni-way-breezy-resort-card-00010-5-uniq-0069-00",
  },
  {
    talent: "Himemori Luna",
    cardTitle: "Spoiled Beach Princess",
    standardLeaderCardTitle: "Spoiled Beach Princess",
    guideSlug: "himemori-luna-spoiled-beach-princess-card-00028-5-uniq-0070-00-team-guide",
    cardSlug: "himemori-luna-spoiled-beach-princess-card-00028-5-uniq-0070-00",
  },
  {
    talent: "Kureiji Ollie",
    cardTitle: "Crazy Summer Dive",
    standardLeaderCardTitle: "Eternal Z-Talker",
    guideSlug: "kureiji-ollie-crazy-summer-dive-card-03004-5-uniq-0073-00-team-guide",
    cardSlug: "kureiji-ollie-crazy-summer-dive-card-03004-5-uniq-0073-00",
  },
  {
    talent: "Mori Calliope",
    cardTitle: "Beach Reaper's Spike",
    standardLeaderCardTitle: "Reaper’s Death Flow",
    guideSlug: "mori-calliope-beach-reaper-s-spike-card-04001-5-uniq-0071-00-team-guide",
    cardSlug: "mori-calliope-beach-reaper-s-spike-card-04001-5-uniq-0071-00",
  },
  {
    talent: "Ninomae Ina'nis",
    cardTitle: "Tracing Tide Memories",
    standardLeaderCardTitle: "Gentle Stage Beam",
    guideSlug: "ninomae-ina-nis-tracing-tide-memories-card-04003-5-uniq-0072-00-team-guide",
    cardSlug: "ninomae-ina-nis-tracing-tide-memories-card-04003-5-uniq-0072-00",
  },
  {
    talent: "Shirakami Fubuki",
    cardTitle: "Twinkle on the Shore",
    standardLeaderCardTitle: "Twinkle on the Shore",
    guideSlug: "shirakami-fubuki-twinkle-on-the-shore-card-00006-5-uniq-0074-00-team-guide",
    cardSlug: "shirakami-fubuki-twinkle-on-the-shore-card-00006-5-uniq-0074-00",
  },
  {
    talent: "Ookami Mio",
    cardTitle: "Drowsy Wolf Heart",
    standardLeaderCardTitle: "Drowsy Wolf Heart",
    guideSlug: "ookami-mio-drowsy-wolf-heart-card-00014-5-uniq-0075-00-team-guide",
    cardSlug: "ookami-mio-drowsy-wolf-heart-card-00014-5-uniq-0075-00",
  },
  {
    talent: "Nekomata Okayu",
    cardTitle: "Parasol Stray Cat",
    standardLeaderCardTitle: "Secret Post-Feast",
    guideSlug: "nekomata-okayu-parasol-stray-cat-card-00016-5-uniq-0076-00-team-guide",
    cardSlug: "nekomata-okayu-parasol-stray-cat-card-00016-5-uniq-0076-00",
  },
  {
    talent: "Inugami Korone",
    cardTitle: "Jungle Fever Dance",
    standardLeaderCardTitle: "Jungle Fever Dance",
    guideSlug: "inugami-korone-jungle-fever-dance-card-00017-5-uniq-0077-00-team-guide",
    cardSlug: "inugami-korone-jungle-fever-dance-card-00017-5-uniq-0077-00",
  },

  {
    talent: "Takane Lui",
    cardTitle: "Relaxing Executive",
    standardLeaderCardTitle: "Relaxing Executive",
    guideSlug: "takane-lui-relaxing-executive-card-00036-5-uniq-0078-00-team-guide",
    cardSlug: "takane-lui-relaxing-executive-card-00036-5-uniq-0078-00"
  },
  {
    talent: "Fuwawa Abyssgard",
    cardTitle: "Fluffy Flowing Summer",
    standardLeaderCardTitle: "Fluffy Donut Feast",
    guideSlug: "fuwawa-abyssgard-fluffy-flowing-summer-card-04016-5-uniq-0079-00-team-guide",
    cardSlug: "fuwawa-abyssgard-fluffy-flowing-summer-card-04016-5-uniq-0079-00"
  },
  {
    talent: "Mococo Abyssgard",
    cardTitle: "Fuzzy Breezy Summer",
    standardLeaderCardTitle: "Fuzzy Breezy Summer",
    guideSlug: "mococo-abyssgard-fuzzy-breezy-summer-card-04017-5-uniq-0080-00-team-guide",
    cardSlug: "mococo-abyssgard-fuzzy-breezy-summer-card-04017-5-uniq-0080-00"
  },

  {
    talent: "Aki Rosenthal",
    cardTitle: "Mystic Sun Swing",
    standardLeaderCardTitle: "Mystic Sun Swing",
    guideSlug: "aki-rosenthal-mystic-sun-swing-card-00004-5-uniq-0081-00-team-guide",
    cardSlug: "aki-rosenthal-mystic-sun-swing-card-00004-5-uniq-0081-00"
  },
  {
    talent: "La+ Darknesss",
    cardTitle: "Leader’s Secret Pool",
    standardLeaderCardTitle: "Leader’s Secret Pool",
    guideSlug: "la-darknesss-leader-s-secret-pool-card-00035-5-uniq-0082-00-team-guide",
    cardSlug: "la-darknesss-leader-s-secret-pool-card-00035-5-uniq-0082-00"
  },
  {
    talent: "Anya Melfissa",
    cardTitle: "Chill Sunny Holiday",
    standardLeaderCardTitle: "Chill Sunny Holiday",
    guideSlug: "anya-melfissa-chill-sunny-holiday-card-03005-5-uniq-0084-00-team-guide",
    cardSlug: "anya-melfissa-chill-sunny-holiday-card-03005-5-uniq-0084-00"
  },
  {
    talent: "Shiori Novella",
    cardTitle: "Archived Night Pool",
    standardLeaderCardTitle: "Archived Night Pool",
    guideSlug: "shiori-novella-archived-night-pool-card-04013-5-uniq-0083-00-team-guide",
    cardSlug: "shiori-novella-archived-night-pool-card-04013-5-uniq-0083-00"
  },
  {
    talent: "Houshou Marine",
    cardTitle: "Hoard the Loot!♡",
    standardLeaderCardTitle: "Hoard the Loot!♡",
    guideSlug: "houshou-marine-hoard-the-loot-card-00023-5-uniq-0085-00-team-guide",
    cardSlug: "houshou-marine-hoard-the-loot-card-00023-5-uniq-0085-00",
  },
  {
    talent: "Hakui Koyori",
    cardTitle: "A Glance of Adventure",
    standardLeaderCardTitle: "Assistant’s Muse",
    guideSlug: "hakui-koyori-a-glance-of-adventure-card-00037-5-uniq-0086-00-team-guide",
    cardSlug: "hakui-koyori-a-glance-of-adventure-card-00037-5-uniq-0086-00",
  },
  {
    talent: "Hakos Baelz",
    cardTitle: "My Absolute Fav!",
    standardLeaderCardTitle: "My Absolute Fav!",
    guideSlug: "hakos-baelz-my-absolute-fav-card-04012-5-uniq-0087-00-team-guide",
    cardSlug: "hakos-baelz-my-absolute-fav-card-04012-5-uniq-0087-00",
  },
  {
    talent: "Kobo Kanaeru",
    cardTitle: "Tidal Body & Soul",
    standardLeaderCardTitle: "Tidal Body & Soul",
    guideSlug: "kobo-kanaeru-tidal-body-soul-card-03009-5-uniq-0088-00-team-guide",
    cardSlug: "kobo-kanaeru-tidal-body-soul-card-03009-5-uniq-0088-00",
  },
  {
    talent: "Yukihana Lamy",
    cardTitle: "A Cool, Healing Sip",
    standardLeaderCardTitle: "A Cool, Healing Sip",
    guideSlug: "yukihana-lamy-a-cool-healing-sip-card-00030-5-uniq-0089-00-team-guide",
    cardSlug: "yukihana-lamy-a-cool-healing-sip-card-00030-5-uniq-0089-00",
  },
  {
    talent: "Omaru Polka",
    cardTitle: "Shared BBQ Bliss",
    standardLeaderCardTitle: "Shared BBQ Bliss",
    guideSlug: "omaru-polka-shared-bbq-bliss-card-00034-5-uniq-0090-00-team-guide",
    cardSlug: "omaru-polka-shared-bbq-bliss-card-00034-5-uniq-0090-00",
  },
  {
    talent: "Ichijou Ririka",
    cardTitle: "Night Summer Smile",
    standardLeaderCardTitle: "The CEO's Struggling Meal",
    guideSlug: "ichijou-ririka-night-summer-smile-card-06003-5-uniq-0091-00-team-guide",
    cardSlug: "ichijou-ririka-night-summer-smile-card-06003-5-uniq-0091-00",
  },
  {
    "talent": "Tokoyami Towa",
    "cardTitle": "Shady Hammock Days",
    "standardLeaderCardTitle": "Shady Hammock Days",
    "guideSlug": "tokoyami-towa-shady-hammock-days-card-00027-5-uniq-0092-00-team-guide",
    "cardSlug": "tokoyami-towa-shady-hammock-days-card-00027-5-uniq-0092-00"
  },
  {
    "talent": "Shishiro Botan",
    "cardTitle": "Slurping Frenzy",
    "standardLeaderCardTitle": "Lion’s Deadeye",
    "guideSlug": "shishiro-botan-slurping-frenzy-card-00032-5-uniq-0093-00-team-guide",
    "cardSlug": "shishiro-botan-slurping-frenzy-card-00032-5-uniq-0093-00"
  },
  {
    "talent": "Kaela Kovalskia",
    "cardTitle": "Shady Shiny Memory",
    "standardLeaderCardTitle": "Shady Shiny Memory",
    "guideSlug": "kaela-kovalskia-shady-shiny-memory-card-03008-5-uniq-0095-00-team-guide",
    "cardSlug": "kaela-kovalskia-shady-shiny-memory-card-03008-5-uniq-0095-00"
  },
  {
    "talent": "Koseki Bijou",
    "cardTitle": "Beaming Sandcastle",
    "standardLeaderCardTitle": "Beaming Sandcastle",
    "guideSlug": "koseki-bijou-beaming-sandcastle-card-04014-5-uniq-0094-00-team-guide",
    "cardSlug": "koseki-bijou-beaming-sandcastle-card-04014-5-uniq-0094-00"
  },
  {"talent": "Natsuiro Matsuri", "cardTitle": "Wolf's Sugary Trick", "standardLeaderCardTitle": "Wolf's Sugary Trick", "guideSlug": "natsuiro-matsuri-wolf-s-sugary-trick-card-00007-5-uniq-0096-00-team-guide", "cardSlug": "natsuiro-matsuri-wolf-s-sugary-trick-card-00007-5-uniq-0096-00"},
  {"talent": "Vestia Zeta", "cardTitle": "Heartbeat Clinic", "standardLeaderCardTitle": "Heartbeat Clinic", "guideSlug": "vestia-zeta-heartbeat-clinic-card-03007-5-uniq-0100-00-team-guide", "cardSlug": "vestia-zeta-heartbeat-clinic-card-03007-5-uniq-0100-00"},
  {"talent": "Nerissa Ravencroft", "cardTitle": "Bewitching Elixir", "standardLeaderCardTitle": "Echoes of Nocturne", "guideSlug": "nerissa-ravencroft-bewitching-elixir-card-04015-5-uniq-0099-00-team-guide", "cardSlug": "nerissa-ravencroft-bewitching-elixir-card-04015-5-uniq-0099-00"},
  {"talent": "Juufuutei Raden", "cardTitle": "Noble Elegance", "standardLeaderCardTitle": "Noble Elegance", "guideSlug": "juufuutei-raden-noble-elegance-card-06004-5-uniq-0098-00-team-guide", "cardSlug": "juufuutei-raden-noble-elegance-card-06004-5-uniq-0098-00"},
  {"talent": "Todoroki Hajime", "cardTitle": "Jiangshi Midnight Waltz", "standardLeaderCardTitle": "Jiangshi Midnight Waltz", "guideSlug": "todoroki-hajime-jiangshi-midnight-waltz-card-06005-5-uniq-0097-00-team-guide", "cardSlug": "todoroki-hajime-jiangshi-midnight-waltz-card-06005-5-uniq-0097-00"},
  {"talent": "Robocosan", "cardTitle": "Autumn Date with High-Spec Me", "standardLeaderCardTitle": "Autumn Date with High-Spec Me", "guideSlug": "robocosan-autumn-date-with-high-spec-me-card-00002-5-uniq-0104-00-team-guide", "cardSlug": "robocosan-autumn-date-with-high-spec-me-card-00002-5-uniq-0104-00"},
  {"talent": "Usada Pekora", "cardTitle": "Whimsical Steps, Dressed to Shine", "standardLeaderCardTitle": "Whimsical Steps, Dressed to Shine", "guideSlug": "usada-pekora-whimsical-steps-dressed-to-shine-card-00019-5-uniq-0108-00-team-guide", "cardSlug": "usada-pekora-whimsical-steps-dressed-to-shine-card-00019-5-uniq-0108-00"},
  {"talent": "Momosuzu Nene", "cardTitle": "Vibrant Shower of Fallen Gold", "standardLeaderCardTitle": "Vibrant Shower of Fallen Gold", "guideSlug": "momosuzu-nene-vibrant-shower-of-fallen-gold-card-00031-5-uniq-0105-00-team-guide", "cardSlug": "momosuzu-nene-vibrant-shower-of-fallen-gold-card-00031-5-uniq-0105-00"},
  {"talent": "Pavolia Reine", "cardTitle": "The Breeze of Ginkgo Trees", "standardLeaderCardTitle": "The Breeze of Ginkgo Trees", "guideSlug": "pavolia-reine-the-breeze-of-ginkgo-trees-card-03006-5-uniq-0107-00-team-guide", "cardSlug": "pavolia-reine-the-breeze-of-ginkgo-trees-card-03006-5-uniq-0107-00"},
  {"talent": "IRyS", "cardTitle": "Sowing Hope", "standardLeaderCardTitle": "Nephilim Sonority", "guideSlug": "irys-sowing-hope-card-04007-5-uniq-0106-00-team-guide", "cardSlug": "irys-sowing-hope-card-04007-5-uniq-0106-00"},
  {"talent": "Ayunda Risu", "cardTitle": "Drowsy Morning Routine", "standardLeaderCardTitle": "Sylvan Mischief", "guideSlug": "ayunda-risu-drowsy-morning-routine-card-03001-5-uniq-0114-00-team-guide", "cardSlug": "ayunda-risu-drowsy-morning-routine-card-03001-5-uniq-0114-00"},
  {"talent": "Moona Hoshinova", "cardTitle": "Starlight Soak", "standardLeaderCardTitle": "Starlight Soak", "guideSlug": "moona-hoshinova-starlight-soak-card-03002-5-uniq-0113-00-team-guide", "cardSlug": "moona-hoshinova-starlight-soak-card-03002-5-uniq-0113-00"},
  {"talent": "Airani Iofifteen", "cardTitle": "Radiant Solstice Smile", "standardLeaderCardTitle": "Radiant Solstice Smile", "guideSlug": "airani-iofifteen-radiant-solstice-smile-card-03003-5-uniq-0115-00-team-guide", "cardSlug": "airani-iofifteen-radiant-solstice-smile-card-03003-5-uniq-0115-00"},
  {"talent": "Sakura Miko", "cardTitle": "Behold, the Elite Santa!", "standardLeaderCardTitle": "Radiant Beach Shot", "guideSlug": "sakura-miko-behold-the-elite-santa-card-00015-5-uniq-0120-00-team-guide", "cardSlug": "sakura-miko-behold-the-elite-santa-card-00015-5-uniq-0120-00"},
  {"talent": "Himemori Luna", "cardTitle": "Resplendent Princess Symphony", "standardLeaderCardTitle": "Resplendent Princess Symphony", "guideSlug": "himemori-luna-resplendent-princess-symphony-card-00028-5-uniq-0121-00-team-guide", "cardSlug": "himemori-luna-resplendent-princess-symphony-card-00028-5-uniq-0121-00"},
  {"talent": "Ninomae Ina'nis", "cardTitle": "Sweet Snow INAvitation", "standardLeaderCardTitle": "Sweet Snow INAvitation", "guideSlug": "ninomae-ina-nis-sweet-snow-inavitation-card-04003-5-uniq-0122-00-team-guide", "cardSlug": "ninomae-ina-nis-sweet-snow-inavitation-card-04003-5-uniq-0122-00"},
  {"talent": "Shiori Novella", "cardTitle": "Lured by Candlelight", "standardLeaderCardTitle": "Lured by Candlelight", "guideSlug": "shiori-novella-lured-by-candlelight-card-04013-5-uniq-0123-00-team-guide", "cardSlug": "shiori-novella-lured-by-candlelight-card-04013-5-uniq-0123-00"},
] as const;

const AZKI_GUIDE = GUIDES[0];
const PEKORA_GUIDE = GUIDES[1];
const SUBARU_GUIDE = GUIDES[2];
const MIKO_GUIDE = GUIDES[7];
const DISCLAIMER = "Unofficial fan site; not affiliated with COVER Corp. or QualiArts.";
const HEURISTIC_CAVEAT =
  "Only the reported team-set subset was evaluated; unresolved mechanics and unsearched teams limit the recommendation.";

function requireCard(cardId: string): PublicCard {
  const card = publicCardById.get(cardId);
  if (!card) throw new Error(`E2E guide fixture references missing card ${cardId}`);
  return card;
}

function requireStandardLeader(guide: (typeof GUIDES)[number]): PublicCard {
  const published = nativeGuideBySlug.get(guide.guideSlug);
  const formation = published?.formations.find((candidate) => candidate.kind === "standard");
  if (!formation) throw new Error(`E2E guide fixture has no Standard formation ${guide.guideSlug}`);
  const leader = requireCard(formation.leaderOutfitCardId);
  if (leader.title !== guide.standardLeaderCardTitle) {
    throw new Error(`E2E Standard Leader title drifted for ${guide.guideSlug}`);
  }
  return leader;
}

function cardArtPattern(cardId: string) {
  return new RegExp(`${cardId}\\.webp`);
}

test("guide library lists every generated exact-card build", async ({ isMobile, page }) => {
  await page.goto("/guides", { waitUntil: "domcontentloaded" });

  await expect(
    page.getByRole("heading", { level: 1, name: "Build teams for each holomem’s own songs." }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Build around a 5★ Member" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(GUIDES.length);
  await expect(page.locator("body")).not.toContainText(/AppMedia|Art pending rights/i);

  for (const guide of GUIDES) {
    const card = page.getByRole("article").filter({
      has: page.getByRole("link", {
        name: `Open ${guide.talent} ${guide.cardTitle} team guide`,
        exact: true,
      }),
    });
    await expect(card).toHaveCount(1);
    await expect(card.getByText(guide.cardTitle, { exact: true })).toBeVisible();
    await expect(card.getByText("Recommended Leader", { exact: true })).toBeVisible();
    const standardLeader = requireStandardLeader(guide);
    await expect(
      card.getByText(`${standardLeader.rarity}★ card · ${standardLeader.title}`, { exact: true }),
    ).toBeVisible();

    const lineup = card.getByRole("list", {
      name: `${guide.talent} standard Member lineup`,
    });
    await expect(lineup.getByRole("listitem")).toHaveCount(5);

    await expect(
      card.getByRole("link", {
        name: `Open ${guide.talent} ${guide.cardTitle} team guide`,
        exact: true,
      }),
    ).toHaveAttribute("href", `/guides/${guide.guideSlug}`);
  }

  if (isMobile) {
    const dimensions = await page.locator("body").evaluate((body) => ({
      clientWidth: body.clientWidth,
      scrollWidth: body.scrollWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
  }

  await page
    .getByRole("link", {
      name: `Open ${AZKI_GUIDE.talent} ${AZKI_GUIDE.cardTitle} team guide`,
      exact: true,
    })
    .click();
  await expect(page).toHaveURL(new RegExp(`/guides/${AZKI_GUIDE.guideSlug}$`));
  await expect(page.getByRole("heading", { level: 1, name: AZKI_GUIDE.talent })).toBeVisible();
});

for (const guide of GUIDES) {
  test(`${guide.talent} · ${guide.cardTitle} guide route, profile link, and mobile layout are ready`, async ({
    isMobile,
    page,
  }) => {
    const publishedGuide = nativeGuideBySlug.get(guide.guideSlug);
    if (!publishedGuide) throw new Error(`Missing published guide ${guide.guideSlug}`);
    const anchor = requireCard(publishedGuide.anchorCardId);
    const standardLeader = requireStandardLeader(guide);

    await page.goto(`/guides/${guide.guideSlug}`, { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1, name: guide.talent })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: guide.cardTitle })).toBeVisible();
    await expect(
      page.getByRole("img", {
        name: `${anchor.title} ${anchor.talentName} card illustration`,
        exact: true,
      }),
    ).toHaveAttribute("src", cardArtPattern(anchor.id));
    await expect(page.getByRole("link", { name: "Open anchor card" })).toHaveAttribute(
      "href",
      `/cards/${guide.cardSlug}`,
    );
    await expect(
      page.locator("#formation-standard").getByRole("list", { name: /Member lineup/i }),
    ).toHaveCount(1);
    await expect(
      page
        .locator("#formation-standard")
        .getByText(`${standardLeader.rarity}★ Leader card · ${standardLeader.title}`, { exact: true }),
    ).toBeVisible();
    await expect(
      page
        .locator("#formation-standard")
        .getByRole("list", { name: /Member lineup/i })
        .getByRole("listitem"),
    ).toHaveCount(5);

    for (const formation of publishedGuide.formations) {
      const section = page.locator(`#formation-${formation.kind}`);
      const leader = requireCard(formation.leaderOutfitCardId);
      const leaderPanel = section.getByRole("link", { name: "Open Outfit", exact: true }).locator("..");
      await expect(section).toBeVisible();
      expect(formation.searchCertificate.caveat).toBe(HEURISTIC_CAVEAT);
      await expect(section.getByText(HEURISTIC_CAVEAT, { exact: true })).toBeVisible();
      await expect(leaderPanel).toContainText(
        `${leader.talentName} · ${leader.leaderOutfit.costumeName}`,
      );
      await expect(leaderPanel).toContainText(`${leader.rarity}★ Leader card · ${leader.title}`);
      await expect(leaderPanel.locator("img").first()).toHaveAttribute(
        "src",
        cardArtPattern(leader.id),
      );
      await expect(leaderPanel.getByRole("link", { name: "Open Outfit", exact: true })).toHaveAttribute(
        "href",
        `/cards/${leader.slug}#leader-outfit`,
      );

      const formationOrder = formation.formationOrder.map(requireCard);
      const lineup = section.getByRole("list", {
        name: `${formation.label} Member lineup`,
        exact: true,
      });
      const memberRows = lineup.locator(":scope > li");
      await expect(memberRows).toHaveCount(formationOrder.length);
      for (const [index, member] of formationOrder.entries()) {
        const row = memberRows.nth(index);
        await expect(row).toContainText(member.talentName);
        await expect(row).toContainText(member.title);
        await expect(row.getByRole("link")).toHaveAttribute("href", `/cards/${member.slug}`);
        await expect(
          row.getByRole("img", {
            name: `${member.talentName}, ${member.title}, ${member.rarity} star ${member.attribute}`,
            exact: true,
          }),
        ).toHaveAttribute("src", cardArtPattern(member.id));
      }

      for (const replacement of formation.replacements) {
        const outgoing = requireCard(replacement.replacedCardId);
        const incoming = requireCard(replacement.cardId);
        const row = section
          .locator(
            `div:has(> span[class*="swapCards"] img[src*="${incoming.id}.webp"])`,
          )
          .filter({ hasText: `Replace ${outgoing.talentName} with` });
        await expect(row).toHaveCount(1);
        const replacementArt = row.locator("img");
        await expect(replacementArt).toHaveCount(2);
        await expect(replacementArt.nth(0)).toHaveAttribute("src", cardArtPattern(outgoing.id));
        await expect(replacementArt.nth(1)).toHaveAttribute("src", cardArtPattern(incoming.id));
      }
    }

    if (isMobile) {
      const dimensions = await page.locator("body").evaluate((body) => ({
        clientWidth: body.clientWidth,
        scrollWidth: body.scrollWidth,
      }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
      await expect(page.getByRole("navigation", { name: "Guide sections" })).toBeVisible();
    }

    await page.goto(`/cards/${guide.cardSlug}`, { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("link", { name: publishedGuide.title }),
    ).toHaveAttribute("href", `/guides/${guide.guideSlug}`);
  });
}

test("Pekora keeps Leader and Passive recipients separate at each skill level", async ({ page }) => {
  await page.goto(`/guides/${PEKORA_GUIDE.guideSlug}`, { waitUntil: "domcontentloaded" });

  const standard = page.locator("#formation-standard");
  const standardLeader = standard.locator("li").filter({ hasText: "Usada Pekora · Leader" });
  const standardPassive = standard.locator("li").filter({ hasText: "Usada Pekora · Passive" });
  await expect(standardLeader).toContainText("Grants All Stats UP 30% to all");
  const publishedStandard = nativeGuideBySlug.get(PEKORA_GUIDE.guideSlug)!.formations
    .find((formation) => formation.kind === "standard")!;
  const allMemberNames = publishedStandard.members.map((member) => requireCard(member.cardId))
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((card) => card.talentName);
  await expect(standardLeader).toContainText(`Affected: ${allMemberNames.join(", ")}`);
  await expect(standardPassive).toContainText("Grants All Stats UP 24% to self");
  await expect(standardPassive).toContainText("Affected: Usada Pekora");

  const standardPekoraTiming = standard.getByRole("row").filter({ hasText: "Usada Pekora" });
  await expect(standardPekoraTiming).toContainText("For 11s, Score UP 95%");
  await expect(standardPekoraTiming).toContainText("Grants Score Support Effect of 95%");

  const premium = page.locator("#formation-premium");
  const premiumPassive = premium.locator("li").filter({ hasText: "Usada Pekora · Passive" });
  await expect(premiumPassive).toContainText("Grants All Stats UP 32% to self");
  const premiumPekoraTiming = premium.getByRole("row").filter({ hasText: "Usada Pekora" });
  await expect(premiumPekoraTiming).toContainText("For 12s, Score UP 105%");
  await expect(premiumPekoraTiming).toContainText("Grants Score Support Effect of 115%");
});

test("Subaru guide distinguishes the summer Member from its recommended Leader card", async ({ page }) => {
  await page.goto(`/guides/${SUBARU_GUIDE.guideSlug}`, { waitUntil: "domcontentloaded" });

  const heroClarification = page.locator(
    '[role="note"][aria-label="Member anchor and Standard Leader source"]',
  );
  await expect(heroClarification).toContainText(
    "This guide stays anchored to the summer 5★ Vibrant Sun Splash! Member card.",
  );
  await expect(heroClarification).toContainText(
    "The split is intentional: the current modeled Standard formation uses Duckie Bounce! as Leader while keeping the featured Member card in the five-Member lineup.",
  );
  await expect(heroClarification).toContainText("Oozora Subaru · Vibrant Sun Splash!");
  await expect(heroClarification).toContainText("Outfit on this card: The Longing Sun");
  await expect(heroClarification).toContainText("Oozora Subaru · Duckie Bounce!");
  await expect(heroClarification).toContainText("Source card: 5★ Duckling Noon Jam");
  await expect(heroClarification).toContainText(
    "With 2 or more Gen 2 Members, Grants All Stats UP 50% to all.",
  );

  const standard = page.locator("#formation-standard");
  await expect(standard.getByText("Oozora Subaru · Duckie Bounce!", { exact: true })).toBeVisible();
  await expect(standard.getByText("5★ Leader card · Duckling Noon Jam", { exact: true })).toBeVisible();
  const standardClarification = standard.locator(
    '[role="note"][aria-label="Bloom 0 · skills Lv.1 Leader source clarification"]',
  );
  await expect(standardClarification).toContainText("Leader selected separately");
  await expect(standardClarification).toContainText(
    "The Member anchor remains Oozora Subaru · Vibrant Sun Splash!; its card Outfit is The Longing Sun.",
  );
  await expect(standardClarification).toContainText(
    "This formation's modeled recommendation instead uses Duckie Bounce! from the 5★ Duckling Noon Jam card as Leader.",
  );
  await expect(standard.locator('img[src*="card-00012-5-uniq-0012-00.webp"]')).toBeVisible();
  const lineup = standard.getByRole("list", { name: /Member lineup/i });
  const summerMemberArt = lineup.locator('img[alt*="Vibrant Sun Splash!"]');
  await expect(summerMemberArt).toHaveAttribute(
    "src",
    /card-00012-5-uniq-0062-00\.webp/,
  );
});

test("a guide whose Standard Leader comes from its anchor card needs no mismatch warning", async ({ page }) => {
  await page.goto(`/guides/${AZKI_GUIDE.guideSlug}`, { waitUntil: "domcontentloaded" });

  await expect(
    page.locator('[role="note"][aria-label="Member anchor and Standard Leader source"]'),
  ).toHaveCount(0);
  await expect(
    page.locator('#formation-standard [role="note"][aria-label$="Leader source clarification"]'),
  ).toHaveCount(0);

  const accessibleClarification = page.locator(
    '#formation-accessible-4-star [role="note"][aria-label$="Leader source clarification"]',
  );
  await expect(accessibleClarification).toContainText(
    "The Member anchor remains AZKi · A Flower in Full Bloom; its card Outfit is Graceful Scent.",
  );
  await expect(accessibleClarification).toContainText(
    "This formation's modeled recommendation instead uses Dreamy Drop from the 4★ Upon a Tender Melody card as Leader.",
  );
});

test("generated guide renders three legal formations and decision details", async ({ page }) => {
  await page.goto(`/guides/${AZKI_GUIDE.guideSlug}`, { waitUntil: "domcontentloaded" });

  for (const [sectionId, label] of [
    ["formation-premium", /Bloom 5.*Member lineup/i],
    ["formation-standard", /Bloom 0.*Member lineup/i],
    ["formation-accessible-4-star", /4★ core.*Member lineup/i],
  ] as const) {
    const section = page.locator(`#${sectionId}`);
    await expect(section).toBeVisible();
    const order = section.getByRole("list", { name: label });
    await expect(order.locator(":scope > li")).toHaveCount(5);
  }

  const accessibleOrder = page
    .locator("#formation-accessible-4-star")
    .getByRole("list", { name: /4★ core.*Member lineup/i });
  await expect(accessibleOrder.locator('img[alt*="4 star"]')).toHaveCount(4);
  await expect(accessibleOrder.locator('img[alt*="5 star"]')).toHaveCount(1);

  await expect(page.getByRole("heading", { name: "Why this lineup works" }).first()).toBeVisible();
  await expect(page.getByText("Placement sequence", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/120 placements compared across 30 pinned Expert chart timelines\./).first()).toBeVisible();
  await expect(
    page.locator("#formation-standard [aria-label$='static parameter calculation']"),
  ).toBeVisible();
  await expect(page.getByText("Effective static pool", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Practical swaps" }).first()).toBeVisible();
  await expect(page.getByText("Gain:", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Give up:", { exact: true }).first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Active and Special timing" }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Use one build unless the chart changes the answer" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Most studied charts" })).toBeVisible();
  await expect(page.locator("#rating-song-comparisons article")).toHaveCount(7);
  await expect(page.getByText("Standard build", { exact: true })).toBeVisible();

  await expect(page.getByText(DISCLAIMER, { exact: true })).toHaveCount(1);
  // "unresolved" stays banned except inside the sanctioned searchCertificate
  // caveat sentence, which legitimately reads "unresolved mechanics and…".
  await expect(page.locator("body")).not.toContainText(
    /AppMedia|globally optimal|canonical display|heuristic coverage|unavailable|unresolved(?! mechanics and unsearched teams)/i,
  );
});

test("meaningful exact song-order changes are shown without publishing timing ties", async ({ page }) => {
  await page.goto(`/guides/${AZKI_GUIDE.guideSlug}`, { waitUntil: "domcontentloaded" });

  await expect(page.locator("#rating-song-comparisons article")).toHaveCount(7);
  await expect(page.getByText("Order change", { exact: true })).toHaveCount(6);
  const breakpointPanel = page.getByLabel("Observed chart timing breakpoints");
  await expect(breakpointPanel).toContainText("Observed chart-timing breakpoints");
  await expect(breakpointPanel).toContainText(
    "1:45 Setsunatick Code → 1:49 Inochi(2024 ver.)",
  );
  await expect(breakpointPanel).toContainText("not universal time thresholds");
});

test("recorded-unavailable chart rows stay aggregate-only", async ({ page }) => {
  await page.goto(`/guides/${MIKO_GUIDE.guideSlug}`, { waitUntil: "domcontentloaded" });

  const unavailablePanel = page.getByLabel("Unavailable chart timing");
  await expect(unavailablePanel).toBeVisible();
  await expect(unavailablePanel.locator("li")).toHaveCount(2);
  await expect(unavailablePanel).toContainText(
    "Aggregate formation comparison only. No placement recommendation.",
  );
  await expect(unavailablePanel).not.toContainText("Order change");
});
