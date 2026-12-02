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
| remont-far.kz | Ремонт фар Алматы | предпросмотр: new.remont-far.kz | предпросмотр (noindex) |
| taksi-astana.kz | Такси Астана — Караганда | предпросмотр: new.taksi-astana.kz | предпросмотр (noindex), по эталону |
| prochistka-kanalizacii.kz | Прочистка канализации Астана | предпросмотр: new.prochistka-kanalizacii.kz | предпросмотр (noindex), по эталону |
| avtovyshki-astana.kz | Автовышка Астана | предпросмотр: new.avtovyshki-astana.kz | предпросмотр (noindex), по эталону |
| remont-akpp-almaty.kz | Ремонт АКПП Алматы | предпросмотр: new.remont-akpp-almaty.kz | предпросмотр (noindex), по эталону |
| remont-akpp-astana.kz | Ремонт АКПП Астана | предпросмотр: new.remont-akpp-astana.kz | предпросмотр (noindex), по эталону |
| remont-rulevoj-rejki.kz | Ремонт рулевых реек Алматы | предпросмотр: new.remont-rulevoj-rejki.kz | предпросмотр (noindex), по эталону |
| shinomontazh-almaty.kz | Шиномонтаж на выезд Алматы | предпросмотр: new.shinomontazh-almaty.kz | предпросмотр (noindex), по эталону |
| mir-auto.kz | Вскрытие авто и помощь на дороге Астана | предпросмотр: new.mir-auto.kz | предпросмотр (noindex), по эталону |
