/** Claims require an active quest with all progress completed. */
export function assertQuestClaimable(quest: { status: string; progress: number }) {
  if (quest.status !== "active")
    throw new Error("Cette quête n’est pas active ou a déjà été récupérée.");
  if (quest.progress < 100)
    throw new Error("Termine la quête à 100 % avant de récupérer la récompense.");
}
