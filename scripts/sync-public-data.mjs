import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cardIconRecipes, renderReviewedCardIcon } from "./lib/card-icon-recipes.mjs";
import { illustrationFloorExceptionByCardId } from "./lib/illustration-floor-exceptions.mjs";
import { fetchGithubRaw } from "./lib/fetch-github-raw.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outputFile = join(root, "data", "generated", "holodori-public.json");
const assetManifestFile = join(root, "data", "generated", "card-art-manifest.json");
const artDirectory = join(root, "apps", "web", "public", "game", "cards");
const illustrationDirectory = join(root, "apps", "web", "public", "game", "illustrations");

const sources = {
  english: {
    repository: "https://github.com/HolodoriDB/holodori-db-eng-diff",
    commit: "093267bbb6ef6240c2f5a4c72ec453f54df57e62",
    masterVersion: "e3c663d672b9f9f8eeb87eec60115f4ce37bc4de43ff405fcd1557242395dd54",
  },
  japanese: {
    repository: "https://github.com/HolodoriDB/holodori-db-jpn-diff",
    commit: "65a77bb2a729db4d8205e6ce86488c2d43cd9dde",
    masterVersion: "e3c663d672b9f9f8eeb87eec60115f4ce37bc4de43ff405fcd1557242395dd54",
  },
  art: {
    page: "https://appmedia.jp/hololive-dreams",
    label: "AppMedia public Member-card pages",
    talentPageRange: {
      firstId: 80234830,
      lastId: 80234989,
      step: 3,
      expectedCount: 54,
    },
    fallback: {
      page: "https://game8.jp/hololive-dreams/800509",
      eventPage: "https://game8.jp/hololive-dreams/800904",
      label: "Game8 public Member-card index",
      policy: "Declared fallback only; preferred-source incompleteness fails the import.",
      illustrationVariant: "original",
    },
  },
};

const retrievedAt = process.argv
  .find((argument) => argument.startsWith("--retrieved-at="))
  ?.split("=")[1] ?? new Date().toISOString().slice(0, 10);
const skipArt = process.argv.includes("--skip-art");
const reuseVerifiedArt = process.argv.includes("--reuse-verified-art");
if (skipArt && reuseVerifiedArt) throw new Error("Choose either --skip-art or --reuse-verified-art");

async function readExistingPublicData() {
  try {
    return JSON.parse(await readFile(outputFile, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

const existingPublicData = await readExistingPublicData();
const existingCardById = new Map(
  (existingPublicData?.cards ?? []).map((card) => [card.id, card]),
);

function firstSeenAtFor(cardId) {
  const existingCard = existingCardById.get(cardId);
  if (existingCard) {
    return Object.prototype.hasOwnProperty.call(existingCard, "firstSeenAt")
      ? existingCard.firstSeenAt
      : existingPublicData.retrievedAt;
  }
  return retrievedAt;
}

const englishFiles = [
  "Card.json",
  "CardLevel.json",
  "Character.json",
  "CharacterGrouping.json",
  "Costume.json",
  "LangCard_Eng.json",
  "LangCharacterGrouping_Eng.json",
  "LangCostume_Eng.json",
  "LangGeneratedLiveActiveSkillLevel_Eng.json",
  "LangGeneratedLiveLeaderSkill_Eng.json",
  "LangGeneratedLivePassiveSkillLevel_Eng.json",
  "LangGeneratedLiveSpecialSkillLevel_Eng.json",
  "LiveActiveSkillLevel.json",
  "LiveLeaderSkill.json",
  "LivePassiveSkillLevel.json",
  "LiveSpecialSkillLevel.json",
];

const japaneseFiles = ["LangCard_Jpn.json", "LangCharacter_Jpn.json"];

const minimumCardAssetCount = 120;
const minimumIllustrationDimensions = { width: 2282, height: 1284 };
const requiredIconDimensions = { width: 300, height: 300 };

function rawUrl(source, file) {
  return `${source.repository.replace("github.com", "raw.githubusercontent.com")}/${source.commit}/${file}`;
}

async function fetchPublic(url, accept) {
  return fetchGithubRaw(url, {
    accept,
    userAgent: "Yagoo-dori public-data indexer (+https://github.com/asciisyaez/yagoo-dori)",
  });
}

async function fetchText(url) {
  return (await fetchPublic(url, "text/html,application/json;q=0.9,*/*;q=0.5")).text();
}

async function fetchBytes(url) {
  return Buffer.from(
    await (await fetchPublic(url, "image/avif,image/webp,image/*;q=0.9,*/*;q=0.5")).arrayBuffer(),
  );
}

async function fetchJsonSet(source, files) {
  const pairs = await Promise.all(
    files.map(async (file) => [file, JSON.parse(await fetchText(rawUrl(source, file)))]),
  );
  return Object.fromEntries(pairs);
}

function dataMap(records, key = (record) => record.id) {
  return new Map(records.map((record) => [key(record), record.data]));
}

function languageMap(...tables) {
  return new Map(
    tables.flat().map((record) => [record.data.id, cleanText(record.data.text)]),
  );
}

function cleanText(value = "") {
  return value
    .replace(/\[(?:\/)?highlight\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtml(value = "") {
  const named = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: '"',
  };
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, codePoint) => String.fromCodePoint(Number.parseInt(codePoint, 16)))
    .replace(/&#(\d+);/g, (_, codePoint) => String.fromCodePoint(Number(codePoint)))
    .replace(/&([a-z]+);/gi, (entity, name) => named[name.toLowerCase()] ?? entity);
}

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeForMatch(value) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{P}\p{S}\p{Z}\s]/gu, "");
}

async function mapWithConcurrency(values, concurrency, mapper) {
  const results = new Array(values.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < values.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(values[index], index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, values.length) }, () => worker()));
  return results;
}

