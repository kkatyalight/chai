# Чайный адвент

Next.js-приложение: 16 редких китайских чаёв, замки, оценочные листы и легенды.
Прогресс хранится в `localStorage` браузера, сервер приложения для интерфейса не нужен.

## Локальный запуск

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # обычная серверная сборка
npm run lint
npm run typecheck
```

`DATABASE_URL` нужен только для `/api/health` (проверка подключения к PostgreSQL).
Без него приложение и сборка работают как обычно, а `/api/health` отвечает `500 {"ok": false}`.

## Публикация на GitHub Pages

Приложение полностью клиентское, поэтому его можно выложить как статический сайт.
Всё для этого уже настроено:

- `next.config.ts` — при `GH_PAGES=1` включает `output: "export"`, `basePath` и `trailingSlash`;
- `src/lib/asset.ts` — добавляет `basePath` к путям картинок из `public/` (иначе на
  `https://<user>.github.io/<repo>/` они бы отдавали 404);
- `.github/workflows/deploy-pages.yml` — собирает экспорт и публикует его через
  официальный Pages-экшен (создаёт `out/.nojekyll`, без него Jekyll скрывает `/_next`).

### Что нужно сделать один раз

1. **Сделать репозиторий публичным** (Settings → General → Danger Zone → Change visibility).
   GitHub Pages для приватных репозиториев доступен только на платных тарифах (Pro и выше).
2. Settings → **Pages** → Source: **GitHub Actions** (не «Deploy from a branch»).
3. Влить `.github/workflows/deploy-pages.yml` в ветку `master` — деплой запустится
   автоматически на push. Либо запустить вручную: Actions → **Deploy to GitHub Pages** →
   Run workflow (можно выбрать любую ветку).
4. Через пару минут сайт будет доступен по адресу из шага деплоя:
   `https://<user>.github.io/<repo>/` — например `https://kkatyalight.github.io/chai/`.

### Локальная проверка того, что соберёт CI

```bash
mv src/app/api /tmp/api-backup          # route handlers не поддерживаются статическим экспортом
GH_PAGES=1 NEXT_PUBLIC_BASE_PATH=/chai npm run build
touch out/.nojekyll
mv /tmp/api-backup src/app/api
npx serve out                           # или: python3 -m http.server -d out 8000
```

`NEXT_PUBLIC_BASE_PATH` должен совпадать с именем репозитория (для репозитория
`<user>.github.io` — пустой, тогда сайт лежит в корне домена).

### Ограничения статической версии

- `/api/health` в экспорт не попадает: на GitHub Pages нет Node.js и базы данных.
  На интерфейс это не влияет.
- Данные по-прежнему хранятся в браузере пользователя (`localStorage`) — сервер не нужен.
