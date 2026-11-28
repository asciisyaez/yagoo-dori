// Documented original-size illustration exceptions.
// Each entry pins the EXACT dimensions of the best available original at
// intake time, so any silent source change still fails loudly. Remove an
// entry (and re-sync) as soon as a sanctioned source posts a compliant
// >= 2282x1284 original.
export const illustrationFloorExceptionByCardId = Object.freeze({
  "card-00015-5-uniq-0120-00": Object.freeze({ exactWidth: 2101, exactHeight: 1165, reason: "2026-11-28 intake: AppMedia publishes the card icon and a 1000x562 illustration; the public Game8 original is 2101x1165 and is stored unchanged without upscaling.", upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original", recordedAt: "2026-11-28" }),
  "card-00028-5-uniq-0121-00": Object.freeze({ exactWidth: 2101, exactHeight: 1165, reason: "2026-11-28 intake: AppMedia publishes the card icon and a 1000x562 illustration; the public Game8 original is 2101x1165 and is stored unchanged without upscaling.", upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original", recordedAt: "2026-11-28" }),
  "card-04003-5-uniq-0122-00": Object.freeze({ exactWidth: 2101, exactHeight: 1165, reason: "2026-11-28 intake: AppMedia publishes the card icon and a 1000x562 illustration; the public Game8 original is 2101x1165 and is stored unchanged without upscaling.", upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original", recordedAt: "2026-11-28" }),
  "card-04013-5-uniq-0123-00": Object.freeze({ exactWidth: 2101, exactHeight: 1165, reason: "2026-11-28 intake: AppMedia publishes the card icon and a 1000x562 illustration; the public Game8 original is 2101x1165 and is stored unchanged without upscaling.", upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original", recordedAt: "2026-11-28" }),
  "card-00007-5-uniq-0096-00": Object.freeze({ exactWidth: 2100, exactHeight: 1165, reason: "2026-10-30: Game8 original, stored without upscaling.", upgradeWhen: "a sanctioned source posts a >=2282x1284 original", recordedAt: "2026-10-30" }),
  "card-03007-5-uniq-0100-00": Object.freeze({ exactWidth: 2100, exactHeight: 1165, reason: "2026-10-30: Game8 original, stored without upscaling.", upgradeWhen: "a sanctioned source posts a >=2282x1284 original", recordedAt: "2026-10-30" }),
  "card-04015-5-uniq-0099-00": Object.freeze({ exactWidth: 2100, exactHeight: 1165, reason: "2026-10-30: Game8 original, stored without upscaling.", upgradeWhen: "a sanctioned source posts a >=2282x1284 original", recordedAt: "2026-10-30" }),
  "card-06004-5-uniq-0098-00": Object.freeze({ exactWidth: 2100, exactHeight: 1165, reason: "2026-10-30: Game8 original, stored without upscaling.", upgradeWhen: "a sanctioned source posts a >=2282x1284 original", recordedAt: "2026-10-30" }),
  "card-06005-5-uniq-0097-00": Object.freeze({ exactWidth: 2100, exactHeight: 1165, reason: "2026-10-30: Game8 original, stored without upscaling.", upgradeWhen: "a sanctioned source posts a >=2282x1284 original", recordedAt: "2026-10-30" }),

  "card-00027-5-uniq-0092-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-10-19 intake: the public Game8 Member page provides this original; AppMedia has no full card illustration. Stored unchanged without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-10-19",
  }),
  "card-00032-5-uniq-0093-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-10-19 intake: the public Game8 Member page provides this original; AppMedia has no full card illustration. Stored unchanged without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-10-19",
  }),
  "card-03008-5-uniq-0095-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-10-19 intake: the public Game8 Member page provides this original; AppMedia has no full card illustration. Stored unchanged without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-10-19",
  }),
  "card-04014-5-uniq-0094-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-10-19 intake: the public Game8 Member page provides this original; AppMedia has no full card illustration. Stored unchanged without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-10-19",
  }),
  "card-00030-5-uniq-0089-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-10-07 intake: AppMedia exposes only a 152x86 card thumbnail; the declared Game8 public card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-10-07",
  }),
  "card-00034-5-uniq-0090-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-10-07 intake: AppMedia exposes only a 152x86 card thumbnail; the declared Game8 public card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-10-07",
  }),
  "card-06003-5-uniq-0091-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-10-07 intake: AppMedia exposes only a 152x86 card thumbnail; the declared Game8 public card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-10-07",
  }),
  "card-03003-5-uniq-0115-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-11-14 intake: AppMedia publishes the card icon but not a full card illustration; the public Game8 card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-03001-5-uniq-0114-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-11-14 intake: AppMedia publishes the card icon but not a full card illustration; the public Game8 card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-03002-5-uniq-0113-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-11-14 intake: AppMedia publishes the card icon but not a full card illustration; the public Game8 card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-04007-5-uniq-0106-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "Public Game8 original stored unchanged without upscaling.",
    upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-00031-5-uniq-0105-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "Public Game8 original stored unchanged without upscaling.",
    upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-00019-5-uniq-0108-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "Public Game8 original stored unchanged without upscaling.",
    upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-03006-5-uniq-0107-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "Public Game8 original stored unchanged without upscaling.",
    upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-00002-5-uniq-0104-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "Public Game8 original stored unchanged without upscaling.",
    upgradeWhen: "AppMedia or Game8 posts a >=2282x1284 original",
    recordedAt: "2026-11-14",
  }),
  "card-00004-5-uniq-0081-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-09-19 intake: AppMedia has no full card illustration; the declared Game8 public card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-09-19",
  }),
  "card-00035-5-uniq-0082-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-09-19 intake: AppMedia has no full card illustration; the declared Game8 public card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-09-19",
  }),
  "card-04013-5-uniq-0083-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-09-19 intake: AppMedia has no full card illustration; the declared Game8 public card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-09-19",
  }),
  "card-03005-5-uniq-0084-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason: "2026-09-19 intake: AppMedia has no full card illustration; the declared Game8 public card page provides this 2101x1165 original, stored without upscaling.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-09-19",
  }),
  "card-00015-5-uniq-0067-00": Object.freeze({
    exactWidth: 2098,
    exactHeight: 1179,
    reason:
      "Release-day intake (same 2026-08 summer banner): the AppMedia original upload is 2098x1179 and the declared Game8 fallback pages do not list the card yet.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    approvedAt: "2026-08-07",
  }),
  "card-00018-5-uniq-0068-00": Object.freeze({
    exactWidth: 2099,
    exactHeight: 1179,
    reason:
      "Release-day intake: the AppMedia original upload is 2099x1179 and the declared Game8 fallback pages do not list the card yet.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    approvedAt: "2026-08-07",
  }),
  "card-00010-5-uniq-0069-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason:
      "2026-08-17 intake: the declared Game8 fallback has the best available original for the released card; AppMedia exposes only a small article thumbnail and outfit illustration.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    approvedAt: "2026-08-17",
  }),
  "card-00028-5-uniq-0070-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason:
      "2026-08-17 intake: the declared Game8 fallback has the best available original for the released card; AppMedia exposes only a small article thumbnail and outfit illustration.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    approvedAt: "2026-08-17",
  }),
  "card-03004-5-uniq-0073-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason:
      "2026-08-17 intake: the declared Game8 fallback has the best available original for the released card; AppMedia exposes only a small article thumbnail and outfit illustration.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    approvedAt: "2026-08-17",
  }),
  "card-04001-5-uniq-0071-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason:
      "2026-08-17 intake: the declared Game8 fallback has the best available original for the released card; AppMedia exposes only a small article thumbnail and outfit illustration.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    approvedAt: "2026-08-17",
  }),
  "card-04003-5-uniq-0072-00": Object.freeze({
    exactWidth: 2101,
    exactHeight: 1165,
    reason:
      "2026-08-17 intake: the declared Game8 fallback has the best available original for the released card; AppMedia exposes only a small article thumbnail and outfit illustration.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    approvedAt: "2026-08-17",
  }),
  "card-00006-5-uniq-0074-00": Object.freeze({
    exactWidth: 1120,
    exactHeight: 620,
    reason:
      "2026-08-29 intake: the current AppMedia and declared Game8 fallback expose a 1120x620 card original for the released banner; pin it until a sanctioned source posts a higher-resolution original.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-08-29",
  }),
  "card-00014-5-uniq-0075-00": Object.freeze({
    exactWidth: 1120,
    exactHeight: 620,
    reason:
      "2026-08-29 intake: the current AppMedia and declared Game8 fallback expose a 1120x620 card original for the released banner; pin it until a sanctioned source posts a higher-resolution original.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-08-29",
  }),
  "card-00016-5-uniq-0076-00": Object.freeze({
    exactWidth: 1120,
    exactHeight: 620,
    reason:
      "2026-08-29 intake: the current AppMedia and declared Game8 fallback expose a 1120x620 card original for the released banner; pin it until a sanctioned source posts a higher-resolution original.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-08-29",
  }),
  "card-00017-5-uniq-0077-00": Object.freeze({
    exactWidth: 1120,
    exactHeight: 620,
    reason:
      "2026-08-29 intake: the current AppMedia and declared Game8 fallback expose a 1120x620 card original for the released banner; pin it until a sanctioned source posts a higher-resolution original.",
    upgradeWhen: "a sanctioned source posts a >=2282x1284 original",
    recordedAt: "2026-08-29",
  }),
});
