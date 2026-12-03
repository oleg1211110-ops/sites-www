#!/usr/bin/env bash
# Проверка redirects-nginx.conf всех сайтов до дня переезда (а не на сервере Сергея).
# На каждый сайт — пустой server {} как в плане переезда («Переезд 8 сайтов — карты 301 и планы»):
# include его redirects-nginx.conf + ловцы /tpost/ (срезать слэш, запасной на /news/). Дальше:
#   1) nginx -t в официальном образе nginx:stable — брак синтаксиса виден сразу;
#   2) дым: каждое точное правило (и /tpost/<slug>, и /tpost/<slug>/) отдаёт 301 СРАЗУ на свою статью — один прыжок.
# Запуск: bash .github/nginx-check/check.sh  (из корня репозитория, нужен docker)
set -euo pipefail
IMG=nginx:stable
OUT=$(mktemp -d)
mkdir -p "$OUT/conf.d"
port=8100
declare -A PORT
for f in */redirects-nginx.conf; do
  d=${f%%/*}
  port=$((port + 1)); PORT[$d]=$port
  cat > "$OUT/conf.d/$d.conf" <<EOF
server {
  listen $port;
  server_name $d;
  root /srv/$d/site;
  index index.html;
  location ^~ /wp-content/uploads/ { root /srv/old-wp/$d; try_files \$uri =404; }
  location / { try_files \$uri \$uri.html \$uri/index.html =404; }
  error_page 404 /404.html;
  include /srv/$d/redirects-nginx.conf;
  location ~ ^(/tpost/.+)/\$ { return 301 \$1; }   # срезать слэш → точное правило статьи (страховка)
  location ~ ^/tpost/      { return 301 /news/; } # запасной ловец
}
EOF
done
echo "Сайтов: ${#PORT[@]}"

echo "== nginx -t ($IMG)"
docker run --rm -v "$PWD:/srv:ro" -v "$OUT/conf.d:/etc/nginx/conf.d:ro" "$IMG" nginx -t

echo "== дым: каждое правило → 301 сразу на свою цель"
docker run -d --name ngx-redir --network host -v "$PWD:/srv:ro" -v "$OUT/conf.d:/etc/nginx/conf.d:ro" "$IMG" >/dev/null
trap 'docker rm -f ngx-redir >/dev/null 2>&1 || true' EXIT
for i in $(seq 1 50); do curl -s -o /dev/null "http://127.0.0.1:${port}/" && break; sleep 0.2; done
bad=0; total=0
for d in "${!PORT[@]}"; do
  p=${PORT[$d]}; n=0
  while read -r from to; do
    total=$((total + 1)); n=$((n + 1))
    r=$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "http://127.0.0.1:$p$from")
    code=${r%% *}; loc=${r#* }
    if [ "$code" != "301" ] || [ "${loc#http://*/}" != "${to#/}" ]; then
      echo "БРАК $d $from → $r (ждали 301 $to)"; bad=$((bad + 1))
    fi
  done < <(sed -n 's/^location = \([^ ]*\) { return 301 \([^;]*\); }$/\1 \2/p' "$d/redirects-nginx.conf")
  echo "  $d: правил $n"
done
echo "Проверено правил: $total, брак: $bad"
[ "$bad" -eq 0 ]
