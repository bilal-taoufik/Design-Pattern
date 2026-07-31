# projet-design-pattern

## Requirements

- Docker
- Docker Compose

## Aller dans le bon dossier

```bash
cd Template
```

## Development Server

```bash
docker compose up -d
docker compose exec node npm install
docker compose exec node npm run dev
```

## Build the app

```bash
docker compose up -d
docker compose exec node npm install
docker compose exec node npm run build
```

## Lancer les tests

```bash
docker compose exec node npm test
```