function webpDimensions(bytes, label) {
  if (
    bytes.length < 30 ||
    bytes.toString("ascii", 0, 4) !== "RIFF" ||
    bytes.toString("ascii", 8, 12) !== "WEBP"
  ) {
    throw new Error(`${label}: expected a WebP image`);
  }

  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const chunkType = bytes.toString("ascii", offset, offset + 4);
    const chunkLength = bytes.readUInt32LE(offset + 4);
    const dataOffset = offset + 8;

    if (chunkType === "VP8X" && chunkLength >= 10) {
      return {
        width: 1 + bytes.readUIntLE(dataOffset + 4, 3),
        height: 1 + bytes.readUIntLE(dataOffset + 7, 3),
      };
    }
    if (chunkType === "VP8L" && chunkLength >= 5 && bytes[dataOffset] === 0x2f) {
      return {
        width: 1 + bytes[dataOffset + 1] + ((bytes[dataOffset + 2] & 0x3f) << 8),
        height:
          1 +
          ((bytes[dataOffset + 2] & 0xc0) >> 6) +
          (bytes[dataOffset + 3] << 2) +
          ((bytes[dataOffset + 4] & 0x0f) << 10),
      };
    }
    if (
      chunkType === "VP8 " &&
      chunkLength >= 10 &&
      bytes[dataOffset + 3] === 0x9d &&
      bytes[dataOffset + 4] === 0x01 &&
      bytes[dataOffset + 5] === 0x2a
    ) {
      return {
        width: bytes.readUInt16LE(dataOffset + 6) & 0x3fff,
        height: bytes.readUInt16LE(dataOffset + 8) & 0x3fff,
      };
    }

    offset = dataOffset + chunkLength + (chunkLength % 2);
  }

  throw new Error(`${label}: WebP dimensions could not be decoded`);
}

function rarityFrom(value) {
  const match = value.match(/RARITY_(\d)$/);
  return match ? Number(match[1]) : null;
}

const attributeNames = {
  CardAttributeType_CARD_ATTRIBUTE_TYPE_ATTRIBUTE_1: "cute",
  CardAttributeType_CARD_ATTRIBUTE_TYPE_ATTRIBUTE_2: "pure",
  CardAttributeType_CARD_ATTRIBUTE_TYPE_ATTRIBUTE_3: "happy",
};

function branchFrom(productionId) {
  if (productionId === "prd-en") return "hololive English";
  if (productionId === "prd-id") return "hololive Indonesia";
  return "hololive Japan";
}

function indexLevels(records, idField) {
  const result = new Map();
  for (const record of records) {
    const id = record.data[idField];
    const levels = result.get(id) ?? [];
    levels.push(record.data);
    result.set(id, levels);
  }
  for (const levels of result.values()) {
    levels.sort((left, right) => Number(left.level) - Number(right.level));
  }
  return result;
}

function skillView(level, descriptions) {
  if (!level) return null;
  return {
    level: Number(level.level),
    description: descriptions.get(level.descriptionLangId) ?? null,
    effectGroupId: level.liveActiveSkillEffectGroupId ?? level.livePassiveSkillEffectGroupId ?? null,
    triggerGroupId: level.liveSkillTriggerGroupId ?? null,
    additionalEffectGroupId:
      level.additionalLiveActiveSkillEffectGroupId ??
      level.additionalLivePassiveSkillEffectGroupId ??
      null,
    additionalTriggerGroupId: level.additionalLiveSkillTriggerGroupId ?? null,
    cooldownSeconds:
      level.coolTimeMillisecond === undefined ? null : level.coolTimeMillisecond / 1000,
    durationSeconds:
      level.effectDurationMillisecond === undefined ? null : level.effectDurationMillisecond / 1000,
    activationProbability:
      level.activationProbabilityPermilMultiply === undefined
        ? null
        : level.activationProbabilityPermilMultiply / 1000,
  };
}

function parseImageTags(html) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => {
    const attributes = Object.fromEntries(
      [...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)].map((match) => [
        match[1].toLowerCase(),
        decodeHtml(match[3]),
      ]),
    );
    return attributes;
  });
}

