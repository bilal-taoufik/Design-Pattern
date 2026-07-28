# Mini-framework TypeScript â€” premiÃ¨re moitiÃ© du sujet

Cette implÃ©mentation couvre le sujet jusqu'au **routage client inclus** :

- infrastructure Vite, TypeScript strict et Docker pour le développement ;
- Builder pour construire des Ã©lÃ©ments DOM complexes ;
- Factory pour crÃ©er rapidement des Ã©lÃ©ments DOM simples ;
- Singleton pour la configuration et le store ;
- Strategy avec mÃ©moire, `localStorage` et `IndexedDB` ;
- Observer gÃ©nÃ©rique avec dÃ©sabonnement ;
- composants avec `onMount`, `onUpdate` et `onDestroy` ;
- liaison rÃ©active d'un Observable vers le DOM ;
- routeur basÃ© sur History API et Observer.

Les parties suivantes du sujet (store rÃ©actif, formulaires, client HTTP,
slots, CRUD final et tests) ne sont volontairement pas implÃ©mentÃ©es.

## Lancer avec npm

```bash
npm install
npm run dev
```

## Lancer avec Docker

```bash
docker compose up -d
docker compose exec node npm install
docker compose exec node npm run dev
```

L'application est alors disponible sur `http://localhost:5173`.

