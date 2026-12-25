// Tudo o que você precisa editar está aqui.
// Nos textos: {nome}, {ano} e {proximoAno} são trocados automaticamente, e \n quebra a linha.
// O nome também pode vir pelo link: https://.../year-in-review/?nome=Ana
//
// Idiomas: cada texto pode ser { pt: '...', en: '...', es: '...' } ou um texto só, igual para todos.
// Se faltar uma tradução, aparece o português. O idioma vem do navegador, ou do link: ?lang=en
// "src", "youtube" e "poster" do vídeo também aceitam um valor por idioma.
window.YIR = {
  ano: 2026,
  proximoAno: 2027,
  nome: '',
  perguntarNome: true, // campo opcional na abertura, só quando o nome não vem no link
  duracaoPadrao: 6500, // tempo de cada tela, em milissegundos
  musica: 'audio/musica.mp3', // pausa sozinha durante o vídeo; '' para ficar sem música

  inicio: {
    kicker: {
      pt: 'Retrospectiva',
      en: 'Year in review',
      es: 'Resumen del año',
    },
    texto: {
      pt: 'Um ano inteiro, em poucos minutos. Bora ver, {nome}?',
      en: 'A whole year, in just a few minutes. Ready, {nome}?',
      es: 'Un año entero, en pocos minutos. ¿Vamos, {nome}?',
    },
    botao: {
      pt: 'Começar',
      en: 'Start',
      es: 'Empezar',
    },
  },

  // Temas disponíveis: violeta, lima, laranja, oceano, noite
  slides: [
    {
      tipo: 'texto',
      tema: 'violeta',
      marca: '{ano}',
      kicker: {
        pt: 'Respira fundo',
        en: 'Take a deep breath',
        es: 'Respira hondo',
      },
      titulo: {
        pt: 'Que ano,\n{nome}!',
        en: 'What a year,\n{nome}!',
        es: '¡Qué año,\n{nome}!',
      },
      texto: {
        pt: 'Antes de virar a página, vale parar um minuto e olhar pra trás.',
        en: 'Before you turn the page, take a minute to look back.',
        es: 'Antes de pasar la página, vale la pena parar un minuto y mirar atrás.',
      },
    },
    {
      tipo: 'numeros',
      tema: 'lima',
      titulo: {
        pt: 'Olha tudo o que\nvocê fez este ano',
        en: 'Look at everything\nyou did this year',
        es: 'Mira todo lo que\nhiciste este año',
      },
      duracao: 8000,
      // Troque pelos seus números! "sufixo" é opcional, ex.: sufixo: ' km'
      itens: [
        {
          valor: 365,
          rotulo: { pt: 'dias vividos, um de cada vez', en: 'days lived, one at a time', es: 'días vividos, uno a la vez' },
        },
        {
          valor: 52,
          rotulo: { pt: 'segundas-feiras vencidas', en: 'Mondays conquered', es: 'lunes superados' },
        },
        {
          valor: 8760,
          rotulo: { pt: 'horas de história pra contar', en: 'hours of stories to tell', es: 'horas de historias para contar' },
        },
      ],
    },
    {
      tipo: 'texto',
      tema: 'laranja',
      kicker: {
        pt: 'Lembra?',
        en: 'Remember?',
        es: '¿Te acuerdas?',
      },
      titulo: {
        pt: 'Teve dia difícil.\nTeve dia incrível.',
        en: 'Some days were hard.\nSome were amazing.',
        es: 'Hubo días difíciles.\nHubo días increíbles.',
      },
      texto: {
        pt: 'E você atravessou todos eles. Cada passo contou, até os pequenos.',
        en: 'And you made it through every one of them. Every step counted, even the small ones.',
        es: 'Y los superaste todos. Cada paso contó, hasta los más pequeños.',
      },
    },
    {
      tipo: 'texto',
      tema: 'oceano',
      kicker: {
        pt: 'O mais importante',
        en: 'What matters most',
        es: 'Lo más importante',
      },
      titulo: {
        pt: 'Você foi mais longe do que imagina.',
        en: 'You went further than you think.',
        es: 'Llegaste más lejos de lo que imaginas.',
      },
      texto: {
        pt: 'Nem todo progresso aparece na hora. Mas ele está aí, em tudo o que você aprendeu.',
        en: 'Progress doesn\'t always show right away. But it\'s there, in everything you learned.',
        es: 'El progreso no siempre se nota al momento. Pero está ahí, en todo lo que aprendiste.',
      },
    },
    {
      tipo: 'video',
      tema: 'noite',
      titulo: {
        pt: 'Um recado pra você',
        en: 'A message for you',
        es: 'Un mensaje para ti',
      },
      src: 'video/retrospectiva.mp4',
      poster: 'video/capa.jpg', // imagem enquanto o vídeo carrega
      legendas: { pt: 'video/legendas.pt.vtt', en: 'video/legendas.en.vtt', es: 'video/legendas.es.vtt' },
      youtube: '', // ou só o ID do YouTube, ex.: 'dQw4w9WgXcQ' (tem prioridade sobre src)
    },
    {
      // Fica na tela até a pessoa continuar. As marcações ficam salvas só no navegador dela.
      tipo: 'desafio',
      tema: 'violeta',
      kicker: { pt: 'Agora é com você', en: 'Your turn', es: 'Ahora te toca a ti' },
      titulo: { pt: 'Três coisas para começar bem {proximoAno}', en: 'Three things to start {proximoAno} right', es: 'Tres cosas para empezar bien {proximoAno}' },
      itens: [
        { pt: 'Lembrar de algo bom de {ano}', en: 'Remember something good from {ano}', es: 'Recordar algo bueno de {ano}' },
        { pt: 'Abraçar alguém', en: 'Hug someone', es: 'Abrazar a alguien' },
        { pt: 'Dizer “eu te amo” para alguém', en: 'Tell someone “I love you”', es: 'Decirle “te quiero” a alguien' },
      ],
      completo: { pt: 'Missão cumprida! 💛', en: 'Mission accomplished! 💛', es: '¡Misión cumplida! 💛' },
    },
    {
      tipo: 'final',
      // Até a meia-noite do dia 31 (no horário de quem vê) aparece a contagem.
      // Para ver a tela da virada antes da hora: ?virada=1. Para desligar: contagem: false
      contagem: true,
      antesDaVirada: { pt: 'Falta pouco para', en: 'Almost time for', es: 'Falta poco para' },
      tema: 'noite',
      antes: {
        pt: 'Feliz',
        en: 'Happy',
        es: 'Feliz',
      },
      titulo: '{proximoAno}',
      texto: {
        pt: 'Que o melhor de {ano} vá com você, e que o resto fique por aqui.',
        en: 'May the best of {ano} go with you, and the rest stay behind.',
        es: 'Que lo mejor de {ano} vaya contigo, y que el resto se quede aquí.',
      },
    },
  ],
};
