#!/usr/bin/env bash
set -e
if [ ! -f .env ]; then
  cp .env.example .env
  echo "فایل .env از روی .env.example ساخته شد. مقادیر DOMAIN و رمزها را بررسی کنید."
fi
docker compose --env-file .env up -d --build
echo "استقرار پیرانه انجام شد. وضعیت سرویس‌ها:"
docker compose ps
