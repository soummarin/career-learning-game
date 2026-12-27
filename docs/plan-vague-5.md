# Wave 5 — Finition de CareerQuest (8 systèmes)

Objectif : passer de ~82% à ~98% en livrant les 8 systèmes restants en une migration + une vague de code cohérente.

---

## 1. 🧙 Mentor — Mémoire long-terme

- Nouvelle table `mentor_memories` (user_id, summary, key_facts jsonb, last_updated).
- Après chaque session de chat (>6 messages), serverFn `summarizeMentorSession` appelle Gemini pour résumer en 3-5 faits clés (objectifs récents, blocages, préférences).
- `chat.ts` charge `mentor_memories` + 6 derniers messages du jour dans le system prompt → l'Oracle se souvient entre sessions.
- Bouton "🧹 Effacer la mémoire" dans `/settings`.

## 2. 🏆 Achievements

- Table `achievements` (catalog statique seedée) + `user_achievements` (user_id, achievement_slug, unlocked_at).
- Catalogue : `first_quest`, `streak_7`, `streak_30`, `level_10`, `level_25`, `boss_slayer`, `chapter_1`, `guild_founder`, `gold_hoarder_1000`, `perk_master`, etc. (~15 succès).
- Helper `checkAchievements(userId)` appelé après `completeQuest`, `defeatBoss`, `unlockPerk` → débloque + toast confetti.
- Page `/achievements` : grille (débloqués colorés, verrouillés grisés), affiche % de complétion globale.

## 3. 📊 Analytics

- Page `/analytics` avec Recharts (déjà installé via shadcn) :
  - **XP/jour** (30 derniers jours) — bar chart depuis `xp_events`.
  - **Heatmap streak** (90 jours) — grille type GitHub.
  - **Répartition XP par royaume** — donut.
  - **Progression niveau** — area chart.
- Tout calculé client-side depuis `xp_events` + `quests` (pas de nouvelle table).

## 4. 🔔 Notifications

- Table `notifications` (user_id, type, title, body, read_at, link).
- Cloche dans `TopBar` avec compteur + popover (10 dernières non lues).
- Triggers : level up, boss vaincu, succès débloqué, chapitre terminé, streak en danger (<6h restantes), perk unlocked.
- Pas de cron pour Wave 5 (rappels quotidiens reportés) — déclenchements purement event-driven dans les serverFn existants.

## 5. 💎 Économie — Boutique Gold

- Table `shop_items` (slug, name, description, price_gold, kind: 'boost'|'cosmetic'|'title', payload jsonb).
- Seed ~12 items : boosts XP/Gold (1h, 1 quête), titres ("Le Forgeron", "L'Oracle Mineur"), cosmétiques (couleurs d'avatar).
- Page `/shop` : grille d'items, bouton "Acheter" déduit le gold via serverFn `purchaseItem` (vérif gold suffisant + ajout dans `inventory_items`).
- Logique titre : si acheté → débloque `equipped_title` sur `profiles`.

## 6. 🌍 i18n (FR / EN)

- Installer `i18next` + `react-i18next`.
- 2 fichiers `src/locales/{fr,en}.json` — strings clés des routes principales (sidebar, topbar, headers, boutons).
- Sélecteur dans `/settings` (FR par défaut, persisté dans `profiles.locale`).
- Strings non-traduits restent en FR (couverture pragmatique ~80% des écrans).

## 7. ⚙️ Settings

- Page `/settings` :
  - Compte : display_name, dream_job, career_goal, class, avatar.
  - Préférences : langue (FR/EN), notifications (on/off par type — jsonb).
  - Mentor : effacer la mémoire.
  - Danger zone : supprimer mon compte (RPC `delete_user_account` qui supprime ses lignes + `auth.users` via service role).

## 8. 🛡️ Sécurité

- Audit RLS sur toutes les nouvelles tables (mentor_memories, achievements, user_achievements, notifications, shop_items, mentor_memories) + GRANT correct.
- `shop_items` : lecture publique authentifiée, écriture admin only.
- `purchaseItem` : tout côté serveur (vérif gold, transaction atomique).
- `delete_user_account` : SECURITY DEFINER, supprime uniquement ses propres données.
- `summarizeMentorSession` & `purchaseItem` : `requireSupabaseAuth`.
- Activer **Leaked Password Protection** (HIBP) via `configure_auth`.

---

## Détails techniques

### Schéma SQL (1 migration)

```text
mentor_memories(user_id PK, summary text, key_facts jsonb, last_updated)
achievements(slug PK, name, description, icon, category, threshold int)
user_achievements(user_id, achievement_slug, unlocked_at)  unique(user_id, slug)
notifications(id, user_id, type, title, body, link, read_at, created_at)
shop_items(slug PK, name, description, icon, kind, price_gold, payload jsonb, active bool)
profiles += locale text default 'fr', equipped_title text, notif_prefs jsonb
```

### Nouveaux fichiers code

```text
src/lib/mentor.functions.ts        — summarizeMentorSession, clearMentorMemory
src/lib/achievements.functions.ts  — checkAchievements, listMyAchievements
src/lib/notifications.functions.ts — listNotifs, markRead, create (interne)
src/lib/shop.functions.ts          — listShop, purchaseItem
src/lib/settings.functions.ts      — updateProfile, deleteAccount
src/lib/i18n.ts                    — config i18next
src/locales/fr.json + en.json
src/components/game/NotifBell.tsx
src/routes/_authenticated/achievements.tsx
src/routes/_authenticated/analytics.tsx
src/routes/_authenticated/shop.tsx
src/routes/_authenticated/settings.tsx
```

### Fichiers modifiés

- `src/routes/api/chat.ts` — injecte mentor_memories dans system prompt
- `src/lib/game.functions.ts` — appelle `checkAchievements` + crée notifs
- `src/lib/bosses.functions.ts` — idem
- `src/components/game/TopBar.tsx` — ajoute `<NotifBell />`
- `src/components/game/AppSidebar.tsx` + `MobileNav.tsx` — liens vers /achievements, /analytics, /shop, /settings
- `src/router.tsx` — wrap avec I18nextProvider

---

## Hors scope (reportés)

- Cron quotidien (rappels email/push) — nécessite décision UX.
- Illustrations boss générées par IA — coût élevé.
- Sons / SFX — décision design.
- Onboarding tour guidé — peut être Wave 6.

---

Migration en premier (j'attends ton approbation), puis je code les 8 systèmes en parallèle.
