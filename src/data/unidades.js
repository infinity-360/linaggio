// Dados do Linaggio Home Club (condomínio horizontal de lotes, Apucarana). Os "andares" do código são os lotes:
// o mapa da implantação pinta cada lote em R (rgb(lote, 0, 255)), como a torre pintava cada andar.
// shortcut: PREDIO ainda é o da torre da demo (2 a 21) até a imagem aérea da implantação passar pelo `npm run marcador`.

// ---------- o condomínio ----------
export const PREDIO = {
  // primeiro e último número de lote no mapa [preencher: numeração real dos lotes]
  primeiro: 2,
  ultimo: 21,
  // o lote de exemplo: os botões "Ver o lote" das seções abrem nele
  exemplo: 14,
  // o voo de vídeo da demo é da torre: sem uso no condomínio
  voo: null,
  regua: [4, 20],
};

/** o tipo de cada lote [preencher: quais lotes são de 375 m² e quais de 450 a 630 m²] */
export const tipologiaDoAndar = (lote) => (lote >= 18 ? 'cobertura' : 'tipo');

export const STATUS = {
  disponivel: 'Disponível',
  reservado: 'Reservado',
  vendido: 'Vendido',
};

// status por lote [preencher: o que não está aqui aparece "disponivel"]
const STATUS_ANDAR = {};

// status por unidade, sem uso no condomínio
const STATUS_UNIDADE = {};

export const TIPOLOGIAS = {
  tipo: {
    nome: 'Lote 375 m²',
    titulo: (lote) => `Lote ${lote}`,
    resumo: 'Lote residencial · 375 m²',
    // preço em milhões de reais (número) ou um texto [preencher: tabela de preços]
    preco: () => 'Sob consulta',
    texto:
      'Lote de 375 m² com frente mínima de 15 metros, dentro do condomínio fechado. Espaço para planejar a casa, integrar áreas internas e externas e desenvolver um projeto que faça sentido para a sua família.',
    numeros: [
      ['375 m²', 'área do lote'],
      ['15 m', 'frente mínima'],
      ['Clube', 'lazer completo'],
    ],
    // planta e fotos ainda são as da demo [preencher: implantação do lote e fotos do Linaggio]
    corte: { img: '/img/tipo/corte', fundo: '#03070d' },
    comodos: [
      ['living', 'Living e jantar'],
      ['cozinha', 'Cozinha'],
      ['suite_master', 'Suíte master'],
      ['banho_master', 'Banho master'],
      ['home_office', 'Home office'],
      ['varanda', 'Varanda gourmet'],
    ],
  },
  cobertura: {
    nome: 'Lote amplo',
    titulo: (lote) => `Lote ${lote}`,
    resumo: 'Lote amplo · 450 a 630 m²',
    preco: () => 'Sob consulta',
    texto:
      'Lotes de 450 a 630 m², com frente mínima de 15 metros, para casas térreas amplas ou projetos com mais área de jardim e lazer privativo.',
    numeros: [
      ['450–630 m²', 'área do lote'],
      ['15 m', 'frente mínima'],
      ['Clube', 'lazer completo'],
    ],
    corte: { img: '/img/cobertura/corte', fundo: '#0d141c' },
    comodos: [
      ['living', 'Living de canto'],
      ['terraco', 'Terraço e piscina'],
      ['cozinha', 'Cozinha'],
      ['suite_master', 'Suíte master'],
      ['banho_master', 'Banho master'],
    ],
  },
};

// ---------- montagem (não precisa mexer daqui para baixo) ----------
/** 10,8 → "R$ 10,8 mi"; 1,05 → "R$ 1,05 mi"; 0,85 → "R$ 850 mil"; um texto passa como está */
export const reais = (v) => {
  if (typeof v !== 'number') return v;
  if (v >= 2) return `R$ ${v.toFixed(1).replace('.', ',')} mi`;
  if (v >= 1) return `R$ ${v.toFixed(2).replace(/0$/, '').replace('.', ',')} mi`;
  return `R$ ${Math.round(v * 1000)} mil`;
};

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export const ANDARES = {};
for (let andar = PREDIO.primeiro; andar <= PREDIO.ultimo; andar++) {
  const tipologia = tipologiaDoAndar(andar);
  const tip = TIPOLOGIAS[tipologia];
  if (!tip?.unidades?.length) {
    // um apartamento por andar
    const status = STATUS_ANDAR[andar] ?? 'disponivel';
    const preco = reais(tip.preco(andar));
    ANDARES[andar] = {
      andar,
      tipologia,
      status,
      preco,
      resumo: tip.resumo,
      precoCard: status === 'vendido' ? 'Unidade vendida' : preco,
      unidades: null,
    };
    continue;
  }
  // várias unidades por andar
  const unidades = tip.unidades.map((un) => {
    const numero = `${andar}${un.final}`;
    const status = STATUS_UNIDADE[numero] ?? 'disponivel';
    const valor = un.preco(andar);
    return { ...un, numero, status, valor, preco: reais(valor) };
  });
  const livres = unidades.filter((u) => u.status !== 'vendido');
  const disponiveis = unidades.filter((u) => u.status === 'disponivel').length;
  const status = disponiveis ? 'disponivel' : livres.length ? 'reservado' : 'vendido';
  const valores = livres.map((u) => u.valor).filter((v) => typeof v === 'number');
  const preco = valores.length ? `a partir de ${reais(Math.min(...valores))}` : livres.length ? reais(livres[0].valor) : 'Andar vendido';
  ANDARES[andar] = {
    andar,
    tipologia,
    status,
    preco,
    resumo: `${plural(unidades.length, 'unidade', 'unidades')} · ${plural(disponiveis, 'disponível', 'disponíveis')}`,
    precoCard: preco,
    unidades,
  };
}

export const ordinal = (n) => `${n}º`;
