# Roadmap — Armas Despertadas (Awakened Weapons)

Mod de magia e feitiçaria para Minecraft Bedrock (versão alvo do servidor: 1.27.0.22).

Este arquivo é a memória viva do projeto. Toda ideia nova entra aqui antes de virar código.
Regra de ouro: **não avançar de fase sem a anterior ter passado no GitHub Actions (GameTests) e, quando for visual, conferido no celular.**

---

## Regras do projeto

1. Manter os GameTests atuais: nunca remover nem afrouxar testes para "fazer passar".
2. Se algo não for implementável de forma confiável no Bedrock 1.27, o relatório deve dizer claramente — sem fingir.
3. Nada de duplicar item raro em massa ou dano infinito. Cada magia/runa tem teto claro.
4. Não copiar arte de terceiros. Pixel art sempre original.
5. Nomes exibidos no jogo: normais/coerentes (sem nomes esquisitos). Lore em PT-BR.
6. Visual (HUD, animação de modelo, dungeon, chefe) não é testável no GitHub Actions (BDS não tem tela) — precisa de teste manual no celular.
7. Cada fase entra com ZIP próprio (`AwakenedWeapons.zip`) e é validada no repositório `Adan` do GitHub Actions antes da próxima.

---

## Status atual

- [x] **Fase 1** — Base do mod (encantamentos combinados, receitas iniciais).
- [ ] **Fase 2** — Correções, corrente Avaritia, Runas, Tridente, 62 GameTests.
      Status: ZIP entregue pelo Claude; validação no GitHub Actions em andamento.
- [ ] **Fase 3** — Mana, HUD em pixel art, Mesa Rúnica unificada, Ritual com pilares.
- [ ] **Fase 4** — Villager Especial, Dungeon 1, Chefe, Animação de morte, Chave/Baú, Livro antigo.
- [ ] **Fase 5** — Bancada Especial (corrente do Cristal de Mana), mais Runas, magias de Elytra/Escudo.
- [ ] **Fase 6** — Mais Dungeons, Chefe final (Ser Maligno), Grimório, Reputação, pós-game.

---

## Fase 2 — Correções + corrente Avaritia + Runas

- Corrente de Núcleos (Lasca Rúnica → Núcleo Fraturado → Núcleo Estável → Núcleo Rúnico → Núcleo Lendário → Mesa de Trabalho Rúnica).
- Runas do Tridente: Runa de Impulsão e Runa de Canalização (dois itens separados; alternam o modo do tridente; não são consumidas; não são magia permanente).
- Runas de Equipamento (Chama, Vitalidade, Celeridade): implantadas pela Mesa, 1 por item, consomem ao aplicar.
- Espinhos com sangramento/corrosão (sangue, ossudos, Enderman fraco, Slime forte, neutros).
- Mecânicas de combate: Combo, Backstab, Reflexo Perfeito, Segundo Fôlego, Bônus de Conjunto.
- Arco com Tiro Múltiplo (3 flechas a 70%), Lança do mod (alcance 4, ignora 20% armadura).
- Correção de difficulty no BDS (normal) e espaçamento de 12 ticks nos testes.
- 62 GameTests preservados.

---

## Fase 3 — Mana, HUD, Mesa Rúnica unificada, Ritual

- [ ] **Mana como recurso do jogador**: dynamicProperty, começa em 0, máximo 100, sobe minerando/matando/ritual/consumindo Cristal de Mana.
- [ ] **Cristal de Mana** consumível (+25 de mana por cristal; ajustável).
- [ ] **HUD em pixel art — duas linhas horizontais separadas**:
      - Linha 1 (vida): moldura dourada + coração + barra vermelha segmentada + valor.
      - Linha 2 (mana): moldura + ícone azul + barra azul segmentada + valor.
      - Exibição via placar lateral (scoreboard) com 2 linhas; fallback Unicode se glifo falhar; arte original.
- [ ] **Mesa Rúnica (bloco único)** — fusão de Mesa de Feitiçaria + Mesa de Trabalho Rúnica (Bigorna Especial removida):
      1) Aplica magia do livro ao item via ritual.
      2) Implanta Runa de Equipamento direto no equipamento.
      3) Fabrica itens especiais (Runa de Impulsão, Runa de Canalização, Livros, Arma Lendária).
