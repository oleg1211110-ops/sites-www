# sites-www — статические сайты для сервера Сергея

Публичный репозиторий с собранными статическими сайтами. Сервер Сергея (hoster.kz) забирает коммит из ветки
`main` каждые ~2 минуты и отдаёт `<домен>/site/` как корень сайта.

## Как устроено

- У каждого сайта своя папка `<домен>/`:
  - `site/` — собранный сайт (корень; обязателен `site/index.html`);
  - `SOURCE` — из какой выгрузки и каким генератором собрано;
  - `redirects-nginx.conf` — 301-редиректы (на этих сайтах пустой).
- Адреса: сервер отдаёт `try_files $uri $uri.html $uri/index.html =404;` (без `$uri/`), поэтому `/uslugi`
  возвращается из `uslugi/index.html` с ответом 200, ссылки и canonical — без слеша на конце.
- Предпросмотр: `new.<домен>` отдаёт ту же папку с заголовком `X-Robots-Tag: noindex` (в сборке также
  `<meta name="robots" content="noindex,follow">` и `robots.txt: Disallow: /`). Запуск — по команде Сергея.

## Сборка

Руками в `site/` не правим. Сборка — в приватном `oleg1211110-ops/avtoelektrik-src`:

```
python tools/sites_static.py <выгрузка>/<домен> --theme <выгрузка>/_theme --out build/<домен>
python tools/sites_check.py <выгрузка>/<домен> --out build/<домен> --preview   # гейт
python tools/sites_publish.py <выгрузка>/<домен> --built build/<домен> --www <путь к sites-www>
```

Вход — выгрузка WordPress (`frost18/masterkit-export`): `content.json`, `card.json`, `uploads/`, `urls.txt`
и общая тема `_theme/`. Стек — статика, сборки на сервере не нужно, выкладывается папка `<домен>/site/`.

## Сайты

| Домен | Сайт | Предпросмотр | Статус |
|---|---|---|---|
| remont-far.kz | Ремонт фар Алматы | боевой: https://remont-far.kz/ (предпросмотр new.remont-far.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| taksi-astana.kz | Такси Астана — Караганда | боевой: https://taksi-astana.kz/ (предпросмотр new.taksi-astana.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| prochistka-kanalizacii.kz | Прочистка канализации Астана | боевой: https://prochistka-kanalizacii.kz/ (предпросмотр new.prochistka-kanalizacii.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| avtovyshki-astana.kz | Автовышка Астана | боевой: https://avtovyshki-astana.kz/ (предпросмотр new.avtovyshki-astana.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| remont-akpp-almaty.kz | Ремонт АКПП Алматы | боевой: https://remont-akpp-almaty.kz/ (предпросмотр new.remont-akpp-almaty.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| remont-akpp-astana.kz | Ремонт АКПП Астана | боевой: https://remont-akpp-astana.kz/ (предпросмотр new.remont-akpp-astana.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| remont-rulevoj-rejki.kz | Ремонт рулевых реек Алматы | боевой: https://remont-rulevoj-rejki.kz/ (предпросмотр new.remont-rulevoj-rejki.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| shinomontazh-almaty.kz | Шиномонтаж на выезд Алматы | боевой: https://shinomontazh-almaty.kz/ (предпросмотр new.shinomontazh-almaty.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
| mir-auto.kz | Вскрытие авто и помощь на дороге Астана | боевой: https://mir-auto.kz/ (предпросмотр new.mir-auto.kz) | боевая с 08.12 (AEP_PROD=1: свои GA4 + Метрика, robots Allow, IndexNow) |