const appMediaAssetOverrideByCardId = {
  "card-00015-5-uniq-0120-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234839",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/122358_icl64.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/847835",
    illustrationSourceUrl: "https://img.game8.jp/13277656/86d9d304d748b6b812e7a8e3ba800f95.webp/original",
    allowExternalIllustration: true,
  },
  "card-00028-5-uniq-0121-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234893",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/122358_g5w4x.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/847835",
    illustrationSourceUrl: "https://img.game8.jp/13277657/8f3273f3b9a63d1da8cbef495a2f6c3b.webp/original",
    allowExternalIllustration: true,
  },
  "card-04003-5-uniq-0122-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234953",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/122400_a7ugc.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/847835",
    illustrationSourceUrl: "https://img.game8.jp/13277658/7d2eca368c2d008d4965502c61608aff.webp/original",
    allowExternalIllustration: true,
  },
  "card-04013-5-uniq-0123-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234965",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/122359_mt9fu.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/847835",
    illustrationSourceUrl: "https://img.game8.jp/13277654/a88b62e19c7fe74ea3edc43c33beeeb9.webp/original",
    allowExternalIllustration: true,
  },
  "card-00007-5-uniq-0096-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80518837",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/211757_4mqxz.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/839033",
    illustrationSourceUrl: "https://img.game8.jp/13144294/ac25630be862766504c8439cea8c3b37.webp/original",
    allowExternalIllustration: true,
  },
  "card-03007-5-uniq-0100-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80518819",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/211756_7zh9i.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/839032",
    illustrationSourceUrl: "https://img.game8.jp/13144295/16c0a175e16ad785433ccc281fcaed44.webp/original",
    allowExternalIllustration: true,
  },
  "card-04015-5-uniq-0099-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80518846",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/211755_vheda.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/839031",
    illustrationSourceUrl: "https://img.game8.jp/13144297/e1606607da78cf68c6710ebf2823da68.webp/original",
    allowExternalIllustration: true,
  },
  "card-06004-5-uniq-0098-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80524516",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/191518_73xw6.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/839029",
    illustrationSourceUrl: "https://img.game8.jp/13144296/6f1aa26e56d428b05f1a5c7763bf6a0d.webp/original",
    allowExternalIllustration: true,
  },
  "card-06005-5-uniq-0097-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80524519",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/191519_j9nt1.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/839030",
    illustrationSourceUrl: "https://img.game8.jp/13144298/779cdd2cca421594375aed90aefe7d86.webp/original",
    allowExternalIllustration: true,
  },

  "card-00027-5-uniq-0092-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80492269",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/181748_ox08d.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/833392",
    illustrationSourceUrl: "https://img.game8.jp/13109678/02579debac3f16dfa4466518adb954ce.webp/original",
    allowExternalIllustration: true,
  },
  "card-00032-5-uniq-0093-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80492317",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/183910_82qi6.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/833390",
    illustrationSourceUrl: "https://img.game8.jp/13109679/799e06b0452e15f152311177f5791da5.webp/original",
    allowExternalIllustration: true,
  },
  "card-03008-5-uniq-0095-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80492290",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/182608_1lojk.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/833391",
    illustrationSourceUrl: "https://img.game8.jp/13109680/1160aed128814c77c01930de6db886fb.webp/original",
    allowExternalIllustration: true,
  },
  "card-04014-5-uniq-0094-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80492338",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/100705_5slpv.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/833389",
    illustrationSourceUrl: "https://img.game8.jp/13109681/33128a53f59a18acb5b6372cf57687a3.webp/original",
    allowExternalIllustration: true,
  },
  "card-00030-5-uniq-0089-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234896",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/183901_g3maq.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/822427",
    illustrationSourceUrl: "https://img.game8.jp/13073120/24d82f0a74b0f122b8b072e814631947.webp/original",
    allowExternalIllustration: true,
  },
  "card-00034-5-uniq-0090-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234905",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/09/183055_cofl5.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/822428",
    illustrationSourceUrl: "https://img.game8.jp/13073121/ce977b135d77ddccf5fc15e470683260.webp/original",
    allowExternalIllustration: true,
  },
  "card-06003-5-uniq-0091-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234983",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/10/190353_hivg3.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/822426",
    illustrationSourceUrl: "https://img.game8.jp/13073119/23e5f9e3083d7911de6bf5e38c2f5c88.webp/original",
    allowExternalIllustration: true,
  },
  "card-00004-5-uniq-0081-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234845",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/09/181617_zny7g.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/816914",
    illustrationSourceUrl: "https://img.game8.jp/13017618/6f0ccda3d293825f1f4524fc5e8f15c2.webp/original",
    allowExternalIllustration: true,
  },
  "card-00035-5-uniq-0082-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234908",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/09/184956_5lwhm.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/816912",
    illustrationSourceUrl: "https://img.game8.jp/13017620/79d620ca20e408bc9762c6dbbd39f1a0.webp/original",
    allowExternalIllustration: true,
  },
  "card-04013-5-uniq-0083-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234965",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/09/182643_1c32y.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/816913",
    illustrationSourceUrl: "https://img.game8.jp/13017621/e3ee1632ed4229e897bc989075f1c6f8.webp/original",
    allowExternalIllustration: true,
  },
  "card-03005-5-uniq-0084-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234932",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/09/185906_i8cqh.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/816911",
    illustrationSourceUrl: "https://img.game8.jp/13017619/51f6b0a98c1a3ac543820f1df2b745ff.webp/original",
    allowExternalIllustration: true,
  },
  "card-00005-5-uniq-0006-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234848",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/01/121022_jka0l.webp",
    illustrationSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/185321_4723g.webp",
  },
  "card-00032-5-uniq-0026-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234902",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/01/122208_iturw.webp",
    illustrationSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/190152_296fi.webp",
  },
  "card-04001-5-uniq-0042-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234947",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/124146_zi71m.webp",
    illustrationSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/190157_gnrx9.webp",
  },
  "card-04012-4-cmmn-0000-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234962",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/143818_hxwlf.webp",
    illustrationSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/193928_apfbq.webp",
  },
  "card-00010-5-uniq-0069-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234857",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/110736_z5gpb.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12889920/2ba810a9253cd60b2acd30d711aabbed.webp/original",
    allowExternalIllustration: true,
  },
  "card-00028-5-uniq-0070-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234893",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/110721_g6y72.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12889919/9b0c9885dcc2f797a28b7f26912175bb.webp/original",
    allowExternalIllustration: true,
  },
  "card-03004-5-uniq-0073-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234929",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/110729_bw0gz.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12889917/7f2a51cf6ed8c5a249687f0590d3fe81.webp/original",
    allowExternalIllustration: true,
  },
  "card-04001-5-uniq-0071-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234947",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/110743_u7wr6.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12889915/765bcaaf45ee28fa51aa3db3fe788bae.webp/original",
    allowExternalIllustration: true,
  },
  "card-04003-5-uniq-0072-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234953",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/07/110709_i0xdu.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12889918/ca975d5a23735214d3e4afa3630d1bcb.webp/original",
    allowExternalIllustration: true,
  },
  "card-00006-5-uniq-0074-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234851",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/08/231011_rt5gw.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12920852/665a77bca8511133c4ecaa848292aefa.webp/original",
    allowExternalIllustration: true,
  },
  "card-00014-5-uniq-0075-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234866",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/08/231314_nhw9c.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12920851/5321f58bc544584a2796f616568a7c3d.webp/original",
    allowExternalIllustration: true,
  },
  "card-00016-5-uniq-0076-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234869",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/08/231053_4fw1g.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12920850/6c5d441fb09db2b3779baa7cbd02c135.webp/original",
    allowExternalIllustration: true,
  },
  "card-00017-5-uniq-0077-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80234872",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/08/231129_coq6r.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/800904",
    illustrationSourceUrl: "https://img.game8.jp/12920853/633330c67888fbb132124935c34c8b86.webp/original",
    allowExternalIllustration: true,
  },
  "card-03003-5-uniq-0115-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80543578",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/191438_zx0b6.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/840692",
    illustrationSourceUrl: "https://img.game8.jp/13180945/86f862af2051df63cf37d9daf44cc5db.webp/original",
    allowExternalIllustration: true,
  },
  "card-03001-5-uniq-0114-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80543239",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/184618_c324n.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/840690",
    illustrationSourceUrl: "https://img.game8.jp/13180946/12735faec653e83eb6fe13a72ff8f719.webp/original",
    allowExternalIllustration: true,
  },
  "card-03002-5-uniq-0113-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80543449",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/184119_1fvic.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/840691",
    illustrationSourceUrl: "https://img.game8.jp/13180947/f5510cc4bb016275933a931346b00adf.webp/original",
    allowExternalIllustration: true,
  },
  "card-04007-5-uniq-0106-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80561464",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/183649_z8h9f.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/842996",
    illustrationSourceUrl: "https://img.game8.jp/13213442/bfe70ca369f3deb6924b711110ff78ee.webp/original",
    allowExternalIllustration: true,
  },
  "card-00031-5-uniq-0105-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80561614",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/185229_qv5e6.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/842993",
    illustrationSourceUrl: "https://img.game8.jp/13213443/7225830cb5785260abb2c89c41ddf01a.webp/original",
    allowExternalIllustration: true,
  },
  "card-00019-5-uniq-0108-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80561410",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/182919_hsqb8.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/842995",
    illustrationSourceUrl: "https://img.game8.jp/13213441/b855e57527bcc731bc0f1e25cf37be4b.webp/original",
    allowExternalIllustration: true,
  },
  "card-03006-5-uniq-0107-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80561680",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/190501_cm0f8.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/842992",
    illustrationSourceUrl: "https://img.game8.jp/13213444/e90b64e96942b374a385a8798b6b41e5.webp/original",
    allowExternalIllustration: true,
  },
  "card-00002-5-uniq-0104-00": {
    sourcePage: "https://appmedia.jp/hololive-dreams/80561260",
    iconSourceUrl: "https://appmedia.jp/wp-content/uploads/2026/11/180622_njxuz.webp",
    illustrationSourcePage: "https://game8.jp/hololive-dreams/842994",
    illustrationSourceUrl: "https://img.game8.jp/13213440/9f8040e0957786c6db90cdbbf1b64fa2.webp/original",
    allowExternalIllustration: true,
  },
};

