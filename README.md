# Retrospectiva 2026

Página estilo "year in review": telas com frases, um vídeo e um Feliz 2027. HTML, CSS e JS puros, sem build.

## Editar

Textos, números, cores e ordem das telas ficam em `config.js`.

Para personalizar por pessoa, mande o link com o nome: `?nome=Ana`. Sem nome no link, a abertura mostra um campo opcional; para tirar, use `perguntarNome: false`. O nome digitado não é enviado a lugar nenhum e não entra no link compartilhado.

## Idiomas

Português, inglês e espanhol. A página usa o idioma do navegador; se não for nenhum dos três, abre em português. Para fixar um idioma, use `?lang=pt`, `?lang=en` ou `?lang=es`, que combina com o nome: `?lang=es&nome=Ana`.

As traduções ficam em `config.js`, e os textos dos botões, no começo de `app.js`. A prévia do link (WhatsApp etc.) fica no `index.html` e é sempre em português.

## Contagem regressiva

Até a meia-noite do dia 31, no horário de quem vê, o final mostra quanto falta para 2027. Depois, mostra o Feliz 2027 com fogos. Para ver antes da hora, use `?virada=1`.

## Vídeo

Salve em `video/retrospectiva.mp4`. O GitHub recusa arquivos acima de 100 MB, então comprima antes:

```sh
ffmpeg -i original.mov -vf "scale='min(1080,iw)':-2" -c:v libx264 -crf 25 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart video/retrospectiva.mp4
```

Gravar na vertical (9:16) preenche melhor a tela. Também dá para usar o YouTube: coloque o ID em `youtube` no `config.js`.

As legendas ficam em `video/legendas.*.vtt`. Se trocar o vídeo, atualize os textos e os tempos.

## Música

`audio/musica.mp3` é uma trilha original gerada por código. Para trocar, substitua o arquivo.

## Rodar localmente

```sh
python3 servidor.py
```

## Publicar no GitHub Pages

1. Suba o repositório para o GitHub.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. O site fica em `https://<usuario>.github.io/year-in-review/`.

O site publicado é aberto para quem tiver o link, inclusive o vídeo.
