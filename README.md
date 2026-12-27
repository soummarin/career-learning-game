# CareerQuest AI

Ton parcours professionnel sous forme de RPG : quêtes, saga, boss, guildes et un mentor IA qui se souvient de toi. Interface en français et en anglais.

**Étoile polaire :** les apprenants acquièrent de vraies compétences et décrochent le métier qu'ils visent.
**Indicateur :** quêtes de la roadmap réclamées chaque semaine.

## Démo

![Démonstration des pages principales](docs/demo/demo.gif)

Enregistrée en local avec des données d'exemple.

## Démarrer

Prérequis : Node 22.12 ou plus récent.

1. `npm install`
2. Copie `.env.example` vers `.env.local`, puis remplis les valeurs Supabase et ta clé IA `AI_API_KEY` ([clé Gemini](https://aistudio.google.com/apikey)).
3. `npm run dev`, puis ouvre http://localhost:8080

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `.output/` |
| `npm start` | Lance le build (lit `.env` et `.env.local`) |
| `npm test` | Tests |
| `npm run lint` / `npm run typecheck` | Qualité du code |

## IA

Tout fournisseur compatible OpenAI convient. Sans réglage, l'application utilise Google Gemini.

| Variable | Défaut |
| --- | --- |
| `AI_API_KEY` | aucune, obligatoire |
| `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai` |
| `AI_MODEL` | `gemini-3-flash-preview` |

## Déployer

Le build produit un serveur Node : `npm run build`, puis `npm start`. Vercel, Netlify et Cloudflare sont détectés automatiquement par Nitro ; sinon, choisis la cible avec `NITRO_PRESET`. Les variables `VITE_*` sont lues pendant le build, les autres à l'exécution.

Dans Supabase, **Authentication > URL Configuration**, ajoute l'adresse du site aux URL de redirection, avec `/reset-password`. Sans cela, la connexion Google et les emails de récupération ne reviennent pas sur l'application.

## Connexion Google

Le bouton est masqué par défaut, car Supabase a besoin de ton propre client OAuth :

1. Dans [Google Cloud](https://console.cloud.google.com/apis/credentials), crée un identifiant OAuth « Application Web » avec l'URI de redirection `https://<projet>.supabase.co/auth/v1/callback`.
2. Dans Supabase, **Authentication > Providers > Google**, colle l'ID client et le secret.
3. Mets `VITE_GOOGLE_AUTH_ENABLED=true` et relance le build.

## Base de données

Pour un nouveau projet Supabase, applique les deux séries dans cet ordre :

1. `npx supabase link`, puis `npx supabase db push` (`supabase/migrations`)
2. `DATABASE_URL=... npm run db:migrate` (`drizzle/migrations`)

La base actuelle a déjà reçu ces migrations : ne les relance pas dessus.
