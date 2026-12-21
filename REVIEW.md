# Instruções de revisão

O pior que um erro pode causar aqui é publicar informação errada em nome da igreja: chave PIX, telefone, horário, nome ou texto institucional. Isso é sempre importante.

- Conteúdo institucional novo ou alterado precisa ter a origem indicada no PR. Sem origem, apontar como importante.
- Foto de pessoas só entra com autorização de uso de imagem. Acima de uns 300 KB, pedir uma versão menor.
- Mudou `src/lib/pix.ts` ou a constante `PIX`? Pedir que alguém teste o QR Code no app de um banco antes do merge.
- Mudou rota, base ou caminho de arquivo? Conferir se funciona em `/site-inr/`, usando `urlPublica()`.
- Mudou layout? Conferir em 360 px, sem rolagem horizontal.
- Texto, nomes de arquivo, variáveis e props ficam em português.
- Toda afirmação sobre comportamento precisa citar arquivo e linha.
- Ignorar `package-lock.json` e o que `scripts/checar.sh` já verifica.
- Estilo e nomes são detalhe: no máximo cinco por revisão.
