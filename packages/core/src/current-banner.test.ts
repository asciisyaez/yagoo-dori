import { describe, expect, it } from "vitest";
import { currentBanner } from "./current-banner";
import { publicCards } from "./public-data";

describe("current banner metadata", () => {
  it("joins all four live banner Members to the verified roster", () => {
    expect(currentBanner.status).toBe("live");
    expect(currentBanner.featuredCardIds).toHaveLength(4);
    expect(currentBanner.featuredCardIds.every((id) => publicCards.some((card) => card.id === id))).toBe(true);
    expect(new Set(currentBanner.featuredCardIds).size).toBe(4);
    expect(currentBanner.featuredCardIds.every((id) => {
      const card = publicCards.find((candidate) => candidate.id === id);
      return card?.rarity === 5 && card.firstSeenAt === currentBanner.retrievedAt;
    })).toBe(true);
    expect(currentBanner.announcedMembers).toHaveLength(0);
  });
  it("records the live Christmas gacha, point rally and event set pieces", () => {
    expect(currentBanner.eventName).toBe("Joyful Twinkle Night");
    expect(currentBanner.gachaNameEn).toBe("Dancing Christmas Moments Gacha");
    expect(currentBanner.gachaNameJa).toBe("心舞うクリスマスモーメント");
    expect(currentBanner.eventType).toBe("point-rally");
    expect(currentBanner.startsAt).toBe("2026-11-26T02:00:00.000Z");
    expect(currentBanner.endsAt).toBe("2026-12-06T01:59:00.000Z");
    expect(currentBanner.eventStartsAt).toBe("2026-11-26T03:00:00.000Z");
    expect(currentBanner.eventEndsAt).toBe("2026-12-04T10:59:00.000Z");
    expect(currentBanner.eventTracks.map(({ talent, songId, title, startsAt, endsAt }) => ({ talent, songId, title, startsAt, endsAt }))).toEqual([
      { talent: "Sakura Miko, Himemori Luna, Ninomae Ina'nis, and Shiori Novella", songId: "m0405", title: "Holiday Dream", startsAt: "2026-11-26T03:00:00.000Z", endsAt: null },
      { talent: "Sakura Miko", songId: "m0462", title: "SUNAO", startsAt: "2026-11-26T03:00:00.000Z", endsAt: null },
      { talent: "Himemori Luna", songId: "m0407", title: "Zettai Chuusei Nanonanora", startsAt: "2026-11-26T03:00:00.000Z", endsAt: null },
      { talent: "Ninomae Ina'nis", songId: "m0408", title: "TAKO∞TAKOVER", startsAt: "2026-11-26T03:00:00.000Z", endsAt: null },
      { talent: "Shiori Novella", songId: "m0409", title: "Whisper Whisper Whisper", startsAt: "2026-11-26T03:00:00.000Z", endsAt: null },
    ]);
  });
});
