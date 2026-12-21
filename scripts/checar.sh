#!/bin/bash
# Checagens que precisam passar antes de um PR. Roda todas e lista as que falharam.
cd "$(dirname "$0")/.." || exit 1

[ -d node_modules ] || npm ci || exit 1

falhas=()
npx --no-install tsc --noEmit || falhas+=("tipos")
npm test || falhas+=("testes")
npm run build || falhas+=("build")

if [ ${#falhas[@]} -gt 0 ]; then
  echo "Falhou: ${falhas[*]}" >&2
  exit 1
fi
echo "Tudo certo: tipos, testes e build."
