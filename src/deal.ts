// Who holds which card. Pure, so every phone works out the same answer from the same table.

export const CARDS = [
  { id: 0, name: "Comet 🌠", rarity: "rare" },
  // A phone without a picture for the phoenix shows a bird and a fire.
  { id: 1, name: "Phoenix 🐦‍🔥", rarity: "rare" },
  { id: 2, name: "Kraken 🐙", rarity: "epic" },
  { id: 3, name: "Bear 🐻", rarity: "common" },
  { id: 4, name: "Fox 🦊", rarity: "common" },
  { id: 5, name: "Wolf 🐺", rarity: "uncommon" },
  { id: 6, name: "Owl 🦉", rarity: "uncommon" },
  { id: 7, name: "Dragon 🐉", rarity: "epic" },
  { id: 8, name: "Mushroom 🍄", rarity: "common" },
  { id: 9, name: "Coral 🪸", rarity: "uncommon" },
  { id: 10, name: "Tiger 🐯", rarity: "rare" },
  { id: 11, name: "Whale 🐋", rarity: "epic" },
  { id: 12, name: "Llama 🦙", rarity: "common" },
  { id: 13, name: "Lobster 🦞", rarity: "uncommon" },
  { id: 14, name: "Crab 🦀", rarity: "common" },
  { id: 15, name: "Star ⭐", rarity: "common" },
];

/** `since`: when this player was dealt in. The one who was here first keeps the card. */
export type Holder = { peerId: string; cardId: number | null; since: number };

function hashPeer(peerId: string): number {
  let h = 5381;
  for (let i = 0; i < peerId.length; i++) h = (h * 33 + peerId.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * A card for every player. Whoever holds a card alone, or held it first, keeps
 * it; the others get one that nobody has. Two phones that name their players
 * before they see each other can hold the same card for a moment: as soon as
 * they meet, the later one changes. With more players than cards the rest get
 * a card that somebody else has too.
 */
export function dealCards(holders: readonly Holder[]): Map<string, number> {
  const inOrder = [...holders].sort(
    (a, b) => a.since - b.since || (a.peerId < b.peerId ? -1 : a.peerId > b.peerId ? 1 : 0),
  );
  const dealt = new Map<string, number>();
  const taken = new Set<number>();
  for (const { peerId, cardId } of inOrder) {
    if (cardId === null || taken.has(cardId)) continue;
    taken.add(cardId);
    dealt.set(peerId, cardId);
  }
  const free = CARDS.map((c) => c.id).filter((id) => !taken.has(id));
  for (const { peerId, cardId } of inOrder) {
    if (dealt.has(peerId)) continue;
    const pick = hashPeer(peerId) % (free.length || CARDS.length);
    dealt.set(peerId, free.splice(pick, 1)[0] ?? cardId ?? pick);
  }
  return dealt;
}
