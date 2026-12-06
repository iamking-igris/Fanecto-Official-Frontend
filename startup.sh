#!/bin/sh

if curl -fsS http://127.0.0.1:8080/ >/dev/null 2>&1; then
  exit 0
fi

cd /home/king/Downloads/Fanecto-Frontend-Complete-Updated\ \(1\) || exit 1
nohup npm run dev >/tmp/fanecto-vite.log 2>&1 &