- [ ] **Ritual com pilares e recitação**:
      - Mesa Rúnica no centro + 4 pilares em cruz.
      - Item na Mesa; livros nos pilares; recitar cada magia interagindo com o pilar (1 interação por pilar); depois de todos, ritual dispara (partículas, som, raio, partículas no item).
      - Livros consumidos no processo.

---

## Fase 4 — Villager Especial, Dungeon 1, Chefe, Livro Antigo

- [ ] **Lore**: ser maligno prometeu poder a guerreiros antigos em troca da humanidade; antes de caírem deixaram escrituras em livros antigos guardados em dungeons; descendentes dos que recusaram preservaram a língua antiga.
- [ ] **Villager Especial (Cartógrafo Rúnico)** em vila vanilla:
      - Traduz/explica como recitar as magias dos livros antigos (não escreve magia nova).
      - Vende "Mapa Rúnico" que mostra coordenadas da dungeon no chat.
- [ ] **Dungeon 1** (primeiro modelo para validar o pipeline):
      - Estrutura construída por script em coordenadas fixas (mais confiável que .mcstructure no BDS).
      - 2-3 mobs customizados com tema do chefe.
      - Chefe no final (modelo vanilla retexturizado na 1ª versão).
      - Baú trancado (bloco novo "Baú Rúnico") + chave dropada pelo chefe.
      - Chave consumida ao abrir o baú.
      - Dentro do baú: Livro Antigo (em língua antiga) + Cristal de Mana (primeiro do jogo).
- [ ] **Cena de morte do chefe** (por script):
      - Intercepta golpe final, cancela morte normal, dispara animação de ossos + partículas temáticas + som + raio + título na tela + chave no chão.
      - Duração ~2-4s antes de remover o corpo.
      - Tema visual por chefe (fogo, gelo, lich, sombra, raio, guerreiro).

---

## Fase 5 — Bancada Especial, mais Runas e Magias

- [ ] **Bancada Especial** (bloco novo separado):
      - Corrente do Cristal de Mana (minério base → minério especial → essência → Cristal de Mana).
- [ ] **Mais Runas de Equipamento** (além de Chama, Vitalidade, Celeridade).
- [ ] **Magias para Elytra** (Voo Rápido, Fôlego de Voo, Asas de Fogo, Impulso de Mana).
- [ ] **Magias para Escudo** (Deflexão Mágica), Arco/Besta (Flecha Explosiva, Congelante, Perseguidora), Tridente (Corrente de Relâmpagos, Tsunami).
- [ ] **Personalização visual da Elytra** (textura própria, teste manual no celular).

---

## Fase 6 — Endgame

- [ ] **Mais dungeons** (Fogo, Gelo, Sombra, Lich, Raio), cada uma com tema, mobs, chefe, animação de morte e magia própria.
- [ ] **Chefe final: o Ser Maligno** (reunir todas as magias antigas para enfrentá-lo).
- [ ] **Grimório do jogador** (item que mostra as magias aprendidas e como recitar).
- [ ] **Missões e reputação** com o Villager Especial.
- [ ] **Níveis de magia** (I → II → III).
- [ ] **Modo "New Game+"** (recomeçar mantendo parte das magias).
- [ ] **Boss opcional do mod** (Guardião do Encantamento) se ainda fizer sentido.

---

## Backlog (ideias soltas para avaliar depois)

- Telinha (UI) na Mesa Rúnica para escolher magia/ver status.
- Mais runas temáticas (Vampirismo, Execução, Ricochete, Ímã de Itens, Salto Duplo, Visão Noturna).
- Efeitos sonoros e trilha própria para o ritual.
- Sistema de conquistas/avanços do mod.
- Comandos de admin para resetar mana/progresso.
- Compatibilidade com outros addons (documentar limitações).

---

## Histórico de entregas

- Fase 1: base entregue e validada.
- Fase 2: ZIP entregue pelo Claude; aguardando validação no GitHub Actions (62 GameTests).
- Fase 3 em diante: planejadas neste documento.
