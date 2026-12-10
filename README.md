# Siteswap Simulator

Simulador de siteswap em JavaScript puro, sem dependências. É o motor do guia aberto **[Siteswap na prática](https://guias.malabarizese.com/siteswap/)**, do [Malabarize-se](https://www.youtube.com/malabarismo).

Ele valida e anima siteswap:

- **assíncrono**: `3`, `531`, `97531`
- **síncrono**: `(4,4)`, `(6x,4)*`, `(6x,4)(4,6x)`
- **multiplex**: `[43]23`, `24[54]`, `([44x],2)*`
- **misto** (síncrono e assíncrono no mesmo padrão): `51(4,2)`, `44(4,4)`, `33(3,3)!`

A notação segue as convenções do [Juggling Lab](https://jugglinglab.org): `x` cruza, `*` repete espelhado, `!` tira o tempo vazio depois de um par síncrono, `R`/`L` escolhem a mão do próximo lançamento solto.

## Arquivos

| Arquivo | O que é |
|---|---|
| `engine.js` | Motor: leitura da notação, validação, contagem de bolas e simulação das trajetórias. Funciona no navegador (`window.Siteswap`) e no Node (`require`). |
| `index.html` | Página do guia com o simulador, o diagrama de escada e a biblioteca de 205 padrões. Abra direto no navegador. |
| `gen.js` | Gera a biblioteca: enumera candidatos, descarta inválidos e repetições por rotação ou espelho, e escolhe por dificuldade. Saída em `patterns.json`. |
| `test.js` | Testes do motor: padrões que devem passar e que devem falhar, conferindo a contagem de bolas pela simulação. |

## Uso

```js
const S = require('./engine.js');
const a = S.analyze('(6x,4)*');
// { ok: true, balls: 5, period: 4, kinds: { async: false, sync: true, multi: false }, ... }

const sim = new S.Sim(a);
sim.step(10);                 // avança até o tempo 10
sim.balls.map(b => sim.ball(b, 10)); // posição {x, y} de cada bola
```

```sh
node test.js         # roda os testes
node gen.js          # gera patterns.json
```

## Como a validação funciona

Em cada tempo, cada mão precisa lançar exatamente as bolas que chegam nela. O motor desenrola o padrão (incluindo o espelho do `*` e a troca de mão dos lançamentos soltos depois de um par) até o ciclo fechar, e confere essa regra em cada tempo e mão. Os erros dizem o tempo e a mão do problema, em 7 idiomas: `Siteswap.setLang('en')` (pt, en, es, fr, de, ja, zh; o padrão é pt). A página em `index.html` está em português; as versões traduzidas estão no ar em [guias.malabarizese.com/siteswap](https://guias.malabarizese.com/siteswap/).

## Licença

MIT. Use, modifique e ensine com ele.
