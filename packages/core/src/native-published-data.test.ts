import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import cardArtManifestJson from "../../../data/generated/card-art-manifest.json";

import { mechanicsCardById } from "./mechanics";
import { chartTimelineData } from "./chart-timelines";
import { guideRatingTimelineUnavailableByKey } from "./guide-rating-timelines";
import {
  nativeGuideByAnchorCardId,
  nativeGuideBySlug,
  nativeGuideData,
} from "./native-guide-data";
import { nativeRankingData } from "./native-ranking-data";
import { evaluateNativeRelativeUtility } from "./native-utility";
import { publicCardById, publicCards, publicData } from "./public-data";
import { songContextData } from "./song-contexts";

const PINNED_GUIDE_ROSTER_COMMIT = "76f8000e75ca813e377ba32a50fa9b4644d6ebbd";

const EXPECTED_GUIDE_IDENTITIES = [
  {"anchorCardId": "card-00007-5-uniq-0096-00", "talentId": "chr-00007", "talentName": "Natsuiro Matsuri", "cardTitle": "Wolf's Sugary Trick", "leaders": {"premium": "card-00007-5-uniq-0096-00", "standard": "card-00007-5-uniq-0096-00", "accessible-4-star": "card-00007-4-cmmn-0000-00"}},
  {"anchorCardId": "card-03007-5-uniq-0100-00", "talentId": "chr-03007", "talentName": "Vestia Zeta", "cardTitle": "Heartbeat Clinic", "leaders": {"premium": "card-03007-5-uniq-0100-00", "standard": "card-03007-5-uniq-0100-00", "accessible-4-star": "card-03007-4-cmmn-0000-00"}},
  {"anchorCardId": "card-04015-5-uniq-0099-00", "talentId": "chr-04015", "talentName": "Nerissa Ravencroft", "cardTitle": "Bewitching Elixir", "leaders": {"premium": "card-04015-5-uniq-0054-00", "standard": "card-04015-5-uniq-0054-00", "accessible-4-star": "card-04015-4-cmmn-0000-00"}},
  {"anchorCardId": "card-06004-5-uniq-0098-00", "talentId": "chr-06004", "talentName": "Juufuutei Raden", "cardTitle": "Noble Elegance", "leaders": {"premium": "card-06004-5-uniq-0098-00", "standard": "card-06004-5-uniq-0098-00", "accessible-4-star": "card-06004-4-cmmn-0000-00"}},
  {"anchorCardId": "card-06005-5-uniq-0097-00", "talentId": "chr-06005", "talentName": "Todoroki Hajime", "cardTitle": "Jiangshi Midnight Waltz", "leaders": {"premium": "card-06005-5-uniq-0097-00", "standard": "card-06005-5-uniq-0097-00", "accessible-4-star": "card-06005-4-cmmn-0000-00"}},

  {
    "anchorCardId": "card-00027-5-uniq-0092-00",
    "talentId": "chr-00027",
    "talentName": "Tokoyami Towa",
    "cardTitle": "Shady Hammock Days",
    "leaders": {
      "premium": "card-00027-5-uniq-0092-00",
      "standard": "card-00027-5-uniq-0092-00",
      "accessible-4-star": "card-00027-4-cmmn-0000-00"
    }
  },
  {
    "anchorCardId": "card-00032-5-uniq-0093-00",
    "talentId": "chr-00032",
    "talentName": "Shishiro Botan",
    "cardTitle": "Slurping Frenzy",
    "leaders": {
      "premium": "card-00032-5-uniq-0093-00",
      "standard": "card-00032-5-uniq-0026-00",
      "accessible-4-star": "card-00032-4-cmmn-0000-00"
    }
  },
  {
    "anchorCardId": "card-03008-5-uniq-0095-00",
    "talentId": "chr-03008",
    "talentName": "Kaela Kovalskia",
    "cardTitle": "Shady Shiny Memory",
    "leaders": {
      "premium": "card-03008-5-uniq-0040-00",
      "standard": "card-03008-5-uniq-0095-00",
      "accessible-4-star": "card-03008-4-cmmn-0000-00"
    }
  },
  {
    "anchorCardId": "card-04014-5-uniq-0094-00",
    "talentId": "chr-04014",
    "talentName": "Koseki Bijou",
    "cardTitle": "Beaming Sandcastle",
    "leaders": {
      "premium": "card-04014-5-uniq-0094-00",
      "standard": "card-04014-5-uniq-0094-00",
      "accessible-4-star": "card-04014-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-00004-5-uniq-0081-00",
    talentId: "chr-00004",
    talentName: "Aki Rosenthal",
    cardTitle: "Mystic Sun Swing",
    leaders: {
      premium: "card-00004-5-uniq-0081-00",
      standard: "card-00004-5-uniq-0081-00",
      "accessible-4-star": "card-00004-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-00035-5-uniq-0082-00",
    talentId: "chr-00035",
    talentName: "La+ Darknesss",
    cardTitle: "Leader’s Secret Pool",
    leaders: {
      premium: "card-00035-5-uniq-0082-00",
      standard: "card-00035-5-uniq-0082-00",
      "accessible-4-star": "card-00035-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-03005-5-uniq-0084-00",
    talentId: "chr-03005",
    talentName: "Anya Melfissa",
    cardTitle: "Chill Sunny Holiday",
    leaders: {
      premium: "card-03005-5-uniq-0037-00",
      standard: "card-03005-5-uniq-0084-00",
      "accessible-4-star": "card-03005-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-04013-5-uniq-0083-00",
    talentId: "chr-04013",
    talentName: "Shiori Novella",
    cardTitle: "Archived Night Pool",
    leaders: {
      premium: "card-04013-5-uniq-0083-00",
      standard: "card-04013-5-uniq-0083-00",
      "accessible-4-star": "card-04013-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-00036-5-uniq-0078-00",
    talentId: "chr-00036",
    talentName: "Takane Lui",
    cardTitle: "Relaxing Executive",
    leaders: {
      premium: "card-00036-5-uniq-0078-00",
      standard: "card-00036-5-uniq-0078-00",
      "accessible-4-star": "card-00036-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-04016-5-uniq-0079-00",
    talentId: "chr-04016",
    talentName: "Fuwawa Abyssgard",
    cardTitle: "Fluffy Flowing Summer",
    leaders: {
      premium: "card-04016-5-uniq-0079-00",
      standard: "card-04016-5-uniq-0055-00",
      "accessible-4-star": "card-04016-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-04017-5-uniq-0080-00",
    talentId: "chr-04017",
    talentName: "Mococo Abyssgard",
    cardTitle: "Fuzzy Breezy Summer",
    leaders: {
      premium: "card-04017-5-uniq-0080-00",
      standard: "card-04017-5-uniq-0080-00",
      "accessible-4-star": "card-04017-4-cmmn-0000-00"
    }
  },
  {
    anchorCardId: "card-00006-5-uniq-0074-00",
    talentId: "chr-00006",
    talentName: "Shirakami Fubuki",
    cardTitle: "Twinkle on the Shore",
    leaders: {
      premium: "card-00006-5-uniq-0074-00",
      standard: "card-00006-5-uniq-0074-00",
      "accessible-4-star": "card-00006-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00014-5-uniq-0075-00",
    talentId: "chr-00014",
    talentName: "Ookami Mio",
    cardTitle: "Drowsy Wolf Heart",
    leaders: {
      premium: "card-00014-5-uniq-0075-00",
      standard: "card-00014-5-uniq-0075-00",
      "accessible-4-star": "card-00014-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00016-5-uniq-0076-00",
    talentId: "chr-00016",
    talentName: "Nekomata Okayu",
    cardTitle: "Parasol Stray Cat",
    leaders: {
      premium: "card-00016-5-uniq-0014-00",
      standard: "card-00016-5-uniq-0014-00",
      "accessible-4-star": "card-00016-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00017-5-uniq-0077-00",
    talentId: "chr-00017",
    talentName: "Inugami Korone",
    cardTitle: "Jungle Fever Dance",
    leaders: {
      premium: "card-00017-5-uniq-0077-00",
      standard: "card-00017-5-uniq-0077-00",
      "accessible-4-star": "card-00017-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00012-5-uniq-0062-00",
    talentId: "chr-00012",
    talentName: "Oozora Subaru",
    cardTitle: "Vibrant Sun Splash!",
    leaders: {
      premium: "card-00012-5-uniq-0012-00",
      standard: "card-00012-5-uniq-0012-00",
      "accessible-4-star": "card-00012-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00013-5-uniq-0002-00",
    talentId: "chr-00013",
    talentName: "AZKi",
    cardTitle: "A Flower in Full Bloom",
    leaders: {
      premium: "card-00013-5-uniq-0002-00",
      standard: "card-00013-5-uniq-0002-00",
      "accessible-4-star": "card-00013-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00015-5-uniq-0067-00",
    talentId: "chr-00015",
    talentName: "Sakura Miko",
    cardTitle: "Radiant Beach Shot",
    leaders: {
      premium: "card-00015-5-uniq-0067-00",
      standard: "card-00015-5-uniq-0067-00",
      "accessible-4-star": "card-00015-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00018-5-uniq-0068-00",
    talentId: "chr-00018",
    talentName: "Hoshimachi Suisei",
    cardTitle: "Water Gun Arpeggio",
    leaders: {
      premium: "card-00018-5-uniq-0068-00",
      standard: "card-00018-5-uniq-0068-00",
      "accessible-4-star": "card-00018-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00019-5-uniq-0016-00",
    talentId: "chr-00019",
    talentName: "Usada Pekora",
    cardTitle: "Playful Rabbit Field",
    leaders: {
      premium: "card-00019-5-uniq-0016-00",
      standard: "card-00019-5-uniq-0016-00",
      "accessible-4-star": "card-00019-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00021-5-uniq-0064-00",
    talentId: "chr-00021",
    talentName: "Shiranui Flare",
    cardTitle: "Sparks at Sunset",
    leaders: {
      premium: "card-00021-5-uniq-0064-00",
      standard: "card-00021-5-uniq-0064-00",
      "accessible-4-star": "card-00021-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00022-5-uniq-0063-00",
    talentId: "chr-00022",
    talentName: "Shirogane Noel",
    cardTitle: "Serene Wave Knight",
    leaders: {
      premium: "card-00022-5-uniq-0063-00",
      standard: "card-00022-5-uniq-0063-00",
      "accessible-4-star": "card-00022-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00026-5-uniq-0065-00",
    talentId: "chr-00026",
    talentName: "Tsunomaki Watame",
    cardTitle: "Floatie Float Time",
    leaders: {
      premium: "card-00026-5-uniq-0065-00",
      standard: "card-00026-5-uniq-0021-00",
      "accessible-4-star": "card-00026-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-06002-5-uniq-0066-00",
    talentId: "chr-06002",
    talentName: "Otonose Kanade",
    cardTitle: "Breezy Smile Chords",
    leaders: {
      premium: "card-06002-5-uniq-0066-00",
      standard: "card-06002-5-uniq-0066-00",
      "accessible-4-star": "card-06002-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00010-5-uniq-0069-00",
    talentId: "chr-00010",
    talentName: "Nakiri Ayame",
    cardTitle: "Oni Way: Breezy Resort",
    leaders: {
      premium: "card-00010-5-uniq-0010-00",
      standard: "card-00010-5-uniq-0069-00",
      "accessible-4-star": "card-00010-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00028-5-uniq-0070-00",
    talentId: "chr-00028",
    talentName: "Himemori Luna",
    cardTitle: "Spoiled Beach Princess",
    leaders: {
      premium: "card-00028-5-uniq-0070-00",
      standard: "card-00028-5-uniq-0070-00",
      "accessible-4-star": "card-00028-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-03004-5-uniq-0073-00",
    talentId: "chr-03004",
    talentName: "Kureiji Ollie",
    cardTitle: "Crazy Summer Dive",
    leaders: {
      premium: "card-03004-5-uniq-0073-00",
      standard: "card-03004-5-uniq-0036-00",
      "accessible-4-star": "card-03004-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-04001-5-uniq-0071-00",
    talentId: "chr-04001",
    talentName: "Mori Calliope",
    cardTitle: "Beach Reaper's Spike",
    leaders: {
      premium: "card-04001-5-uniq-0042-00",
      standard: "card-04001-5-uniq-0042-00",
      "accessible-4-star": "card-04001-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-04003-5-uniq-0072-00",
    talentId: "chr-04003",
    talentName: "Ninomae Ina'nis",
    cardTitle: "Tracing Tide Memories",
    leaders: {
      premium: "card-04003-5-uniq-0044-00",
      standard: "card-04003-4-cmmn-0000-00",
      "accessible-4-star": "card-04003-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00023-5-uniq-0085-00",
    talentId: "chr-00023",
    talentName: "Houshou Marine",
    cardTitle: "Hoard the Loot!♡",
    leaders: {
      premium: "card-00023-5-uniq-0085-00",
      standard: "card-00023-5-uniq-0085-00",
      "accessible-4-star": "card-00023-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00030-5-uniq-0089-00",
    talentId: "chr-00030",
    talentName: "Yukihana Lamy",
    cardTitle: "A Cool, Healing Sip",
    leaders: {
      premium: "card-00030-5-uniq-0089-00",
      standard: "card-00030-5-uniq-0089-00",
      "accessible-4-star": "card-00030-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00034-5-uniq-0090-00",
    talentId: "chr-00034",
    talentName: "Omaru Polka",
    cardTitle: "Shared BBQ Bliss",
    leaders: {
      premium: "card-00034-5-uniq-0090-00",
      standard: "card-00034-5-uniq-0090-00",
      "accessible-4-star": "card-00034-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00037-5-uniq-0086-00",
    talentId: "chr-00037",
    talentName: "Hakui Koyori",
    cardTitle: "A Glance of Adventure",
    leaders: {
      premium: "card-00037-5-uniq-0030-00",
      standard: "card-00037-5-uniq-0030-00",
      "accessible-4-star": "card-00037-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-03009-5-uniq-0088-00",
    talentId: "chr-03009",
    talentName: "Kobo Kanaeru",
    cardTitle: "Tidal Body & Soul",
    leaders: {
      premium: "card-03009-5-uniq-0088-00",
      standard: "card-03009-5-uniq-0088-00",
      "accessible-4-star": "card-03009-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-04012-5-uniq-0087-00",
    talentId: "chr-04012",
    talentName: "Hakos Baelz",
    cardTitle: "My Absolute Fav!",
    leaders: {
      premium: "card-04012-5-uniq-0087-00",
      standard: "card-04012-5-uniq-0087-00",
      "accessible-4-star": "card-04012-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-06003-5-uniq-0091-00",
    talentId: "chr-06003",
    talentName: "Ichijou Ririka",
    cardTitle: "Night Summer Smile",
    leaders: {
      premium: "card-06003-5-uniq-0059-00",
      standard: "card-06003-5-uniq-0059-00",
      "accessible-4-star": "card-06003-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00002-5-uniq-0104-00",
    talentId: "chr-00002",
    talentName: "Robocosan",
    cardTitle: "Autumn Date with High-Spec Me",
    leaders: {
      premium: "card-00002-5-uniq-0104-00",
      standard: "card-00002-5-uniq-0104-00",
      "accessible-4-star": "card-00002-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00019-5-uniq-0108-00",
    talentId: "chr-00019",
    talentName: "Usada Pekora",
    cardTitle: "Whimsical Steps, Dressed to Shine",
    leaders: {
      premium: "card-00019-5-uniq-0108-00",
      standard: "card-00019-5-uniq-0108-00",
      "accessible-4-star": "card-00019-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-04007-5-uniq-0106-00",
    talentId: "chr-04007",
    talentName: "IRyS",
    cardTitle: "Sowing Hope",
    leaders: {
      premium: "card-04007-5-uniq-0106-00",
      standard: "card-04007-5-uniq-0047-00",
      "accessible-4-star": "card-04007-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00031-5-uniq-0105-00",
    talentId: "chr-00031",
    talentName: "Momosuzu Nene",
    cardTitle: "Vibrant Shower of Fallen Gold",
    leaders: {
      premium: "card-00031-5-uniq-0105-00",
      standard: "card-00031-5-uniq-0105-00",
      "accessible-4-star": "card-00031-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-03006-5-uniq-0107-00",
    talentId: "chr-03006",
    talentName: "Pavolia Reine",
    cardTitle: "The Breeze of Ginkgo Trees",
    leaders: {
      premium: "card-03006-5-uniq-0038-00",
      standard: "card-03006-5-uniq-0107-00",
      "accessible-4-star": "card-03006-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-03001-5-uniq-0114-00",
    talentId: "chr-03001",
    talentName: "Ayunda Risu",
    cardTitle: "Drowsy Morning Routine",
    leaders: {
      premium: "card-03001-5-uniq-0114-00",
      standard: "card-03001-5-uniq-0033-00",
      "accessible-4-star": "card-03001-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-03002-5-uniq-0113-00",
    talentId: "chr-03002",
    talentName: "Moona Hoshinova",
    cardTitle: "Starlight Soak",
    leaders: {
      premium: "card-03002-5-uniq-0113-00",
      standard: "card-03002-5-uniq-0113-00",
      "accessible-4-star": "card-03002-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-03003-5-uniq-0115-00",
    talentId: "chr-03003",
    talentName: "Airani Iofifteen",
    cardTitle: "Radiant Solstice Smile",
    leaders: {
      premium: "card-03003-5-uniq-0115-00",
      standard: "card-03003-5-uniq-0115-00",
      "accessible-4-star": "card-03003-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00015-5-uniq-0120-00",
    talentId: "chr-00015",
    talentName: "Sakura Miko",
    cardTitle: "Behold, the Elite Santa!",
    leaders: {
      premium: "card-00015-5-uniq-0067-00",
      standard: "card-00015-5-uniq-0067-00",
      "accessible-4-star": "card-00015-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-00028-5-uniq-0121-00",
    talentId: "chr-00028",
    talentName: "Himemori Luna",
    cardTitle: "Resplendent Princess Symphony",
    leaders: {
      premium: "card-00028-5-uniq-0121-00",
      standard: "card-00028-5-uniq-0121-00",
      "accessible-4-star": "card-00028-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-04003-5-uniq-0122-00",
    talentId: "chr-04003",
    talentName: "Ninomae Ina'nis",
    cardTitle: "Sweet Snow INAvitation",
    leaders: {
      premium: "card-04003-5-uniq-0122-00",
      standard: "card-04003-5-uniq-0122-00",
      "accessible-4-star": "card-04003-4-cmmn-0000-00",
    },
  },
  {
    anchorCardId: "card-04013-5-uniq-0123-00",
    talentId: "chr-04013",
    talentName: "Shiori Novella",
    cardTitle: "Lured by Candlelight",
    leaders: {
      premium: "card-04013-5-uniq-0123-00",
      standard: "card-04013-5-uniq-0123-00",
      "accessible-4-star": "card-04013-4-cmmn-0000-00",
    },
  },
] as const;

const EXPECTED_LEADER_IDENTITIES = {
  "card-00027-5-uniq-0092-00": {
    "cardTitle": "Shady Hammock Days",
    "costumeId": "cos-00027-uniq-0092-00",
    "costumeName": "Dusk Horizon",
    "leaderSkillId": "live_leader_skill-card-00027-5-uniq-0092-00"
  },
  "card-00027-4-cmmn-0000-00": {
    "cardTitle": "Midnight Serenity",
    "costumeId": "cos-00027-cmmn-0000-00",
    "costumeName": "Dreamy Drop",
    "leaderSkillId": "live_leader_skill-card-00027-4-cmmn-0000-00"
  },
  "card-00032-5-uniq-0093-00": {
    "cardTitle": "Slurping Frenzy",
    "costumeId": "cos-00032-uniq-0093-00",
    "costumeName": "Solar Savage",
    "leaderSkillId": "live_leader_skill-card-00032-5-uniq-0093-00"
  },
  "card-00032-4-cmmn-0000-00": {
    "cardTitle": "Majestic Roar",
    "costumeId": "cos-00032-cmmn-0000-00",
    "costumeName": "Dreamy Drop",
    "leaderSkillId": "live_leader_skill-card-00032-4-cmmn-0000-00"
  },
  "card-03008-5-uniq-0095-00": {
    "cardTitle": "Shady Shiny Memory",
    "costumeId": "cos-03008-uniq-0095-00",
    "costumeName": "Fiery Alloy",
    "leaderSkillId": "live_leader_skill-card-03008-5-uniq-0095-00"
  },
  "card-03008-4-cmmn-0000-00": {
    "cardTitle": "Forge-Fire Fever",
    "costumeId": "cos-03008-cmmn-0000-00",
    "costumeName": "Dreamy Drop",
    "leaderSkillId": "live_leader_skill-card-03008-4-cmmn-0000-00"
  },
  "card-04014-5-uniq-0094-00": {
    "cardTitle": "Beaming Sandcastle",
    "costumeId": "cos-04014-uniq-0094-00",
    "costumeName": "Glittering Gem",
    "leaderSkillId": "live_leader_skill-card-04014-5-uniq-0094-00"
  },
  "card-04014-4-cmmn-0000-00": {
    "cardTitle": "Radiant Innocence",
    "costumeId": "cos-04014-cmmn-0000-00",
    "costumeName": "Dreamy Drop",
    "leaderSkillId": "live_leader_skill-card-04014-4-cmmn-0000-00"
  },
  "card-00004-4-cmmn-0000-00": {
    cardTitle: "Curious Elf Melody",
    costumeId: "cos-00004-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00004-4-cmmn-0000-00"
  },
  "card-00004-5-uniq-0081-00": {
    cardTitle: "Mystic Sun Swing",
    costumeId: "cos-00004-uniq-0081-00",
    costumeName: "Prism Allure",
    leaderSkillId: "live_leader_skill-card-00004-5-uniq-0081-00"
  },
  "card-00006-4-cmmn-0000-00": {
    cardTitle: "Max-Gear Fox Show",
    costumeId: "cos-00006-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00006-4-cmmn-0000-00"
  },
  "card-00006-5-uniq-0074-00": {
    cardTitle: "Twinkle on the Shore",
    costumeId: "cos-00006-uniq-0074-00",
    costumeName: "1UP Sporty",
    leaderSkillId: "live_leader_skill-card-00006-5-uniq-0074-00"
  },
  "card-00010-4-cmmn-0000-00": {
    cardTitle: "Demonic Encore",
    costumeId: "cos-00010-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00010-4-cmmn-0000-00"
  },
  "card-00010-5-uniq-0010-00": {
    cardTitle: "Spirit Realm Lantern",
    costumeId: "cos-00010-uniq-0010-00",
    costumeName: "Demon Spider Lily",
    leaderSkillId: "live_leader_skill-card-00010-5-uniq-0010-00"
  },
  "card-00010-5-uniq-0069-00": {
    cardTitle: "Oni Way: Breezy Resort",
    costumeId: "cos-00010-uniq-0069-00",
    costumeName: "Endless Summer Lycoris",
    leaderSkillId: "live_leader_skill-card-00010-5-uniq-0069-00"
  },
  "card-00012-4-cmmn-0000-00": {
    cardTitle: "Radiant Soul Jam",
    costumeId: "cos-00012-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00012-4-cmmn-0000-00"
  },
  "card-00012-5-uniq-0012-00": {
    cardTitle: "Duckling Noon Jam",
    costumeId: "cos-00012-uniq-0012-00",
    costumeName: "Duckie Bounce!",
    leaderSkillId: "live_leader_skill-card-00012-5-uniq-0012-00"
  },
  "card-00013-4-cmmn-0000-00": {
    cardTitle: "Upon a Tender Melody",
    costumeId: "cos-00013-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00013-4-cmmn-0000-00"
  },
  "card-00013-5-uniq-0002-00": {
    cardTitle: "A Flower in Full Bloom",
    costumeId: "cos-00013-uniq-0002-00",
    costumeName: "Graceful Scent",
    leaderSkillId: "live_leader_skill-card-00013-5-uniq-0002-00"
  },
  "card-00014-4-cmmn-0000-00": {
    cardTitle: "Sunlit Wolf Song",
    costumeId: "cos-00014-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00014-4-cmmn-0000-00"
  },
  "card-00014-5-uniq-0075-00": {
    cardTitle: "Drowsy Wolf Heart",
    costumeId: "cos-00014-uniq-0075-00",
    costumeName: "Shore Score",
    leaderSkillId: "live_leader_skill-card-00014-5-uniq-0075-00"
  },
  "card-00015-4-cmmn-0000-00": {
    cardTitle: "Embrace the Glow",
    costumeId: "cos-00015-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00015-4-cmmn-0000-00"
  },
  "card-00015-5-uniq-0067-00": {
    cardTitle: "Radiant Beach Shot",
    costumeId: "cos-00015-uniq-0067-00",
    costumeName: "Radiance Smile",
    leaderSkillId: "live_leader_skill-card-00015-5-uniq-0067-00"
  },
  "card-00016-4-cmmn-0000-00": {
    cardTitle: "Mesmerizing Cat Jam",
    costumeId: "cos-00016-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00016-4-cmmn-0000-00"
  },
  "card-00016-5-uniq-0014-00": {
    cardTitle: "Secret Post-Feast",
    costumeId: "cos-00016-uniq-0014-00",
    costumeName: "Wild Maid Neko",
    leaderSkillId: "live_leader_skill-card-00016-5-uniq-0014-00"
  },
  "card-00017-4-cmmn-0000-00": {
    cardTitle: "Outlaw Puppy Rhyme",
    costumeId: "cos-00017-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00017-4-cmmn-0000-00"
  },
  "card-00017-5-uniq-0077-00": {
    cardTitle: "Jungle Fever Dance",
    costumeId: "cos-00017-uniq-0077-00",
    costumeName: "Stripe Strike",
    leaderSkillId: "live_leader_skill-card-00017-5-uniq-0077-00"
  },
  "card-00018-4-cmmn-0000-00": {
    cardTitle: "Radiant Floor Star",
    costumeId: "cos-00018-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00018-4-cmmn-0000-00"
  },
  "card-00018-5-uniq-0068-00": {
    cardTitle: "Water Gun Arpeggio",
    costumeId: "cos-00018-uniq-0068-00",
    costumeName: "Melody of the Tides",
    leaderSkillId: "live_leader_skill-card-00018-5-uniq-0068-00"
  },
  "card-00019-4-cmmn-0000-00": {
    cardTitle: "Vogue Hop Bunny",
    costumeId: "cos-00019-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00019-4-cmmn-0000-00"
  },
  "card-00019-5-uniq-0016-00": {
    cardTitle: "Playful Rabbit Field",
    costumeId: "cos-00019-uniq-0016-00",
    costumeName: "Anarchy Rabbit",
    leaderSkillId: "live_leader_skill-card-00019-5-uniq-0016-00"
  },
  "card-00021-4-cmmn-0000-00": {
    cardTitle: "Graceful Empathy",
    costumeId: "cos-00021-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00021-4-cmmn-0000-00"
  },
  "card-00021-5-uniq-0064-00": {
    cardTitle: "Sparks at Sunset",
    costumeId: "cos-00021-uniq-0064-00",
    costumeName: "You're My Sunflower",
    leaderSkillId: "live_leader_skill-card-00021-5-uniq-0064-00"
  },
  "card-00022-4-cmmn-0000-00": {
    cardTitle: "Vocal Juggernaut",
    costumeId: "cos-00022-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00022-4-cmmn-0000-00"
  },
  "card-00022-5-uniq-0063-00": {
    cardTitle: "Serene Wave Knight",
    costumeId: "cos-00022-uniq-0063-00",
    costumeName: "Soleil Kiss",
    leaderSkillId: "live_leader_skill-card-00022-5-uniq-0063-00"
  },
  "card-00026-4-cmmn-0000-00": {
    cardTitle: "Zenith Resonance",
    costumeId: "cos-00026-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00026-4-cmmn-0000-00"
  },
  "card-00026-5-uniq-0065-00": {
    cardTitle: "Floatie Float Time",
    costumeId: "cos-00026-uniq-0065-00",
    costumeName: "Beaming Sol",
    leaderSkillId: "live_leader_skill-card-00026-5-uniq-0065-00"
  },
  "card-00028-4-cmmn-0000-00": {
    cardTitle: "Ethereal Princess",
    costumeId: "cos-00028-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00028-4-cmmn-0000-00"
  },
  "card-00028-5-uniq-0070-00": {
    cardTitle: "Spoiled Beach Princess",
    costumeId: "cos-00028-uniq-0070-00",
    costumeName: "Soleil Dappled Crown",
    leaderSkillId: "live_leader_skill-card-00028-5-uniq-0070-00"
  },
  "card-00035-4-cmmn-0000-00": {
    cardTitle: "Behold My Night",
    costumeId: "cos-00035-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00035-4-cmmn-0000-00"
  },
  "card-00035-5-uniq-0082-00": {
    cardTitle: "Leader’s Secret Pool",
    costumeId: "cos-00035-uniq-0082-00",
    costumeName: "Sweet & Spicy",
    leaderSkillId: "live_leader_skill-card-00035-5-uniq-0082-00"
  },
  "card-00036-4-cmmn-0000-00": {
    cardTitle: "Strategic Prodigy",
    costumeId: "cos-00036-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00036-4-cmmn-0000-00"
  },
  "card-00036-5-uniq-0078-00": {
    cardTitle: "Relaxing Executive",
    costumeId: "cos-00036-uniq-0078-00",
    costumeName: "Ocean Elegance",
    leaderSkillId: "live_leader_skill-card-00036-5-uniq-0078-00"
  },
  "card-03004-4-cmmn-0000-00": {
    cardTitle: "Deadly Encore",
    costumeId: "cos-03004-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-03004-4-cmmn-0000-00"
  },
  "card-03004-5-uniq-0073-00": {
    cardTitle: "Crazy Summer Dive",
    costumeId: "cos-03004-uniq-0073-00",
    costumeName: "CRAZY SHOCK!",
    leaderSkillId: "live_leader_skill-card-03004-5-uniq-0073-00"
  },
  "card-03005-4-cmmn-0000-00": {
    cardTitle: "Backstage Freebird",
    costumeId: "cos-03005-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-03005-4-cmmn-0000-00"
  },
  "card-03005-5-uniq-0084-00": {
    cardTitle: "Chill Sunny Holiday",
    costumeId: "cos-03005-uniq-0084-00",
    costumeName: "Tribal Oasis",
    leaderSkillId: "live_leader_skill-card-03005-5-uniq-0084-00"
  },
  "card-04001-4-cmmn-0000-00": {
    cardTitle: "Rep the Underworld",
    costumeId: "cos-04001-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-04001-4-cmmn-0000-00"
  },
  "card-04001-5-uniq-0042-00": {
    cardTitle: "Reaper’s Death Flow",
    costumeId: "cos-04001-uniq-0042-00",
    costumeName: "Poetic Death Waltz",
    leaderSkillId: "live_leader_skill-card-04001-5-uniq-0042-00"
  },
  "card-04003-4-cmmn-0000-00": {
    cardTitle: "Gentle Stage Beam",
    costumeId: "cos-04003-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-04003-4-cmmn-0000-00"
  },
  "card-04003-5-uniq-0044-00": {
    cardTitle: "Warm Up and Recharge",
    costumeId: "cos-04003-uniq-0044-00",
    costumeName: "Deep-Sea Kimono",
    leaderSkillId: "live_leader_skill-card-04003-5-uniq-0044-00"
  },
  "card-04013-4-cmmn-0000-00": {
    cardTitle: "Unmasked Performance",
    costumeId: "cos-04013-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-04013-4-cmmn-0000-00"
  },
  "card-04013-5-uniq-0083-00": {
    cardTitle: "Archived Night Pool",
    costumeId: "cos-04013-uniq-0083-00",
    costumeName: "Velvet Noir",
    leaderSkillId: "live_leader_skill-card-04013-5-uniq-0083-00"
  },
  "card-04016-4-cmmn-0000-00": {
    cardTitle: "Velvet Cloud Calm",
    costumeId: "cos-04016-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-04016-4-cmmn-0000-00"
  },
  "card-04016-5-uniq-0079-00": {
    cardTitle: "Fluffy Flowing Summer",
    costumeId: "cos-04016-uniq-0079-00",
    costumeName: "Honey Glaze",
    leaderSkillId: "live_leader_skill-card-04016-5-uniq-0079-00"
  },
  "card-04017-4-cmmn-0000-00": {
    cardTitle: "Fuzzy Beam Joy",
    costumeId: "cos-04017-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-04017-4-cmmn-0000-00"
  },
  "card-04017-5-uniq-0080-00": {
    cardTitle: "Fuzzy Breezy Summer",
    costumeId: "cos-04017-uniq-0080-00",
    costumeName: "Sugar Glaze",
    leaderSkillId: "live_leader_skill-card-04017-5-uniq-0080-00"
  },
  "card-06002-4-cmmn-0000-00": {
    cardTitle: "Apex Harmony",
    costumeId: "cos-06002-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-06002-4-cmmn-0000-00"
  },
  "card-06002-5-uniq-0066-00": {
    cardTitle: "Breezy Smile Chords",
    costumeId: "cos-06002-uniq-0066-00",
    costumeName: "Sunflower Symphony",
    leaderSkillId: "live_leader_skill-card-06002-5-uniq-0066-00"
  },
  "card-00023-4-cmmn-0000-00": {
    cardTitle: "Corsair’s Conquest",
    costumeId: "cos-00023-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00023-4-cmmn-0000-00"
  },
  "card-00023-5-uniq-0085-00": {
    cardTitle: "Hoard the Loot!♡",
    costumeId: "cos-00023-uniq-0085-00",
    costumeName: "Sea Voyager",
    leaderSkillId: "live_leader_skill-card-00023-5-uniq-0085-00"
  },
  "card-00030-4-cmmn-0000-00": {
    cardTitle: "Glacial Radiance",
    costumeId: "cos-00030-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00030-4-cmmn-0000-00"
  },
  "card-00030-5-uniq-0089-00": {
    cardTitle: "A Cool, Healing Sip",
    costumeId: "cos-00030-uniq-0089-00",
    costumeName: "Cyan Cocktail",
    leaderSkillId: "live_leader_skill-card-00030-5-uniq-0089-00"
  },
  "card-00034-4-cmmn-0000-00": {
    cardTitle: "Neon Party Riot",
    costumeId: "cos-00034-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00034-4-cmmn-0000-00"
  },
  "card-00034-5-uniq-0090-00": {
    cardTitle: "Shared BBQ Bliss",
    costumeId: "cos-00034-uniq-0090-00",
    costumeName: "Primal Neon",
    leaderSkillId: "live_leader_skill-card-00034-5-uniq-0090-00"
  },
  "card-00037-4-cmmn-0000-00": {
    cardTitle: "Howling Echo",
    costumeId: "cos-00037-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-00037-4-cmmn-0000-00"
  },
  "card-00037-5-uniq-0030-00": {
    cardTitle: "Assistant’s Muse",
    costumeId: "cos-00037-uniq-0030-00",
    costumeName: "Mystic Science Lab",
    leaderSkillId: "live_leader_skill-card-00037-5-uniq-0030-00"
  },
  "card-03009-4-cmmn-0000-00": {
    cardTitle: "Total Overdrive",
    costumeId: "cos-03009-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-03009-4-cmmn-0000-00"
  },
  "card-03009-5-uniq-0088-00": {
    cardTitle: "Tidal Body & Soul",
    costumeId: "cos-03009-uniq-0088-00",
    costumeName: "Tidal Diva",
    leaderSkillId: "live_leader_skill-card-03009-5-uniq-0088-00"
  },
  "card-04012-4-cmmn-0000-00": {
    cardTitle: "Infinite Groove",
    costumeId: "cos-04012-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-04012-4-cmmn-0000-00"
  },
  "card-04012-5-uniq-0087-00": {
    cardTitle: "My Absolute Fav!",
    costumeId: "cos-04012-uniq-0087-00",
    costumeName: "Bubble Blitz",
    leaderSkillId: "live_leader_skill-card-04012-5-uniq-0087-00"
  },
  "card-06003-4-cmmn-0000-00": {
    cardTitle: "Heart-Shot Pulse",
    costumeId: "cos-06003-cmmn-0000-00",
    costumeName: "Dreamy Drop",
    leaderSkillId: "live_leader_skill-card-06003-4-cmmn-0000-00"
  },
  "card-06003-5-uniq-0059-00": {
    cardTitle: "The CEO's Struggling Meal",
    costumeId: "cos-06003-uniq-0059-00",
    costumeName: "Executive Glam",
    leaderSkillId: "live_leader_skill-card-06003-5-uniq-0059-00"
  },
  "card-00007-4-cmmn-0000-00": {"cardTitle": "Sweet Cheeky Stage", "costumeId": "cos-00007-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-00007-4-cmmn-0000-00"},
  "card-00007-5-uniq-0096-00": {"cardTitle": "Wolf's Sugary Trick", "costumeId": "cos-00007-uniq-0096-00", "costumeName": "Snuggly Soft Wolf", "leaderSkillId": "live_leader_skill-card-00007-5-uniq-0096-00"},
  "card-03007-4-cmmn-0000-00": {"cardTitle": "Whimsical Glee", "costumeId": "cos-03007-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-03007-4-cmmn-0000-00"},
  "card-03007-5-uniq-0100-00": {"cardTitle": "Heartbeat Clinic", "costumeId": "cos-03007-uniq-0100-00", "costumeName": "Sassy Nurse", "leaderSkillId": "live_leader_skill-card-03007-5-uniq-0100-00"},
  "card-04015-4-cmmn-0000-00": {"cardTitle": "Dusk Nightingale", "costumeId": "cos-04015-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-04015-4-cmmn-0000-00"},
  "card-04015-5-uniq-0054-00": {"cardTitle": "Echoes of Nocturne", "costumeId": "cos-04015-uniq-0054-00", "costumeName": "Graceful Onyx Raven", "leaderSkillId": "live_leader_skill-card-04015-5-uniq-0054-00"},
  "card-06004-4-cmmn-0000-00": {"cardTitle": "Cultural Performer", "costumeId": "cos-06004-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-06004-4-cmmn-0000-00"},
  "card-06004-5-uniq-0098-00": {"cardTitle": "Noble Elegance", "costumeId": "cos-06004-uniq-0098-00", "costumeName": "Gothic Vampire", "leaderSkillId": "live_leader_skill-card-06004-5-uniq-0098-00"},
  "card-06005-4-cmmn-0000-00": {"cardTitle": "She's the Boss", "costumeId": "cos-06005-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-06005-4-cmmn-0000-00"},
  "card-06005-5-uniq-0097-00": {"cardTitle": "Jiangshi Midnight Waltz", "costumeId": "cos-06005-uniq-0097-00", "costumeName": "Supreme Jiangshi", "leaderSkillId": "live_leader_skill-card-06005-5-uniq-0097-00"},
  "card-00002-4-cmmn-0000-00": {"cardTitle": "Dreamy Wink Concert", "costumeId": "cos-00002-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-00002-4-cmmn-0000-00"},
  "card-00002-5-uniq-0104-00": {"cardTitle": "Autumn Date with High-Spec Me", "costumeId": "cos-00002-uniq-0104-00", "costumeName": "Cloud-Padded Tartan", "leaderSkillId": "live_leader_skill-card-00002-5-uniq-0104-00"},
  "card-00019-5-uniq-0108-00": {"cardTitle": "Whimsical Steps, Dressed to Shine", "costumeId": "cos-00019-uniq-0108-00", "costumeName": "Obsidian Lace", "leaderSkillId": "live_leader_skill-card-00019-5-uniq-0108-00"},
  "card-00031-4-cmmn-0000-00": {"cardTitle": "Adrenaline Surge", "costumeId": "cos-00031-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-00031-4-cmmn-0000-00"},
  "card-00031-5-uniq-0105-00": {"cardTitle": "Vibrant Shower of Fallen Gold", "costumeId": "cos-00031-uniq-0105-00", "costumeName": "Outdoor Vibe", "leaderSkillId": "live_leader_skill-card-00031-5-uniq-0105-00"},
  "card-03001-4-cmmn-0000-00": {"cardTitle": "Roundtail Rhythm", "costumeId": "cos-03001-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-03001-4-cmmn-0000-00"},
  "card-03001-5-uniq-0114-00": {"cardTitle": "Drowsy Morning Routine", "costumeId": "cos-03001-uniq-0114-00", "costumeName": "Slumber Acorn", "leaderSkillId": "live_leader_skill-card-03001-5-uniq-0114-00"},
  "card-03002-4-cmmn-0000-00": {"cardTitle": "Moonlight Vocal Fusion", "costumeId": "cos-03002-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-03002-4-cmmn-0000-00"},
  "card-03002-5-uniq-0113-00": {"cardTitle": "Starlight Soak", "costumeId": "cos-03002-uniq-0113-00", "costumeName": "Cosmic Chill", "leaderSkillId": "live_leader_skill-card-03002-5-uniq-0113-00"},
  "card-03003-4-cmmn-0000-00": {"cardTitle": "Serene Stage Vista", "costumeId": "cos-03003-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-03003-4-cmmn-0000-00"},
  "card-03003-5-uniq-0115-00": {"cardTitle": "Radiant Solstice Smile", "costumeId": "cos-03003-uniq-0115-00", "costumeName": "Sunlit Daydream", "leaderSkillId": "live_leader_skill-card-03003-5-uniq-0115-00"},
  "card-03004-5-uniq-0036-00": {"cardTitle": "Eternal Z-Talker", "costumeId": "cos-03004-uniq-0036-00", "costumeName": "Stitched Revenant", "leaderSkillId": "live_leader_skill-card-03004-5-uniq-0036-00"},
  "card-03005-5-uniq-0037-00": {"cardTitle": "Couch Potato Gamer", "costumeId": "cos-03005-uniq-0037-00", "costumeName": "Dreamy Breeze Ease", "leaderSkillId": "live_leader_skill-card-03005-5-uniq-0037-00"},
  "card-03006-4-cmmn-0000-00": {"cardTitle": "Blessed Luxe Night", "costumeId": "cos-03006-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-03006-4-cmmn-0000-00"},
  "card-03006-5-uniq-0107-00": {"cardTitle": "The Breeze of Ginkgo Trees", "costumeId": "cos-03006-uniq-0107-00", "costumeName": "Vibrant Peafowl", "leaderSkillId": "live_leader_skill-card-03006-5-uniq-0107-00"},
  "card-04007-4-cmmn-0000-00": {"cardTitle": "Resonant Hope", "costumeId": "cos-04007-cmmn-0000-00", "costumeName": "Dreamy Drop", "leaderSkillId": "live_leader_skill-card-04007-4-cmmn-0000-00"},
  "card-04007-5-uniq-0047-00": {"cardTitle": "Nephilim Sonority", "costumeId": "cos-04007-uniq-0047-00", "costumeName": "Echo of Nephilim", "leaderSkillId": "live_leader_skill-card-04007-5-uniq-0047-00"},
  "card-04007-5-uniq-0106-00": {"cardTitle": "Sowing Hope", "costumeId": "cos-04007-uniq-0106-00", "costumeName": "Girly Vintage", "leaderSkillId": "live_leader_skill-card-04007-5-uniq-0106-00"},
  "card-00028-5-uniq-0121-00": {"cardTitle": "Resplendent Princess Symphony", "costumeId": "cos-00028-uniq-0121-00", "costumeName": "Regal Fluff Pastel", "leaderSkillId": "live_leader_skill-card-00028-5-uniq-0121-00"},
  "card-04003-5-uniq-0122-00": {"cardTitle": "Sweet Snow INAvitation", "costumeId": "cos-04003-uniq-0122-00", "costumeName": "Winter White Fairy", "leaderSkillId": "live_leader_skill-card-04003-5-uniq-0122-00"},
  "card-04013-5-uniq-0123-00": {"cardTitle": "Lured by Candlelight", "costumeId": "cos-04013-uniq-0123-00", "costumeName": "Holly Jolly Gothmas", "leaderSkillId": "live_leader_skill-card-04013-5-uniq-0123-00"},
  "card-00026-5-uniq-0021-00": {"cardTitle": "Woolly Smile Festival", "costumeId": "cos-00026-uniq-0021-00", "costumeName": "Woolly Fluffy Sheep", "leaderSkillId": "live_leader_skill-card-00026-5-uniq-0021-00"},
  "card-00032-5-uniq-0026-00": {"cardTitle": "Lion’s Deadeye", "costumeId": "cos-00032-uniq-0026-00", "costumeName": "WH Lion Vanguard", "leaderSkillId": "live_leader_skill-card-00032-5-uniq-0026-00"},
  "card-03001-5-uniq-0033-00": {"cardTitle": "Sylvan Mischief", "costumeId": "cos-03001-uniq-0033-00", "costumeName": "Magical Forest", "leaderSkillId": "live_leader_skill-card-03001-5-uniq-0033-00"},
  "card-03006-5-uniq-0038-00": {"cardTitle": "Royal Peafowl Brew", "costumeId": "cos-03006-uniq-0038-00", "costumeName": "Regal Crest Finery", "leaderSkillId": "live_leader_skill-card-03006-5-uniq-0038-00"},
  "card-03008-5-uniq-0040-00": {"cardTitle": "Tempered Soul Forge", "costumeId": "cos-03008-uniq-0040-00", "costumeName": "Destiny Anvil", "leaderSkillId": "live_leader_skill-card-03008-5-uniq-0040-00"},
  "card-04016-5-uniq-0055-00": {"cardTitle": "Fluffy Donut Feast", "costumeId": "cos-04016-uniq-0055-00", "costumeName": "Cotton Cloud Aegis", "leaderSkillId": "live_leader_skill-card-04016-5-uniq-0055-00"},
} as const;

const EXPECTED_GUIDE_ANCHOR_CARD_IDS = [
  "card-00007-5-uniq-0096-00",
  "card-03007-5-uniq-0100-00",
  "card-04015-5-uniq-0099-00",
  "card-06004-5-uniq-0098-00",
  "card-06005-5-uniq-0097-00",

  "card-00027-5-uniq-0092-00",
  "card-00032-5-uniq-0093-00",
  "card-03008-5-uniq-0095-00",
  "card-04014-5-uniq-0094-00",
  "card-00004-5-uniq-0081-00",
  "card-00035-5-uniq-0082-00",
  "card-03005-5-uniq-0084-00",
  "card-04013-5-uniq-0083-00",
  "card-00036-5-uniq-0078-00",
  "card-04016-5-uniq-0079-00",
  "card-04017-5-uniq-0080-00",
  "card-00006-5-uniq-0074-00",
  "card-00010-5-uniq-0069-00",
  "card-00012-5-uniq-0062-00",
  "card-00013-5-uniq-0002-00",
  "card-00014-5-uniq-0075-00",
  "card-00015-5-uniq-0067-00",
  "card-00016-5-uniq-0076-00",
  "card-00017-5-uniq-0077-00",
  "card-00018-5-uniq-0068-00",
  "card-00019-5-uniq-0016-00",
  "card-00021-5-uniq-0064-00",
  "card-00022-5-uniq-0063-00",
  "card-00026-5-uniq-0065-00",
  "card-00028-5-uniq-0070-00",
  "card-03004-5-uniq-0073-00",
  "card-04001-5-uniq-0071-00",
  "card-04003-5-uniq-0072-00",
  "card-06002-5-uniq-0066-00",
  "card-00023-5-uniq-0085-00",
  "card-00037-5-uniq-0086-00",
  "card-04012-5-uniq-0087-00",
  "card-03009-5-uniq-0088-00",
  "card-00030-5-uniq-0089-00",
  "card-00034-5-uniq-0090-00",
  "card-06003-5-uniq-0091-00",
  "card-00002-5-uniq-0104-00",
  "card-00019-5-uniq-0108-00",
  "card-04007-5-uniq-0106-00",
  "card-00031-5-uniq-0105-00",
  "card-03006-5-uniq-0107-00",
  "card-03001-5-uniq-0114-00",
  "card-03002-5-uniq-0113-00",
  "card-03003-5-uniq-0115-00",
  "card-00015-5-uniq-0120-00",
  "card-00028-5-uniq-0121-00",
  "card-04003-5-uniq-0122-00",
  "card-04013-5-uniq-0123-00",
].sort();

const EXPECTED_FORMATION_KINDS = ["accessible-4-star", "premium", "standard"].sort();

const artAssetByCardId = new Map(
  cardArtManifestJson.assets.map((asset) => [asset.cardId, asset]),
);

function localWebAssetExists(localPath: string) {
  return existsSync(
    fileURLToPath(new URL(`../../../apps/web/public${localPath}`, import.meta.url)),
  );
}

function collectGuideCardReferences() {
  const cardIds = new Set<string>();
  for (const guide of nativeGuideData.guides) {
    cardIds.add(guide.anchorCardId);
    for (const formation of guide.formations) {
      cardIds.add(formation.leaderOutfitCardId);
      formation.members.forEach((member) => cardIds.add(member.cardId));
      formation.formationOrder.forEach((cardId) => cardIds.add(cardId));
      formation.activeSkills.forEach((skill) => cardIds.add(skill.cardId));
      formation.specialSkills.forEach((skill) => cardIds.add(skill.cardId));
      formation.investmentOrder.forEach((cardId) => cardIds.add(cardId));
      for (const recipient of formation.recipients) {
        cardIds.add(recipient.sourceCardId);
        recipient.possibleCardIds.forEach((cardId) => cardIds.add(cardId));
        recipient.commonToEveryAlternativeCardIds.forEach((cardId) => cardIds.add(cardId));
      }
      for (const replacement of formation.replacements) {
        cardIds.add(replacement.replacedCardId);
        cardIds.add(replacement.cardId);
      }
    }
    for (const comparison of guide.ratingSongComparisons) {
      cardIds.add(comparison.leaderOutfitCardId);
      comparison.members.forEach((cardId) => cardIds.add(cardId));
      comparison.formationOrder.forEach((cardId) => cardIds.add(cardId));
    }
  }
  return cardIds;
}

describe("generated native publication data", () => {
  it("covers every real card in each investment lens without an absolute-score claim", () => {
    const expected = publicCards.map((card) => card.id).sort();

    expect(nativeRankingData.absoluteScoreAvailable).toBe(false);
    expect(nativeRankingData.theorycraftBeta).toBe(true);
    for (const lens of nativeRankingData.lenses) {
      expect(lens.entries.map((entry) => entry.cardId).sort()).toEqual(expected);
      expect(lens.entries.map((entry) => entry.rank)).toEqual(
        Array.from({ length: expected.length }, (_, index) => index + 1),
      );
    }
  });

  it("indexes each exact requested guide anchor and slug once", () => {
    expect(nativeGuideData.guides.map((guide) => guide.anchorCardId).sort()).toEqual(
      EXPECTED_GUIDE_ANCHOR_CARD_IDS,
    );
    expect(nativeGuideBySlug.size).toBe(nativeGuideData.guides.length);
    expect(nativeGuideByAnchorCardId.size).toBe(nativeGuideData.guides.length);
  });

  it("pins exact anchor and Leader identities to the audited raw Card-to-Costume join", () => {
    expect(publicData.sourceSnapshots.english.commit).toBe(PINNED_GUIDE_ROSTER_COMMIT);
    expect(nativeGuideData.rosterCommit).toBe(PINNED_GUIDE_ROSTER_COMMIT);

    for (const expected of EXPECTED_GUIDE_IDENTITIES) {
      const guide = nativeGuideByAnchorCardId.get(expected.anchorCardId);
      const anchor = publicCardById.get(expected.anchorCardId);
      expect(guide, `missing guide for ${expected.anchorCardId}`).toBeDefined();
      expect(anchor, `missing anchor ${expected.anchorCardId}`).toBeDefined();
      if (!guide || !anchor) throw new Error(`Missing exact guide anchor ${expected.anchorCardId}`);

      expect(anchor).toMatchObject({
        id: expected.anchorCardId,
        talentId: expected.talentId,
        talentName: expected.talentName,
        title: expected.cardTitle,
        assetId: expected.anchorCardId.replace(/^card-/, ""),
        artPath: `/game/cards/${expected.anchorCardId}.webp`,
        illustrationPath: `/game/illustrations/${expected.anchorCardId}.webp`,
      });
      expect(guide.anchorTalentId).toBe(expected.talentId);
      expect(guide.title).toBe(`${expected.talentName} — ${expected.cardTitle} team guide`);

      for (const formation of guide.formations) {
        const expectedLeaderId = expected.leaders[formation.kind];
        expect(formation.leaderOutfitCardId).toBe(expectedLeaderId);
      }
    }

    const leaderIds = new Set(
      nativeGuideData.guides.flatMap((guide) =>
        guide.formations.map((formation) => formation.leaderOutfitCardId),
      ),
    );
    expect([...leaderIds].sort()).toEqual(Object.keys(EXPECTED_LEADER_IDENTITIES).sort());

    for (const [cardId, expected] of Object.entries(EXPECTED_LEADER_IDENTITIES)) {
      const card = publicCardById.get(cardId);
      const mechanics = mechanicsCardById.get(cardId);
      expect(card, `missing public Leader source card ${cardId}`).toBeDefined();
      expect(mechanics, `missing mechanics for Leader source card ${cardId}`).toBeDefined();
      if (!card || !mechanics) throw new Error(`Missing Leader identity ${cardId}`);

      expect(card.title).toBe(expected.cardTitle);
      expect(card.leaderOutfit.costumeId).toBe(expected.costumeId);
      expect(card.leaderOutfit.costumeName).toBe(expected.costumeName);
      expect(card.artPath).toBe(`/game/cards/${cardId}.webp`);
      expect(mechanics.talentId).toBe(card.talentId);
      expect(mechanics.leaderOutfit.costumeId).toBe(expected.costumeId);
      expect(mechanics.leaderOutfit.talentId).toBe(card.talentId);
      expect(mechanics.leaderOutfit.leaderSkillId).toBe(expected.leaderSkillId);
    }
  });

  it("resolves every guide card reference to one matching public, mechanics, and local-art record", () => {
    const referencedCardIds = collectGuideCardReferences();
    expect(referencedCardIds.size).toBe(152);

    for (const cardId of referencedCardIds) {
      const card = publicCardById.get(cardId);
      const mechanics = mechanicsCardById.get(cardId);
      const manifestMatches = cardArtManifestJson.assets.filter((asset) => asset.cardId === cardId);
      const asset = artAssetByCardId.get(cardId);
      expect(card, `missing public card ${cardId}`).toBeDefined();
      expect(mechanics, `missing mechanics ${cardId}`).toBeDefined();
      expect(manifestMatches, `asset manifest identity collision for ${cardId}`).toHaveLength(1);
      expect(asset, `missing local art manifest record ${cardId}`).toBeDefined();
      if (!card || !mechanics || !asset) throw new Error(`Unresolved guide card ${cardId}`);

      expect(card.assetId).toBe(cardId.replace(/^card-/, ""));
      expect(card.artPath).toBe(`/game/cards/${cardId}.webp`);
      expect(card.illustrationPath).toBe(`/game/illustrations/${cardId}.webp`);
      expect(mechanics.cardId).toBe(cardId);
      expect(mechanics.talentId).toBe(card.talentId);
      expect(mechanics.rarity).toBe(card.rarity);

      expect(asset).toMatchObject({
        cardId,
        talentId: card.talentId,
        status: "downloaded",
        icon: {
          cardId,
          talentId: card.talentId,
          localPath: card.artPath,
        },
        illustration: {
          cardId,
          talentId: card.talentId,
          localPath: card.illustrationPath,
        },
      });
      expect(asset.icon.width).toBeGreaterThan(0);
      expect(asset.icon.height).toBeGreaterThan(0);
      expect(asset.icon.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(asset.illustration.width).toBeGreaterThan(0);
      expect(asset.illustration.height).toBeGreaterThan(0);
      expect(asset.illustration.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(localWebAssetExists(card.artPath), `missing ${card.artPath}`).toBe(true);
      expect(
        localWebAssetExists(card.illustrationPath),
        `missing ${card.illustrationPath}`,
      ).toBe(true);
    }
  });

  it("preserves Leader and Passive roles when the same card supplies both", () => {
    for (const anchorCardId of [
      "card-00013-5-uniq-0002-00",
      "card-00019-5-uniq-0016-00",
      "card-06002-5-uniq-0066-00",
    ]) {
      const guide = nativeGuideByAnchorCardId.get(anchorCardId)!;
      for (const kind of ["premium", "standard"] as const) {
        const formation = guide.formations.find((candidate) => candidate.kind === kind)!;
        expect(formation.leaderOutfitCardId).toBe(anchorCardId);
        const sharedSourceRows = formation.recipients.filter(
          (recipient) => recipient.sourceCardId === anchorCardId,
        );
        expect(new Set(sharedSourceRows.map((recipient) => recipient.source))).toEqual(
          new Set(["leader", "passive"]),
        );
      }
    }
  });

  it("publishes legal exact-anchor formations and genuinely accessible options", () => {
    expect(nativeGuideData.rosterCommit).toBe(nativeRankingData.rosterCommit);

    for (const guide of nativeGuideData.guides) {
      const anchor = publicCardById.get(guide.anchorCardId);
      expect(anchor, `missing guide anchor ${guide.anchorCardId}`).toBeDefined();
      if (!anchor) throw new Error(`Missing guide anchor ${guide.anchorCardId}`);

      expect(anchor.rarity).toBe(5);
      expect(guide.anchorTalentId).toBe(anchor.talentId);
      expect(guide.ratingSongScope.singerTalentId).toBe(anchor.talentId);
      expect(guide.snapshotId).toBe(nativeRankingData.snapshotId);
      expect(guide.benchmark).toMatchObject({
        accountState: "frozen-neutral-public-benchmark",
        platform: "mobile",
        board: { mode: "neutral", relativeContribution: 0 },
        collection: { memberUpgradeBonusPermyriad: 0 },
        eventBonusPermil: 0,
        scoreClaim: "relative-utility-only",
      });

      const formationKinds = guide.formations.map((formation) => formation.kind);
      expect(new Set(formationKinds).size).toBe(3);
      expect([...formationKinds].sort()).toEqual(EXPECTED_FORMATION_KINDS);

      for (const formation of guide.formations) {
        const cards = formation.members.map((member) => publicCardById.get(member.cardId));
        const leader = publicCardById.get(formation.leaderOutfitCardId);
        const song = songContextData.songs.find(
          (candidate) => candidate.id === formation.context.songId,
        );
        const chart = songContextData.charts.find(
          (candidate) => candidate.key === formation.context.chartKey,
        );
        expect(cards.every(Boolean)).toBe(true);
        expect(leader, `missing Leader Outfit ${formation.leaderOutfitCardId}`).toBeDefined();
        expect(song, `missing rating song ${formation.context.songId}`).toBeDefined();
        expect(chart, `missing rating chart ${formation.context.chartKey}`).toBeDefined();
        if (cards.some((card) => !card) || !leader || !song || !chart) {
          throw new Error(`Guide ${guide.id} contains an unresolved formation reference`);
        }

        const resolvedCards = cards.filter((card) => card !== undefined);
        const memberIds = resolvedCards.map((card) => card.id);
        expect(resolvedCards).toHaveLength(5);
        expect(new Set(memberIds).size).toBe(5);
        expect(new Set(resolvedCards.map((card) => card.talentId)).size).toBe(5);
        expect(memberIds.filter((cardId) => cardId === guide.anchorCardId)).toHaveLength(1);
        expect(formation.members.map((member) => member.slot).sort((a, b) => a - b)).toEqual([
          1, 2, 3, 4, 5,
        ]);
        expect([...formation.formationOrder].sort()).toEqual([...memberIds].sort());
        expect(formation.activeSkills.map((skill) => skill.cardId).sort()).toEqual(
          [...memberIds].sort(),
        );
        expect(formation.specialSkills.map((skill) => skill.cardId).sort()).toEqual(
          [...memberIds].sort(),
        );
        expect([...formation.investmentOrder].sort()).toEqual([...memberIds].sort());
        expect(formation.ordersAudited).toBeGreaterThanOrEqual(120);
        expect(formation.ordersAudited % 120).toBe(0);
        expect(["modeled-general", "timed-corpus", "indeterminate"]).toContain(
          formation.orderStatus,
        );
        expect(formation.formationOrderModel).toMatchObject({
          corpusChartCount: 30,
          permutationsChecked: 120,
        });
        const formationUsesTimedCorpus =
          formation.formationOrderModel.methodologyVersion ===
          "yd-formation-order-timed-corpus-1.0.0";
        expect(
          formation.orderStatus === "indeterminate" ||
            formation.orderStatus ===
              (formationUsesTimedCorpus ? "timed-corpus" : "modeled-general"),
        ).toBe(true);
        expect(formation.formationOrderModel).toMatchObject({
          markerLayoutCount: formationUsesTimedCorpus ? 1 : 14,
          timingScenarioCount: formationUsesTimedCorpus ? 30 : 420,
          exactTimelineAvailable: formationUsesTimedCorpus,
          noteTimelineAvailable: formationUsesTimedCorpus,
          changesModeledTimingUtility: formationUsesTimedCorpus,
        });
        expect(formation.formationOrderModel.timingScenarioCount).toBe(
          formation.formationOrderModel.corpusChartCount *
            formation.formationOrderModel.markerLayoutCount,
        );

        expect(chart.songId).toBe(song.id);
        expect(chart.difficulty).toBe("expert");
        expect(chart.fullComboNoteCount).toBe(formation.context.noteCount);
        expect(song.title).toBe(formation.context.songTitle);
        expect(song.playingMilliseconds).toBe(formation.context.durationMilliseconds);
        expect(song.scoreRatingEligible).toBe(true);
        expect(song.singerTalentIds).toContain(guide.ratingSongScope.singerTalentId);
        expect(leader.talentId).toBe(guide.ratingSongScope.singerTalentId);

        expect(formation.activeSkills.every((skill) => skill.chartNoteCoverage === null)).toBe(true);
        expect(formation.specialSkills.every((skill) => skill.chartNoteCoverage === null)).toBe(true);
        expect(
          formation.staticParameters.base.central +
            formation.staticParameters.leaderAndPassiveGain.central,
        ).toBeCloseTo(formation.staticParameters.effective.central, 8);

        const legalEffectSourceIds = [...memberIds, leader.id];
        for (const recipient of formation.recipients) {
          expect(legalEffectSourceIds).toContain(recipient.sourceCardId);
          if (recipient.source === "leader") {
            expect(recipient.sourceCardId).toBe(leader.id);
          } else {
            expect(memberIds).toContain(recipient.sourceCardId);
          }
          expect(recipient.possibleCardIds.every((cardId) => memberIds.includes(cardId))).toBe(true);
          expect(
            recipient.commonToEveryAlternativeCardIds.every((cardId) => memberIds.includes(cardId)),
          ).toBe(true);
        }

        for (const replacement of formation.replacements) {
          const replacementCard = publicCardById.get(replacement.cardId);
          expect(replacementCard, `missing replacement ${replacement.cardId}`).toBeDefined();
          if (!replacementCard) throw new Error(`Missing replacement ${replacement.cardId}`);
          expect(memberIds).toContain(replacement.replacedCardId);
          expect(replacement.replacedCardId).not.toBe(guide.anchorCardId);
          expect(memberIds).not.toContain(replacement.cardId);
          expect(replacementCard.rarity).toBe(replacement.rarity);
          expect(replacement.lossPercent.central).toBeGreaterThanOrEqual(0);
          expect(replacement.tradeoff.benefit.length).toBeGreaterThan(0);
          expect(replacement.tradeoff.cost.length).toBeGreaterThan(0);
          expect(["modeled-general", "timed-corpus", "indeterminate"]).toContain(
            replacement.orderStatus,
          );
          expect(replacement.suggestedOrder).toContain(replacement.cardId);
          expect(replacement.suggestedOrder).not.toContain(replacement.replacedCardId);
          expect(
            replacement.tradeoff.possibleRecipientCardIdsAdded.every((cardId) =>
              replacement.suggestedOrder.includes(cardId),
            ),
          ).toBe(true);
          expect(
            replacement.tradeoff.possibleRecipientCardIdsRemoved.every((cardId) =>
              memberIds.includes(cardId),
            ),
          ).toBe(true);
          const replacementTalentIds = resolvedCards
            .filter((card) => card.id !== replacement.replacedCardId)
            .map((card) => card.talentId)
            .concat(replacementCard.talentId);
          expect(new Set(replacementTalentIds).size).toBe(5);
          const investment = formation.kind === "premium"
            ? "duplicate-enabled-ceiling" as const
            : "one-copy-maximum" as const;
          const selectedUtility = evaluateNativeRelativeUtility({
            formation: {
              leaderOutfitCardId: formation.leaderOutfitCardId,
              members: formation.formationOrder.map((cardId) => ({ cardId, investment })),
            },
            chartKey: formation.context.chartKey,
            seed: 0x5eed,
            accountState: {
              board: {
                mode: "declared-neutral",
                evidenceGrade: "verified",
                evidenceRef: "methodology:neutral-board-v1",
              },
            },
          });
          const alternativeUtility = evaluateNativeRelativeUtility({
            formation: {
              leaderOutfitCardId: formation.leaderOutfitCardId,
              members: replacement.suggestedOrder.map((cardId) => ({ cardId, investment })),
            },
            chartKey: formation.context.chartKey,
            seed: 0x5eed,
            accountState: {
              board: {
                mode: "declared-neutral",
                evidenceGrade: "verified",
                evidenceRef: "methodology:neutral-board-v1",
              },
            },
          });
          expect(replacement.lossPercent.central).toBeCloseTo(
            ((selectedUtility.relativeUtility.central - alternativeUtility.relativeUtility.central) /
              selectedUtility.relativeUtility.central) * 100,
            4,
          );
        }

        if (formation.kind === "accessible-4-star") {
          expect(leader.rarity).toBe(4);
          expect(resolvedCards.filter((card) => card.rarity === 5).map((card) => card.id)).toEqual([
            guide.anchorCardId,
          ]);
          expect(resolvedCards.filter((card) => card.rarity === 4)).toHaveLength(4);
        }
      }

      const expectedRatingSongIds = songContextData.songs
        .filter(
          (song) =>
            song.scoreRatingEligible &&
            song.singerTalentIds.includes(guide.ratingSongScope.singerTalentId),
        )
        .map((song) => song.id)
        .sort();
      expect(guide.ratingSongComparisons.map((comparison) => comparison.songId).sort()).toEqual(
        expectedRatingSongIds,
      );

      for (const comparison of guide.ratingSongComparisons) {
        const song = songContextData.songs.find((candidate) => candidate.id === comparison.songId);
        const chart = songContextData.charts.find(
          (candidate) => candidate.key === comparison.chartKey,
        );
        const leader = publicCardById.get(comparison.leaderOutfitCardId);
        const cards = comparison.members.map((cardId) => publicCardById.get(cardId));
        expect(song, `missing comparison song ${comparison.songId}`).toBeDefined();
        expect(chart, `missing comparison chart ${comparison.chartKey}`).toBeDefined();
        expect(leader, `missing comparison Leader ${comparison.leaderOutfitCardId}`).toBeDefined();
        expect(cards.every(Boolean)).toBe(true);
        if (!song || !chart || !leader || cards.some((card) => !card)) {
          throw new Error(`Guide ${guide.id} contains an unresolved song comparison reference`);
        }

        const resolvedCards = cards.filter((card) => card !== undefined);
        expect(new Set(comparison.members).size).toBe(5);
        expect(new Set(resolvedCards.map((card) => card.talentId)).size).toBe(5);
        expect(comparison.members.filter((cardId) => cardId === guide.anchorCardId)).toHaveLength(1);
        expect([...comparison.formationOrder].sort()).toEqual([...comparison.members].sort());
        expect(chart.songId).toBe(song.id);
        expect(chart.difficulty).toBe("expert");
        expect(chart.fullComboNoteCount).toBe(comparison.noteCount);
        expect(song.title).toBe(comparison.songTitle);
        expect(song.playingMilliseconds).toBe(comparison.durationMilliseconds);
        expect(song.scoreRatingEligible).toBe(true);
        expect(song.singerTalentIds).toContain(guide.ratingSongScope.singerTalentId);
        expect(leader.talentId).toBe(guide.ratingSongScope.singerTalentId);
        expect(comparison.platform).toBe("mobile");
        if (comparison.noteTimeline === "unavailable") {
          const projected = guideRatingTimelineUnavailableByKey.get(comparison.chartKey);
          const source = chartTimelineData.unavailableCharts.find(
            (candidate) => candidate.key === comparison.chartKey,
          );
          expect(projected).toBeDefined();
          expect(source).toBeDefined();
          if (!projected || !source) throw new Error(`Missing unavailable timeline ${comparison.chartKey}`);
          expect(projected.expectedChartHash).toBe(source.upstreamChartHash);
          expect(projected.fullComboNoteCount).toBe(source.fullComboNoteCount);
          expect(projected.reason).toBe(source.reason);
          expect(comparison.comparisonMode).toBe("aggregate-formation-only");
          expect(comparison.timelineUnavailableReason).toBe(source.reason);
          expect(comparison.orderStatus).toBe("indeterminate");
          expect(comparison.formationOrder).toEqual([...comparison.members].sort());
          expect(comparison.advantageOverReferencePercent !== null).toBe(
            comparison.changesReferenceFormation,
          );
          expect("formationOrderModel" in comparison).toBe(false);
          expect("timelineEvidence" in comparison).toBe(false);
          continue;
        }
        expect(comparison.noteTimeline).toBe("exact");
        expect(comparison.formationOrderTimelineFidelity).toBe("exact-timed");
        expect(["modeled-general", "timed-corpus", "indeterminate"]).toContain(
          comparison.orderStatus,
        );
        const comparisonUsesTimedCorpus = true;
        expect(
          comparison.orderStatus === "indeterminate" ||
            comparison.orderStatus ===
              (comparisonUsesTimedCorpus ? "timed-corpus" : "modeled-general"),
        ).toBe(true);
        expect(comparison.formationOrderModel).toMatchObject({
          corpusChartCount: 1,
          markerLayoutCount: 1,
          timingScenarioCount: 1,
          exactTimelineAvailable: comparisonUsesTimedCorpus,
          noteTimelineAvailable: comparisonUsesTimedCorpus,
          changesModeledTimingUtility: comparisonUsesTimedCorpus,
        });
      }
    }
  });
});