const appMediaTitleAliasByCardId = {
  // AppMedia omits ラ from ラビット in this title.
  "card-00019-5-uniq-0016-00": "愛嬌たっぷりビットフィールド",
  // AppMedia writes 探究心 where the pinned Japanese game table writes 探求心.
  "card-04013-5-uniq-0052-00": "書庫ではぐくむ探究心",
  // AppMedia renders ホッと as the katakana ホット.
  "card-04016-4-cmmn-0000-00": "ホット安らぐフワワライブ",
};

function appMediaTalentPageUrls(indexHtml) {
  const { firstId, lastId, step, expectedCount } = sources.art.talentPageRange;
  const expectedUrls = [];
  for (let id = firstId; id <= lastId; id += step) {
    expectedUrls.push(`https://appmedia.jp/hololive-dreams/${id}`);
  }
  if (expectedUrls.length !== expectedCount) {
    throw new Error(`AppMedia talent-page range produced ${expectedUrls.length}, expected ${expectedCount}`);
  }

  const indexedUrls = new Set(
    [...indexHtml.matchAll(/href\s*=\s*(["'])(https:\/\/appmedia\.jp\/hololive-dreams\/(\d+)\/?)(?:\1)/gi)]
      .map((match) => match[2].replace(/\/$/, "")),
  );
  const missingPages = expectedUrls.filter((url) => !indexedUrls.has(url));
  if (missingPages.length > 0) {
    throw new Error(`AppMedia index is missing ${missingPages.length} expected talent pages: ${missingPages.join(", ")}`);
  }
  return expectedUrls;
}

function appMediaImages(html, sourcePage) {
  return parseImageTags(html).flatMap((image) => {
    const rawSourceUrl = image["data-src"] ?? image["data-lazy-src"] ?? image.src;
    if (!image.alt || !rawSourceUrl) return [];

    const sourceUrl = new URL(rawSourceUrl, sourcePage);
    if (sourceUrl.origin === "https://appmedia.jp") {
      sourceUrl.pathname = sourceUrl.pathname.replace(/^\/{2,}/, "/");
    }
    const appMediaAsset =
      sourceUrl.origin === "https://appmedia.jp" &&
      sourceUrl.pathname.startsWith("/wp-content/uploads/") &&
      sourceUrl.pathname.endsWith(".webp");
    const publicHolodoriLabAsset =
      sourceUrl.origin === "https://dreams.wf-calc.net" &&
      sourceUrl.pathname.startsWith("/assets/") &&
      sourceUrl.pathname.endsWith(".webp");
    if (!appMediaAsset && !publicHolodoriLabAsset) {
      return [];
    }

    return [{
      alt: image.alt.trim(),
      normalizedAlt: normalizeForMatch(image.alt),
      sourcePage,
      sourceUrl: sourceUrl.href,
    }];
  });
}

function uniqueMatches(matches) {
  return [...new Map(matches.map((match) => [`${match.sourcePage}\0${match.sourceUrl}`, match])).values()];
}

function requireSingleMatch(card, kind, matches) {
  const unique = uniqueMatches(matches);
  if (unique.length !== 1) {
    const detail = unique
      .map((match) => `\n  alt="${match.alt}" page=${match.sourcePage} src=${match.sourceUrl}`)
      .join("");
    throw new Error(
      `${card.id}: expected one AppMedia ${kind} match for "${card.titleJa}", found ${unique.length}${detail}`,
    );
  }
  return unique[0];
}

function validateManifestCoverage(cards, manifest, partial = false) {
  if (!partial && cards.length < minimumCardAssetCount) {
    throw new Error(`Expected at least ${minimumCardAssetCount} cards, found ${cards.length}`);
  }
  if (!Array.isArray(manifest) || manifest.length !== cards.length) {
    throw new Error(`Expected ${cards.length} asset manifest records, found ${manifest?.length ?? 0}`);
  }

  const expectedIds = new Set(cards.map((card) => card.id));
  const manifestIds = manifest.map((asset) => asset.cardId);
  const duplicateIds = manifestIds.filter((cardId, index) => manifestIds.indexOf(cardId) !== index);
  const missingIds = [...expectedIds].filter((cardId) => !manifestIds.includes(cardId));
  const unexpectedIds = manifestIds.filter((cardId) => !expectedIds.has(cardId));
  if (duplicateIds.length || missingIds.length || unexpectedIds.length) {
    throw new Error(
      `Asset manifest coverage mismatch; duplicates=${[...new Set(duplicateIds)].join(",") || "none"}; ` +
      `missing=${missingIds.join(",") || "none"}; unexpected=${unexpectedIds.join(",") || "none"}`,
    );
  }
}

async function downloadArt(cards, talentNameJaById, partial = false) {
  if (cards.length === 0) return [];
  const indexHtml = await fetchText(sources.art.page);
  const pageUrls = appMediaTalentPageUrls(indexHtml);
  for (const card of cards) {
    const page = appMediaAssetOverrideByCardId[card.id]?.sourcePage;
    if (page && !pageUrls.includes(page)) pageUrls.push(page);
  }
  const pages = await mapWithConcurrency(pageUrls, 6, async (sourcePage) => ({
    sourcePage,
    images: appMediaImages(await fetchText(sourcePage), sourcePage),
  }));
  const pageByUrl = new Map(pages.map((page) => [page.sourcePage, page]));
  const allImages = pages.flatMap((page) => page.images);

  const mappings = cards.map((card) => {
    const talentNameJa = talentNameJaById.get(card.talentId);
    if (!talentNameJa) throw new Error(`${card.id}: missing Japanese talent name`);

    const sourceTitle = appMediaTitleAliasByCardId[card.id] ?? card.titleJa;
    const titleNeedle = normalizeForMatch(sourceTitle);
    const talentNeedle = normalizeForMatch(talentNameJa);
    const belongsToCard = (image) =>
      image.normalizedAlt.includes(titleNeedle) && image.normalizedAlt.includes(talentNeedle);
    const isIllustration = (image) => /_イラスト$/u.test(image.alt);
    const isThreeDimensional = (image) => /_3d$/iu.test(image.alt);
    // AppMedia article-link thumbnails ("…のスキルとステータス") carry both the
    // title and talent needles but are never the card icon.
    const isArticleThumbnail = (image) => /のスキルとステータス$/u.test(image.alt);
    const override = appMediaAssetOverrideByCardId[card.id];

    let illustration;
    let illustrationMatchMethod;
    if (override) {
      const overridePage = pageByUrl.get(override.sourcePage);
      if (!overridePage) throw new Error(`${card.id}: declared override page was not fetched`);
      if (!overridePage.images.some((image) => image.sourceUrl === override.iconSourceUrl)) {
        throw new Error(`${card.id}: AppMedia icon override is no longer present on the talent page`);
      }
      const detected = uniqueMatches(
        overridePage.images.filter((image) => belongsToCard(image) && isIllustration(image)),
      );
      if (
        !override.allowExternalIllustration &&
        (detected.length > 1 ||
          (detected.length === 1 && detected[0].sourceUrl !== override.illustrationSourceUrl))
      ) {
        throw new Error(`${card.id}: AppMedia illustration override disagrees with the talent page`);
      }
      illustration = {
        sourcePage: override.illustrationSourcePage ?? override.sourcePage,
        sourceUrl: override.illustrationSourceUrl,
      };
      illustrationMatchMethod = "explicit-media-override";
    } else {
      illustration = requireSingleMatch(
        card,
        "illustration",
        allImages.filter((image) => belongsToCard(image) && isIllustration(image)),
      );
      illustrationMatchMethod = appMediaTitleAliasByCardId[card.id]
        ? "normalized-source-title-alias-and-talent"
        : "normalized-japanese-title-and-talent";
    }

    const talentPage = pageByUrl.get(illustration.sourcePage);
    const icon = override
      ? {
          sourcePage: override.sourcePage,
          sourceUrl: override.iconSourceUrl,
          matchMethod: "explicit-media-override",
        }
      : {
          ...requireSingleMatch(
            card,
            "icon",
            talentPage.images.filter(
              (image) =>
                belongsToCard(image) &&
                !isIllustration(image) &&
                !isThreeDimensional(image) &&
                !isArticleThumbnail(image),
            ),
          ),
          matchMethod: appMediaTitleAliasByCardId[card.id]
            ? "normalized-source-title-alias-and-talent"
            : "normalized-japanese-title-and-talent",
        };
    if (icon.sourceUrl === illustration.sourceUrl) {
      throw new Error(`${card.id}: icon and illustration resolved to the same media URL`);
    }

    return {
      card,
      talentNameJa,
      icon,
      illustration: { ...illustration, matchMethod: illustrationMatchMethod },
    };
  });

  const iconUrls = mappings.map((mapping) => mapping.icon.sourceUrl);
  const illustrationUrls = mappings.map((mapping) => mapping.illustration.sourceUrl);
  if (new Set(iconUrls).size !== mappings.length || new Set(illustrationUrls).size !== mappings.length) {
    throw new Error("AppMedia resolved duplicate media URLs across card records");
  }

  const prepared = await mapWithConcurrency(mappings, 4, async (mapping) => {
    const cardIconRecipe = cardIconRecipes[mapping.card.id];
    const [sourceIconBytes, illustrationBytes] = await Promise.all([
      cardIconRecipe ? Promise.resolve(null) : fetchBytes(mapping.icon.sourceUrl),
      fetchBytes(mapping.illustration.sourceUrl),
    ]);
    const iconBytes = cardIconRecipe
      ? await renderReviewedCardIcon(mapping.card.id, illustrationBytes)
      : sourceIconBytes;
    const iconAsset = cardIconRecipe
      ? { ...mapping.illustration, matchMethod: "reviewed-illustration-portrait-crop" }
      : mapping.icon;
    const iconDimensions = webpDimensions(iconBytes, `${mapping.card.id} icon`);
    const illustrationDimensions = webpDimensions(
      illustrationBytes,
      `${mapping.card.id} illustration`,
    );
    if (
      iconDimensions.width !== requiredIconDimensions.width ||
      iconDimensions.height !== requiredIconDimensions.height
    ) {
      throw new Error(
        `${mapping.card.id}: icon is ${iconDimensions.width}x${iconDimensions.height}; ` +
        `required ${requiredIconDimensions.width}x${requiredIconDimensions.height}`,
      );
    }
    const floorException = illustrationFloorExceptionByCardId[mapping.card.id];
    if (floorException) {
      if (
        illustrationDimensions.width !== floorException.exactWidth ||
        illustrationDimensions.height !== floorException.exactHeight
      ) {
        throw new Error(
          `${mapping.card.id}: illustration is ${illustrationDimensions.width}x${illustrationDimensions.height}; ` +
          `the documented floor exception pins exactly ${floorException.exactWidth}x${floorException.exactHeight} ` +
          `(source changed - re-review the exception)`,
        );
      }
    } else if (
      illustrationDimensions.width < minimumIllustrationDimensions.width ||
      illustrationDimensions.height < minimumIllustrationDimensions.height
    ) {
      throw new Error(
        `${mapping.card.id}: illustration is ${illustrationDimensions.width}x${illustrationDimensions.height}; ` +
        `minimum ${minimumIllustrationDimensions.width}x${minimumIllustrationDimensions.height} ` +
        `(source: ${mapping.illustration.sourceUrl})`,
      );
    }

    const iconPath = `/game/cards/${mapping.card.id}.webp`;
    const illustrationPath = `/game/illustrations/${mapping.card.id}.webp`;
    mapping.card.artPath = iconPath;
    mapping.card.illustrationPath = illustrationPath;

    const provenance = (assetClass, asset, localPath, bytes, dimensions) => ({
      assetClass,
      cardId: mapping.card.id,
      talentId: mapping.card.talentId,
      sourcePage: asset.sourcePage,
      sourceUrl: asset.sourceUrl,
      localPath,
      retrievedAt,
      matchMethod: asset.matchMethod,
      width: dimensions.width,
      height: dimensions.height,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    });
    const iconManifest = provenance("card-icon", iconAsset, iconPath, iconBytes, iconDimensions);
    if (cardIconRecipe) {
      iconManifest.transformation = {
        recipe: mapping.card.id,
        sourceSha256: cardIconRecipe.sourceSha256,
        library: "sharp",
        version: "0.35.5",
        crop: cardIconRecipe.crop,
        width: cardIconRecipe.width,
        height: cardIconRecipe.height,
        quality: cardIconRecipe.quality,
        effort: cardIconRecipe.effort,
      };
    }

    return {
      iconBytes,
      illustrationBytes,
      manifest: {
        cardId: mapping.card.id,
        talentId: mapping.card.talentId,
        talentNameJa: mapping.talentNameJa,
        status: "downloaded",
        retrievedAt,
        icon: iconManifest,
        illustration: provenance(
          "card-illustration",
          mapping.illustration,
          illustrationPath,
          illustrationBytes,
          illustrationDimensions,
        ),
      },
    };
  });

  const manifest = prepared.map((asset) => asset.manifest);
  if (
    new Set(manifest.map((asset) => asset.icon.sha256)).size !== manifest.length ||
    new Set(manifest.map((asset) => asset.illustration.sha256)).size !== manifest.length
  ) {
    throw new Error("AppMedia returned duplicate card-art binaries");
  }
  validateManifestCoverage(cards, manifest, partial);
  await mkdir(artDirectory, { recursive: true });
  await mkdir(illustrationDirectory, { recursive: true });
  await mapWithConcurrency(prepared, 8, async (asset) => {
    await Promise.all([
      writeFile(join(artDirectory, `${asset.manifest.cardId}.webp`), asset.iconBytes),
      writeFile(
        join(illustrationDirectory, `${asset.manifest.cardId}.webp`),
        asset.illustrationBytes,
      ),
    ]);
  });

  return manifest;
}

const [english, japanese] = await Promise.all([
  fetchJsonSet(sources.english, englishFiles),
  fetchJsonSet(sources.japanese, japaneseFiles),
]);

const characters = dataMap(english["Character.json"]);
const characterGroups = dataMap(english["CharacterGrouping.json"]);
const costumes = dataMap(english["Costume.json"]);
const englishText = languageMap(
  english["LangCard_Eng.json"],
  english["LangCharacterGrouping_Eng.json"],
  english["LangCostume_Eng.json"],
  english["LangGeneratedLiveActiveSkillLevel_Eng.json"],
  english["LangGeneratedLivePassiveSkillLevel_Eng.json"],
  english["LangGeneratedLiveSpecialSkillLevel_Eng.json"],
  english["LangGeneratedLiveLeaderSkill_Eng.json"],
);
const japaneseCardText = languageMap(japanese["LangCard_Jpn.json"]);
const japaneseCharacterText = languageMap(japanese["LangCharacter_Jpn.json"]);
const talentNameJaById = new Map(
  [...characters].map(([characterId, character]) => [
    characterId,
    japaneseCharacterText.get(character.nameLangId),
  ]),
);
const activeLevels = indexLevels(english["LiveActiveSkillLevel.json"], "liveActiveSkillId");
const passiveLevels = indexLevels(english["LivePassiveSkillLevel.json"], "livePassiveSkillId");
const specialLevels = indexLevels(english["LiveSpecialSkillLevel.json"], "liveSpecialSkillId");
const leaderSkills = dataMap(english["LiveLeaderSkill.json"]);
const levelRows = indexLevels(english["CardLevel.json"], "groupId");

const cards = english["Card.json"]
  .map((record) => record.data)
  .filter((card) => [4, 5].includes(rarityFrom(card.rarity)))
  .map((card) => {
    const character = characters.get(card.characterId);
    const costume = costumes.get(card.rewardCostumeId);
    const rarity = rarityFrom(card.rarity);
    const title = englishText.get(card.nameLangId);
    const titleJa = japaneseCardText.get(card.nameLangId);
    const maxLevelRow = levelRows.get(card.cardLevelGroupId)?.at(-1);
    const parameterBase = Number(maxLevelRow?.parameterBaseValue ?? 0);
    const maxPotentialMultiplier = rarity >= 4 ? 1.1 : 1;
    const leader = leaderSkills.get(costume?.liveLeaderSkillId);
    const active = activeLevels.get(card.liveActiveSkillId) ?? [];
    const passive = passiveLevels.get(card.livePassiveSkillId) ?? [];
    const special = specialLevels.get(card.liveSpecialSkillId) ?? [];
    const talentName = character?.nameEng ?? card.characterId;
    // Character.order is the pinned upstream display position; do not derive this from the ID.
    const generationOrder = character?.order;
    if (!Number.isInteger(generationOrder) || generationOrder <= 0) {
      throw new Error(`${card.characterId}: missing pinned Character.order display position`);
    }
    const groups = (character?.regularCharacterGroupingIds ?? [])
      .map((groupId) => characterGroups.get(groupId))
      .map((group) => englishText.get(group?.nameLangId))
      .filter(Boolean);

    return {
      id: card.id,
      firstSeenAt: firstSeenAtFor(card.id),
      slug: slugify(`${talentName}-${title}-${card.id}`),
      talentId: card.characterId,
      generationOrder,
      talentName,
      title,
      titleJa,
      rarity,
      attribute: attributeNames[card.attributeType],
      generation: groups[0] ?? character?.regularCharacterGroupingNameEng ?? "Unknown",
      groups,
      branch: branchFrom(character?.characterProductionId),
      color: `#${character?.color1 ?? "58c8e8"}`,
      assetId: card.assetId,
      artPath: null,
      illustrationPath: null,
      maxLevel: Number(maxLevelRow?.level ?? 0),
      parameterDistribution: {
        performance: card.performancePermilMultiply / 1000,
        technique: card.techniquePermilMultiply / 1000,
        sense: card.sensePermilMultiply / 1000,
      },
      parameters: {
        oneCopyMaxLevel: {
          performance: Math.ceil(parameterBase * card.performancePermilMultiply / 1000),
          technique: Math.ceil(parameterBase * card.techniquePermilMultiply / 1000),
          sense: Math.ceil(parameterBase * card.sensePermilMultiply / 1000),
        },
        maxPotential: {
          performance: Math.ceil(parameterBase * card.performancePermilMultiply / 1000 * maxPotentialMultiplier),
          technique: Math.ceil(parameterBase * card.techniquePermilMultiply / 1000 * maxPotentialMultiplier),
          sense: Math.ceil(parameterBase * card.sensePermilMultiply / 1000 * maxPotentialMultiplier),
        },
      },
      skills: {
        active: active.map((level) => skillView(level, englishText)),
        passive: passive.map((level) => skillView(level, englishText)),
        special: special.map((level) => skillView(level, englishText)),
      },
      leaderOutfit: {
        costumeId: costume?.id ?? card.rewardCostumeId,
        costumeName: englishText.get(costume?.nameLangId) ?? title,
        description: englishText.get(leader?.descriptionLangId) ?? null,
        effectGroupId: leader?.livePassiveSkillEffectGroupId ?? null,
        triggerGroupId: leader?.liveSkillTriggerGroupId ?? null,
        additionalEffectGroupId: leader?.additionalLivePassiveSkillEffectGroupId ?? null,
        additionalTriggerGroupId: leader?.additionalLiveSkillTriggerGroupId ?? null,
      },
    };
  })
  .sort((left, right) => {
    if (left.rarity !== right.rarity) return right.rarity - left.rarity;
    return left.talentName.localeCompare(right.talentName) || left.id.localeCompare(right.id);
  });

let manifest;
if (skipArt) {
  const storedManifest = JSON.parse(await readFile(assetManifestFile, "utf8"));
  manifest = storedManifest.assets;
  validateManifestCoverage(cards, manifest);
  const assetByCardId = new Map(manifest.map((entry) => [entry.cardId, entry]));
  for (const card of cards) {
    const asset = assetByCardId.get(card.id);
    card.artPath = asset?.icon?.localPath ?? null;
    card.illustrationPath = asset?.illustration?.localPath ?? null;
  }
} else if (reuseVerifiedArt) {
  const storedManifest = JSON.parse(await readFile(assetManifestFile, "utf8"));
  const reusable = new Map();
  for (const card of cards) {
    const oldCard = existingCardById.get(card.id);
    const asset = storedManifest.assets.find((entry) => entry.cardId === card.id);
    if (!oldCard || !asset || asset.talentId !== card.talentId || asset.status !== "downloaded" ||
        oldCard.assetId !== card.assetId || oldCard.titleJa !== card.titleJa) continue;
    for (const record of [asset.icon, asset.illustration]) {
      if (!record?.localPath || !record.sha256) throw new Error(`${card.id}: incomplete cached art`);
      const bytes = await readFile(join(root, "apps/web/public", record.localPath));
      if (createHash("sha256").update(bytes).digest("hex") !== record.sha256 || bytes.length !== record.bytes) {
        throw new Error(`${card.id}: cached art failed verification; restore it or re-download it`);
      }
    }
    reusable.set(card.id, asset);
    card.artPath = asset.icon.localPath;
    card.illustrationPath = asset.illustration.localPath;
  }
  const downloaded = await downloadArt(cards.filter((card) => !reusable.has(card.id)), talentNameJaById, true);
  manifest = [...storedManifest.assets.filter((asset) => reusable.has(asset.cardId)), ...downloaded];
  validateManifestCoverage(cards, manifest);
} else {
  manifest = await downloadArt(cards, talentNameJaById);
}

const payload = {
  schemaVersion: 1,
  retrievedAt,
  sourceSnapshots: sources,
  counts: {
    talents: new Set(cards.map((card) => card.talentId)).size,
    fourStar: cards.filter((card) => card.rarity === 4).length,
    fiveStar: cards.filter((card) => card.rarity === 5).length,
    total: cards.length,
    art: manifest.filter((entry) => entry.status === "downloaded").length,
  },
  notes: [
    "HolodoriDB tables are joined by explicit IDs and pinned commits.",
    "One-copy parameters use the maximum level curve without duplicate Potential bonuses.",
    "Max-Potential parameters apply the rarity 4/5 10% all-parameter Potential bonus.",
  ],
  cards,
};

await mkdir(dirname(outputFile), { recursive: true });
await writeFile(outputFile, `${JSON.stringify(payload, null, 2)}\n`);
if (!skipArt) {
  await writeFile(
    assetManifestFile,
    `${JSON.stringify({
      schemaVersion: 2,
      retrievedAt,
      source: sources.art,
      expectedCounts: {
        cards: cards.length,
        icons: cards.length,
        illustrations: cards.length,
      },
      assets: manifest,
    }, null, 2)}\n`,
  );
  execFileSync(process.execPath, [join(root, "scripts/generate-reviewed-icons.mjs")], { cwd: root, stdio: "inherit" });
  execFileSync(process.execPath, [join(root, "scripts/generate-art-previews.mjs")], { cwd: root, stdio: "inherit" });
}

const missingArt = manifest.filter((entry) => entry.status !== "downloaded");
console.log(`Normalized ${cards.length} cards (${payload.counts.fiveStar} five-star, ${payload.counts.fourStar} four-star).`);
console.log(`${skipArt ? "Reused" : "Prepared"} ${payload.counts.art} verified card-art pairs; ${missingArt.length} unresolved.`);
if (missingArt.length > 0) {
  console.log(`Missing: ${missingArt.map((entry) => entry.cardId).join(", ")}`);
  process.exitCode = 1;
}
