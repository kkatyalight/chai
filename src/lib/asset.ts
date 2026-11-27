/**
 * Пути к файлам из `public/`.
 *
 * На GitHub Pages приложение лежит в подкаталоге (`https://<user>.github.io/<repo>/`),
 * поэтому абсолютные пути вида `/c1.png` нужно дополнять basePath — сам Next.js
 * такие ссылки в обычных тегах `<img>` не переписывает. При обычной сборке
 * переменная не задана, и путь остаётся прежним.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  return path.startsWith("/") ? `${basePath}${path}` : path;
}
