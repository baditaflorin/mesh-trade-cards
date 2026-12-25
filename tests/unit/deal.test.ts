import { describe, expect, it } from "vitest";
import { CARDS, dealCards, type Holder } from "../../src/deal";

const table = (dealt: Map<string, number>, before: Holder[]) =>
  before.map((h) => ({ ...h, cardId: dealt.get(h.peerId) ?? null }));

describe("dealCards", () => {
  it("gives 16 players 16 different cards, whoever comes in which order", () => {
    let holders: Holder[] = [];
    for (let i = 0; i < CARDS.length; i++) {
      holders = [...holders, { peerId: `peer-${i * 7919}`, cardId: null, since: i }];
      const before = holders.slice(0, -1).map((h) => h.cardId);
      holders = table(dealCards(holders), holders);
      expect(holders.slice(0, -1).map((h) => h.cardId)).toEqual(before);
      expect(new Set(holders.map((h) => h.cardId)).size).toBe(holders.length);
    }
  });

  it("lets the first holder keep the card when two phones meet with the same one", () => {
    const met = [
      { peerId: "a-late", cardId: 4, since: 200 },
      { peerId: "b-early", cardId: 4, since: 100 },
      { peerId: "c", cardId: 9, since: 300 },
    ];
    const dealt = dealCards(met);
    expect(dealt.get("b-early")).toBe(4);
    expect(dealt.get("c")).toBe(9);
    expect([4, 9]).not.toContain(dealt.get("a-late"));
    // Settled: dealing again changes nothing.
    expect(dealCards(table(dealt, met))).toEqual(dealt);
  });

  it("gives different free cards to phones that all met with the same card", () => {
    const met = Array.from({ length: 10 }, (_, i) => ({ peerId: `p${i}`, cardId: 1, since: 5 }));
    expect(new Set(dealCards(met).values()).size).toBe(10);
  });

  it("still gives a card to player 17, and leaves everybody's card in peace", () => {
    const full = Array.from({ length: 17 }, (_, i) => ({
      peerId: `p${i}`,
      cardId: i < 16 ? i : null,
      since: i,
    }));
    const dealt = dealCards(full);
    expect(CARDS[dealt.get("p16")!]).toBeDefined();
    expect(new Set(dealt.values()).size).toBe(16);
    expect(dealCards(table(dealt, full))).toEqual(dealt);
  });
});
