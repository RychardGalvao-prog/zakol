# Zakol: documento de design (SDD)

Versão 2, de 2026-12-05. Substitui a versão de 2026-12-04, e o plano `docs/superpowers/plans/2026-12-04-zakol-leva-1.md` fica obsoleto: um plano novo será escrito a partir deste documento.

Marcações:
- **[dono]**: o dono decidiu assim na conversa.
- **[proposta]**: o agente propôs e o dono aprovou.
- **[builder]**: o agente decidiu ao escrever, e o dono pode corrigir ao ler.

---

## 1. Intenção

O Zakol é o app pessoal do Rychard para **ter mais controle da vida**: horários, dinheiro e, depois, estudos. Ele nasce de três momentos do dia que o próprio dono descreveu **[dono]**:

1. **Plano da manhã** (entre 5:30 e 6:40): abrir o app e ver o dia inteiro, quanto dá para gastar hoje e o que vem a seguir.
2. **Anotação na hora**: registrar um gasto em poucos toques, até dentro do ônibus.
3. **Resumo de domingo**: ver como foi a semana e ajustar.

O dono tem 18 anos, é aprendiz na Vale (salário líquido de cerca de R$ 888,42, creditado no primeiro dia útil), estuda na UFMA à noite, faz freela pela Capital Tecnologia e namora a Helins. O grande objetivo financeiro é **a casa própria, construída junto com a Helins**, num prazo de 5 anos ou mais. Hoje ele se cansa quando não tem rotina, procrastina por falta de organização e quer reduzir as 5 a 6 horas diárias de celular.

### Quem usa
- **Primeira versão:** o Rychard e a Helins, cada um com login próprio **[dono]**.
- **Logo depois:** outras pessoas. Por isso, desde o primeiro dia, nada é fixo no código: potes, categorias, rotina e metas são dados de cada usuário **[dono]**.

### Sucesso
- Ele abre o Zakol toda manhã e sabe o que fazer e quanto pode gastar.
- O dinheiro do ciclo tem destino antes de ser gasto, e o "pague-se primeiro" acontece no dia do salário.
- A casa sobe tijolo por tijolo, com aportes dos dois.

### Anti-objetivos (seria fracasso mesmo funcionando)
- Visual com cara de IA ou de template: degradê, azul de startup, neon, vidro fosco, cards iguais com sombra cinza, emoji como ícone.
- Anotar um gasto levar mais de 10 segundos.
- A Helins ver qualquer dado privado do Rychard, ou o contrário.
- Bloquear o dono quando ele estoura um limite: o app avisa e ajuda, mas não impede.

---

## 2. Abordagens consideradas

| Decisão | Opções | Escolha |
|---|---|---|
| Como dividir o trabalho | 1) SDD geral + um módulo detalhado por vez; 2) tudo detalhado antes de construir; 3) só Dinheiro como app separado | **1 [dono]**. Entrega valor cedo, e o esqueleto modular recebe os outros módulos sem retrabalho. A opção 2 trava nas partes ainda abertas; a 3 gera retrabalho na integração. |
| Internet | A) tudo funciona offline; B) online, com anotação offline; C) só online | **C [dono]**, com o offline previsto para uma versão futura. A arquitetura mantém isso possível (seção 4). |
| Escopo da primeira versão | A) Dinheiro + Rotina; B) só Dinheiro | **A [dono]**. A tela Hoje gira em torno do relógio do dia, e ele depende dos blocos de rotina. |
| Helins | A) entra já, com login e espaço compartilhado; B) o app nasce preparado e ela entra depois | **A [dono]**. A casa é o objetivo dos dois. |
| Visual | Caderno de contas; Pátio; Azulejo; Bumba-boi; Placar; Missões; Ponteiro | **Ponteiro [dono]**, aprovado no protótipo clicável. O Caderno de contas foi descartado por repetir um visual típico de IA. |

---

## 3. Escopo

### Primeira versão (leva 1)
1. Conta, login e espaço "Nós dois" (seção 6).
2. **Dinheiro** completo (seção 7).
3. **Rotina** com o relógio do dia (seção 8).
4. **Nós dois**: casa conjunta, caixinha do rolê, gastos divididos, ajuda numa compra, datas especiais e recado no tijolo (seção 9).
5. Tela **Hoje**, **resumo de domingo** e **atalhos no ícone** (seção 10).
6. Extras aprovados **[dono]**: preço em horas de trabalho, casa em tijolos, simulador de efetivação, resumo de domingo em cartões, atalhos no ícone, caixinha do rolê, datas que pedem dinheiro, recado no tijolo.

### Versões futuras (ordem sugerida, sem compromisso)
- **Leva 2, Estudos:**
  - Frentes por tipo:
    - **faculdade:** disciplinas do período, provas, trabalhos e seminários com data e "minha parte";
    - **curso:** capítulos e uma fila em ordem, como Lógica → Java → Spring Boot;
    - **concurso:** edital, matérias, tópicos e % de acerto, quando houver plano.
  - Sessões de estudo, revisão espaçada (1, 7 e 30 dias) e "parado há N dias".
  - Integração com o relógio e com a tela Hoje.
  - **Foco sem celular:** cronômetro de estudo que só conta enquanto o app está aberto.
  - **Plano B da tarde:** quando um bloco é perdido, o app sugere como reorganizar o resto do dia.
- **Depois:**
  - Uso e captura:
    - funcionamento offline;
    - anotar por voz;
    - notificações no celular;
    - importar extrato (Santander).
  - Dinheiro:
    - lista de desejos de 72 horas;
    - resumo semanal escrito pelo Claude, que exige chave de API e tem custo.
  - Nós dois:
    - horário livre em comum entre o casal;
    - acertar pelo Pix (copiar o valor);
    - marcos da casa (10%, 25%, 50%).
  - Abertura e expansão:
    - cadastro aberto para outras pessoas, com boas-vindas guiadas;
    - módulo de concurso.

---

## 4. Arquitetura

### Pilha **[proposta]**
React, TypeScript estrito, Vite, Tailwind CSS (com os tokens da seção 11), React Router, TanStack Query (cache e estado do servidor), Supabase (Postgres, Auth e RLS), Zod, date-fns e date-fns-tz, Motion, Phosphor Icons, vite-plugin-pwa, Vitest, Testing Library, Playwright e Vercel.

### Camadas
```
src/
  domain/      funções puras: ciclo, dias úteis, resumo do dinheiro, fatura, parcelas,
               divisão, horas de trabalho, simulador, tijolos. Sem React e sem Supabase.
  data/        cliente Supabase e um repositório por módulo (dinheiro, rotina, nos-dois,
               conta). As telas só falam com os repositórios.
  features/    uma pasta por módulo (hoje, dinheiro, rotina, nos-dois, ajustes, auth,
               resumo), cada uma com telas, hooks e testes.
  ui/          tokens, componentes de base e o relógio.
  app/         rotas, casca, navegação e registro de módulos.
```

- **Modular:** cada módulo se registra em `app/modulos.ts` com rotas, item de navegação e o que entrega para a tela Hoje. O usuário liga e desliga módulos em Ajustes. Na leva 1, Dinheiro, Rotina e Nós dois vêm ligados.
- **Pronto para offline no futuro:** como a regra de negócio fica em `domain` e o acesso a dados em `data`, ligar o offline depois significa trocar só a camada `data`.
- **PWA:** manifesto, ícones e service worker mínimo, que guarda apenas a casca, para o app ser instalável e ter atalhos no ícone. Os dados não ficam em cache offline.
- **Ids** gerados no cliente (`crypto.randomUUID()`) quando o formulário abre. Um toque duplo em Salvar faz `upsert` do mesmo id e grava um registro só.

---

## 5. Regras gerais

- Dinheiro em **centavos inteiros**. Exibição em `R$ 1.234,56`.
- Datas `YYYY-MM-DD` no fuso **America/Fortaleza**, e "hoje" vem de `hojeEmFortaleza(agora)`. Um registro às 23:30 em São Luís cai no dia local.
- Interface em português do Brasil, segunda pessoa, frases curtas, sem exclamação e sem travessão.
- **Editar tudo:** todo registro criado pelo usuário pode ser editado e apagado. Apagar é lógico (`deleted_at`) e mostra "Desfazer" por 5 segundos **[dono]**.
- **Leitura de valor:** o teclado da folha de gasto é de banco, e digitar 1250 vira R$ 12,50. Em campos de texto livre, `lerCentavos` aceita `12,50`, `12,5`, `12`, `1.234,5` e `R$ 12,50`, e recusa vazio, zero, negativo, texto e mais de duas casas decimais, com a mensagem "Digite um valor maior que zero, como 12,50".

---

## 6. Conta, espaços e privacidade

- Login com e-mail e senha pelo Supabase Auth. O **cadastro público fica desligado** **[proposta]**. O dono cria as contas (a dele, a da Helins e uma de teste) no painel do Supabase.
- **Perfil:** nome, módulos ligados, tema (sistema, claro ou escuro) e dados de trabalho (salário de referência e horas de trabalho no mês).
- **Espaço:** um grupo de pessoas que compartilham dados. A leva 1 tem um tipo, **"Nós dois"**, com exatamente 2 membros.
  - Para convidar, o dono gera um código de convite de uso único, válido por 7 dias **[builder]**, e a Helins digita esse código em Ajustes.
  - Sair do espaço não apaga os dados compartilhados. Eles ficam visíveis para quem continuar no espaço **[builder]**.
- **Privacidade (regra de ouro):**
  - Toda linha privada tem `user_id` e só é visível para quem é dono dela.
  - Toda linha compartilhada tem `espaco_id` e só é visível para os membros daquele espaço.
  - Nenhuma tela mostra dados privados de outra pessoa. A RLS garante isso no banco, e testes provam.
- **Trocar de conta no mesmo aparelho:** o cache do TanStack Query é limpo no logout, e nenhum dado da conta anterior aparece.

---

## 7. Dinheiro

### 7.1 Ciclo
- O ciclo vai do **primeiro dia útil do mês** até a véspera do primeiro dia útil do mês seguinte **[dono]**.
- **Dia útil:** de segunda a sexta, sem feriados bancários nacionais **[builder]**:
  - fixos: 1/1, 21/4, 1/5, 7/9, 12/10, 2/11, 15/11, 20/11, 25/12;
  - móveis, calculados pela Páscoa: Carnaval (segunda e terça), Sexta-feira Santa e Corpus Christi.
- O usuário pode **ajustar à mão** o início de um ciclo específico, para quando o salário cair em outro dia **[proposta]**.
- Exemplo: em janeiro de 2027, o dia 1 é feriado e cai numa sexta, então o ciclo começa em segunda, 4/1.

### 7.2 Entradas
- **Salário:** entrada recorrente, com valor de referência editável. Quando o ciclo abre, o app cria a entrada prevista e pede para confirmar o valor real.
- **Outras entradas fixas:** recorrentes, com dia do mês.
- **Entradas avulsas** (por exemplo, freela da Capital): no registro, o app pergunta como dividir e sugere a **regra de divisão** do usuário (por exemplo, 30% para a casa, 10% para a reserva e o resto para os potes) **[proposta]**.
- **Ajuda recebida** (seção 9.4).

### 7.3 Distribuição (orçamento base zero)
Quando o ciclo abre, a tela **"Distribuir"** mostra, em ordem:
1. **Pague-se primeiro:** os aportes planejados para a **casa** (meta conjunta), o **investimento** (% do salário) e a **reserva de emergência**.
2. **Contas fixas** do ciclo, já reservadas.
3. **Parcelas de cartão** que vencem neste ciclo, já reservadas.
4. **Potes:** o resto é repartido entre potes com limite (por exemplo: mercado, transporte, lazer, Caixinha do rolê, presentes).
5. **"Sem destino":** precisa chegar a R$ 0,00. O app mostra quanto falta distribuir, mas não obriga.

**Como o dinheiro se move (regras de conta, [builder]):**
- **Dinheiro do ciclo** = entradas do ciclo (o salário conta pelo valor previsto até ser confirmado, e depois pelo confirmado) + o que sobrou do ciclo anterior (seção 7.11).
- **Sem destino** = dinheiro do ciclo − aportes planejados − contas fixas − parcelas do ciclo − soma dos limites dos potes.
- **Pague-se primeiro:** cada linha (casa, investimento, reserva) é um valor planejado, guardado em `planos_ciclo`. Ele só vira aporte de verdade quando o usuário toca em "Separar agora". Enquanto isso, a linha aparece como pendente na Hoje.
- **Contas fixas não ficam em pote.** Elas têm a reserva própria do passo 2. Quando o usuário marca uma como paga, o app gera um gasto com `origem = fixa`, que baixa essa reserva e não mexe em nenhum pote nem no valor de hoje. Se o valor pago for diferente do previsto, a diferença entra ou sai do Sem destino.
- **Parcelas** funcionam do mesmo jeito: têm reserva própria no ciclo do vencimento, não mexem em pote e não afetam o valor de hoje.
- **Entrada avulsa no meio do ciclo:** a regra de divisão cria na hora os aportes da parte para a casa e a reserva. O restante entra no Sem destino, e o usuário decide se distribui para algum pote. Só nesse momento o limite e o valor de hoje mudam.
- **Mover dinheiro entre potes** muda o limite daquele ciclo nos dois potes. Se um deles for do dia a dia, `D` muda e o valor de hoje é recalculado.

Detalhes:
- **Primeiro uso:** o app sugere potes iniciais pela regra 50/30/20, todos editáveis **[proposta]**. Nada fica fixo no código: os potes sugeridos são dados criados no onboarding.
- **Tipos de pote:** cada pote tem nome, limite no ciclo, cor (dentro da paleta), ícone Phosphor e a marcação **"do dia a dia"**. Só os potes do dia a dia entram no cálculo de hoje.
- **Mover dinheiro:** é possível transferir entre potes a qualquer momento. Esse é o caminho sugerido quando um pote estoura.

### 7.4 "Hoje dá pra gastar"
Com `D` = soma dos limites dos potes "do dia a dia" no ciclo:
- `gastoAntes` = gastos desses potes no ciclo, antes de hoje;
- `gastoHoje` = gastos desses potes hoje;
- `diasRestantes` = dias de hoje até o fim do ciclo, contando hoje;
- `hojeDisponivel = floor((D − gastoAntes) / diasRestantes) − gastoHoje`;
- `sobraCiclo = D − gastoAntes − gastoHoje`.

Se o valor for negativo, o centro do relógio mostra "estourou R$ X" na cor de alerta.

Cenário de referência:
- `D` = R$ 300,00, faltam 10 dias e já foram gastos R$ 10,00 hoje;
- resultado: **R$ 20,00** para hoje e R$ 290,00 de sobra no ciclo.

### 7.5 Gastos
- **Campos:** valor, pote, forma de pagamento (Pix, débito, dinheiro ou um cartão cadastrado), data (padrão hoje), nota opcional (até 140 caracteres) e "dividir com a Helins" (seção 9.3).
- **Débito, Pix ou dinheiro:** desconta do pote na data do gasto.
- **Crédito à vista:** desconta do pote **na hora da compra** **[dono]** e entra na fatura do cartão.
- **Crédito parcelado (2x ou mais):** o gasto gera N parcelas, e cada uma guarda **só a data de vencimento da fatura em que cai**. O ciclo é calculado na hora a partir dessa data, porque ciclos futuros ainda não existem.
  - Cada parcela entra no passo 3 da distribuição do ciclo em que vence. Ela não desconta do pote nem do valor de hoje **[builder]**.
  - Assim, uma compra grande não zera nenhum pote, e cada mês mostra o compromisso real.
  - O pote escolhido na compra serve só para o histórico, e a regra vale de propósito. Já o crédito à vista desconta do pote na compra **[dono]**, porque é gasto do dia a dia.

### 7.6 Cartões e fatura
- **Cartão:** nome, dia de fechamento, dia de vencimento e limite opcional. Vale para vários cartões **[dono]**.
- **Fatura:** compras e parcelas entre dois fechamentos. A tela mostra o total, as datas de fechamento e vencimento e a lista de itens. Para marcar a fatura como paga, basta um toque.
- A fatura não desconta do pote de novo, porque o gasto já foi contado na compra. Ela serve para não ser pego de surpresa no vencimento.

### 7.7 Contas fixas
- **Campos:** nome, valor, dia de vencimento e pote.
- Elas aparecem a cada ciclo como "a pagar". Marcar como paga gera o gasto correspondente, com o valor editável.
- A Hoje e a tela Dinheiro avisam o que vence nos próximos 3 dias.

### 7.8 Investimento e reserva
- **Investimento:**
  - meta em % do salário;
  - cada aporte tem valor, destino em texto livre (por exemplo, "Tesouro Selic") e data;
  - total guardado por destino, sem cotação nem rendimento.
- **Reserva de emergência:**
  - começa do zero **[dono]**;
  - meta = N meses (padrão 6) × custo mensal, onde custo mensal = soma dos limites dos potes + contas fixas;
  - barra de progresso e aportes.

### 7.9 Preço em horas de trabalho [dono]
- `valorHora = salárioReferência / horasTrabalhoMês`. As horas ficam no perfil e o usuário edita.
- Todo gasto mostra, discretamente, "custou 1h20 do seu trabalho" no formulário (enquanto digita) e no detalhe.
- Arredonda para múltiplos de 5 minutos.

### 7.10 Simulador de efetivação [dono]
- Cada pessoa configura no perfil o **aporte para a casa em % do salário** **[builder]**.
- Na tela da casa, uma seção "E se..." recebe um salário hipotético (por exemplo, R$ 2.100 ou R$ 3.400). Ele substitui só o salário de quem está usando o simulador.
- O app aplica a mesma % e mostra em quantos meses a meta seria atingida em cada cenário.
- **Ritmo atual** = média dos aportes dos dois nos últimos 3 ciclos. Se houver menos histórico, usa a soma das % planejadas dos dois.
- O valor de referência pode ser salvo como cenário.

### 7.11 Fim do ciclo
- Na virada, o app fecha o ciclo e mostra um resumo curto: quanto sobrou ou estourou em cada pote.
- **Sobras [dono]:** cada pote tem a chave **"acumula"**.
  - Ligada: a sobra fica no pote e soma ao limite do ciclo seguinte. É o padrão para potes de objetivo, como Presentes ou Viagem.
  - Desligada: a sobra volta para o Sem destino do ciclo seguinte. É o padrão para os potes do dia a dia.
- **Estouros [dono]:** o valor que passou do limite é cobrado do ciclo seguinte. Ele aparece como a primeira linha da distribuição ("Estouro do ciclo anterior") e sai do Sem destino antes de tudo.
- Esses valores entram no "Dinheiro do ciclo" da seção 7.3 (sobras que voltam somam e estouros subtraem). O pote com "acumula" ligado leva a própria sobra junto.

---

## 8. Rotina

- **Modelo de semana:** blocos por dia da semana. Cada bloco tem início, fim, nome, tipo (compromisso, deslocamento, treino, estudo, livre, a dois) e local opcional.
- Pode haver vários modelos, como "Dia de aula" e "Férias", e cada dia da semana usa um deles.
- **Onboarding:** o usuário monta os próprios blocos. O app oferece um modelo de exemplo editável, sem dados de ninguém fixos no código. Para o dono, um script de seed **de desenvolvimento** cria a rotina do resumo dele.
- **O dia de hoje:** nasce do modelo, mas permite exceções só para hoje: pular, mover ou acrescentar um bloco.
- Cada bloco pode ser marcado como **cumprido**. Blocos passados e não marcados aparecem como "não marcado", nunca como "falhou".
- **Tempo de celular:** no resumo de domingo, o usuário digita as horas de tela da semana, tiradas do Bem-estar digital do celular. O app mostra a evolução semana a semana **[dono]**.

### O relógio (componente central)
- Círculo de 24 horas com a meia-noite no topo, marcas a cada hora e rótulos 0h, 6h, 12h e 18h.
- Cada bloco do dia é um arco colorido pelo tipo. Blocos já passados ficam com 45% de opacidade.
- Um ponteiro (ponto com contorno laranja) mostra a hora atual e anda sozinho a cada minuto.
- Gastos de hoje aparecem como pontinhos laranja no lado de dentro do anel, na hora em que aconteceram.
- Tocar num arco mostra o nome e o horário do bloco no centro por cerca de 2 segundos; depois o centro volta a mostrar o valor de hoje.
- **Acessibilidade:** cada arco é focável pelo teclado e tem rótulo. Abaixo do relógio, uma lista textual dos blocos de hoje dá o mesmo conteúdo para leitor de tela.

---

## 9. Nós dois

Esta seção só aparece quando o usuário pertence a um espaço. Tudo o que está nela é visível para os dois membros, e mais nada.

### 9.1 Casa conjunta e tijolos
- A meta tem valor total e prazo desejado, os dois editáveis.
- Cada aporte tem quem fez, valor, data e um **recado** opcional de até 80 caracteres, que o outro vê **[dono]**.
- **Desenho da casa:** a casa é desenhada em tijolos. A cada R$ X aportados (padrão: meta ÷ 400, o que dá 400 tijolos) **[builder]**, um tijolo aparece na cor de quem aportou. A construção segue a ordem fundação, paredes, telhado e acabamento.
- A tela mostra o total, a % e quanto falta. Mostra também "no ritmo atual, vocês chegam em mês/ano" e o simulador da seção 7.10.
- O aporte para a casa feito pelo Rychard é uma saída do ciclo dele (pague-se primeiro). O mesmo vale para a Helins, no ciclo dela.

### 9.2 Caixinha do rolê
- Pote compartilhado. Cada um registra contribuições, e os gastos dos rolês saem dele.
- A caixinha mostra o saldo, quem colocou quanto no mês e os últimos gastos.
- **Lado privado [builder]:** cada pessoa tem um pote privado "Caixinha do rolê", que não é do dia a dia. Contribuir gera um gasto nesse pote com `origem = caixinha`, e o valor de hoje não muda.
- **Gasto do rolê:** fica só em `caixinha_movimentos` e não vira gasto privado de ninguém. Se foi pago no cartão de alguém, o app também cria um item na fatura daquele cartão, com `origem = caixinha`. Esse item não desconta de pote, porque o dinheiro já saiu do pote na contribuição.

### 9.3 Gastos divididos e saldo
- Um gasto pode ser marcado como dividido: meio a meio, por valor ou por porcentagem, e cada um paga a sua parte.
- No pote privado de quem pagou, desconta só a parte dele **[builder]**. A parte do outro vira "a receber". Se o gasto foi no cartão, a fatura mostra o valor total.
- **Quem não pagou** vê o item em "a pagar". A parte dele só entra no orçamento quando ele acerta **[builder]**.
- **Saldo do casal:** "Helins te deve R$ X" ou "você deve R$ X". O botão "Acertar" registra o acerto e zera o saldo. Do lado de quem paga, o acerto gera um gasto num pote escolhido. Do lado de quem recebe, gera uma entrada que vai para o Sem destino.

### 9.4 Ajuda numa compra
- Uma compra privada, como o computador, pode ser marcada como "aceita ajuda". Ela passa a aparecer para o outro membro com nome, valor total e quanto já foi coberto, sem mostrar o resto das finanças.
- Quando o outro registra uma ajuda, ela vira um **gasto** num pote escolhido por quem ajuda e uma **entrada** para quem recebe. A entrada vai para o Sem destino e fica vinculada à compra **[builder]**.
- **O que o outro vê:** só o nome da compra, o valor total e a soma das ajudas. As parcelas e os pagamentos de quem comprou continuam privados. A barra mostra "ajudas: R$ X de R$ Y" para os dois. Só o dono da compra vê, além disso, quanto ele mesmo já pagou.

### 9.5 Datas que pedem dinheiro [dono]
- **A data é compartilhada:** nome e dia (aniversário de namoro, aniversários, Natal) ficam visíveis para os dois.
- **O plano é privado [builder]:** valor planejado, pote e quanto já foi guardado ficam numa tabela privada, `planos_data`, ligada à data. Cada um pode ter o próprio plano para a mesma data, e o outro nunca vê. Assim, a surpresa continua surpresa.
- O app calcula quanto guardar por semana até a data e cria um pote de destino privado.
- A data aparece na Hoje 21 dias antes **[builder]**.

---

## 10. Telas

Navegação inferior no celular: **Hoje**, **Dinheiro**, **Rotina** e **Nós dois**, com Ajustes no topo da Hoje. No computador (a partir de 1024 px), a navegação vira uma coluna lateral.

| Rota | Tela |
|---|---|
| `/entrar` | e-mail, senha e Entrar. Erro: "E-mail ou senha incorretos". |
| `/comecar` | Onboarding em passos curtos: nome, salário e horas de trabalho, potes sugeridos, contas fixas, cartões, meta da reserva, rotina, convite do Nós dois (opcional). |
| `/` | **Hoje** (abaixo). |
| `/gasto/novo` e `/gasto/:id` | Folha de gasto, que abre por cima da tela atual. |
| `/dinheiro` | Resumo do ciclo, potes, contas a vencer e faturas. Subrotas: `/dinheiro/distribuir`, `/dinheiro/potes/:id`, `/dinheiro/cartoes/:id`, `/dinheiro/fixas`, `/dinheiro/entradas`, `/dinheiro/investimento`, `/dinheiro/reserva`, `/dinheiro/historico`. |
| `/rotina` | Modelos da semana e edição de blocos. `/rotina/hoje` mostra as exceções de hoje. |
| `/nos-dois` | Casa (tijolos, recados, simulador), caixinha, saldo do casal, ajudas e datas. |
| `/resumo` | Resumo de domingo em cartões. |
| `/ajustes` | Perfil, trabalho, módulos ligados, tema, regra de divisão, espaço (convite e sair), backup (JSON e CSV) e sair. |

### Hoje (seguir o protótipo aprovado)
- **Topo:** data por extenso e hora; saudação conforme a hora ("Boa tarde, Rychard.").
- **Relógio** (seção 8). No centro: "dá pra gastar hoje", o valor e "faltam N dias no ciclo".
- **Frase do próximo bloco:** "Agora: SENAI. Daqui a 50 min, academia."
- **Chips:** "Sobram R$ X" (abre Dinheiro), "Casa N%" (abre Nós dois) e "N a vencer" (contas nos próximos 3 dias).
- **Cartão de data especial**, quando faltam até 21 dias.
- **Lista "Gastos de hoje"** e o botão **Anotar gasto**, fixo acima da navegação.

### Folha de gasto (seguir o protótipo)
- O valor grande aparece no topo, com o teclado de banco (`1 2 3 / 4 5 6 / 7 8 9 / 00 0 ⌫`).
- Embaixo: chips de pote (os do dia a dia primeiro), chips de forma de pagamento, dividir, data e nota.
- Durante a digitação aparecem duas dicas: "Ainda vai sobrar R$ X pra hoje" (ou "Passa R$ X do limite de hoje") e "custou 1h20 do seu trabalho".
- Ao salvar:
  1. a folha fecha;
  2. o número do centro desce com uma animação de 420 ms;
  3. um ponto laranja aparece no relógio;
  4. o aviso "R$ X em Pote · Desfazer" fica 5 segundos na tela.
- Toque duplo em Salvar grava um gasto só.

### Resumo de domingo
- Cartões em sequência, que passam com um toque, nesta ordem:
  1. a semana em uma frase;
  2. gasto por pote em relação ao limite;
  3. blocos cumpridos;
  4. tempo de celular, digitado na hora, com a comparação com a semana anterior;
  5. tijolos da semana dos dois;
  6. o que vence na próxima semana.
- Fica disponível de domingo a terça. Depois, só pelo histórico.

### Atalhos no ícone
Pelo manifesto do PWA (`shortcuts`): "Anotar gasto" (`/gasto/novo`) e "Ver hoje" (`/`).

### Estados obrigatórios em toda tela
Carregando (esqueleto, não spinner), vazio (convite para agir), erro de rede ("Sem conexão. Tente de novo.", com botão) e sucesso.

---

## 11. Visual: Ponteiro [dono]

Referência viva: o protótipo aprovado em `.superpowers/brainstorm/944-1796515169/content/prototipo-ponteiro.html`.

### Cores
| token | escuro (padrão) | claro | uso |
|---|---|---|---|
| `--fundo` | `#0E3B3A` | `#E4ECEA` | página |
| `--sup` | `#134644` | `#F2F6F5` | folhas, cartões |
| `--sup2` | `#185250` | `#D7E3E0` | teclas, campos |
| `--linha` | `#24605D` | `#BFD0CC` | bordas de 1 px |
| `--texto` | `#EDE6D6` | `#0E3B3A` | texto principal, arcos de compromisso |
| `--texto2` | `#A9C2BC` | `#3F6461` | rótulos, apoio |
| `--acento` | `#FF8A3D` | `#FF8A3D` | botão principal, ponteiro, treino, gastos no relógio |
| `--acento-txt` | `#FF8A3D` | `#A84812` | texto em laranja |
| `--arco-b` | `#5E8C86` | `#7FA7A1` | blocos secundários (deslocamento, refeição) |
| `--trilho` | `#1E5250` | `#CBDAD7` | anel vazio do relógio |
| `--alerta` | `#FF9C8A` | `#A8321F` | estourou, erros |

- **Cores de pessoa no Nós dois:** Rychard `#FF8A3D` e Helins `#E8C547` (dourado). Cada usuário pode trocar a sua cor, dentro de uma lista fechada que mantém o contraste **[builder]**.
- O builder valida o contraste AA de todo par de texto e fundo e ajusta as tonalidades, mantendo a família de cor, se algum par falhar.
- O tema escuro é o padrão. O app segue o sistema e permite troca manual.

### Tipografia (empacotada com `@fontsource`, sem Google Fonts em produção)
- **Instrument Serif:** valor de hoje (64 px), títulos de tela (28 a 30 px), frase do próximo bloco (26 px) e números de destaque. Itálico para a ênfase em laranja dentro de frases.
- **Instrument Sans** (400, 500, 600, 700): todo o resto. Corpo 15 a 16 px, rótulo 13 px. Valores em lista usam `tabular-nums`.

### Formas e layout
- Espaçamento em base 4. Botões em pílula de 56 px de altura. Chips em pílula com toque mínimo de 44 px. Folhas com raio de 28 px no topo.
- Sem sombras difusas. A profundidade vem das camadas `--fundo`, `--sup` e `--sup2`.
- **Celular:** uma coluna de até 480 px.
- **Computador:** o relógio maior, à esquerda, e as listas à direita.
- Ícones Phosphor no peso regular, e fill no item ativo da navegação.

### Ícone e marca [dono]
- O original fornecido pelo dono está em `docs/marca/icone-original.png` (1254 px): Z osso sobre verde-petróleo, moedas laranja e um calendário verde-claro.
- Ícones do PWA derivados desse original **[builder]**:
  - **192, 512 e Apple Touch (180):** fundo petróleo de ponta a ponta, sem os cantos pretos do original (o sistema arredonda sozinho).
  - **Maskable de 512:** o mesmo, com o símbolo dentro da zona segura de 80%.
  - **Tamanhos pequenos (até 96 px) e favicon:** só o Z com as moedas, sem a palavra "zakol" nem o calendário, que ficam ilegíveis em tamanho pequeno.
  - A versão completa, com a palavra, aparece na tela de abertura e no login.

### Movimento (Motion)
- Duração de 160 ms em estados, 220 a 300 ms em folhas e telas, curva `cubic-bezier(.2,0,0,1)`.
- **Momentos com movimento:** o número de hoje desce ao salvar um gasto, o ponteiro anda, um tijolo novo encaixa na casa e as folhas sobem.
- Nada se mexe sozinho sem motivo. Com `prefers-reduced-motion`, só opacidade.

---

## 12. Dados (Supabase)

Todas as tabelas têm `id uuid`, `created_at`, `updated_at` e `deleted_at`.
- Tabelas privadas têm `user_id` (padrão `auth.uid()`).
- Tabelas compartilhadas têm `espaco_id`.
- RLS ligada em todas.

| tabela | escopo | conteúdo |
|---|---|---|
| `perfis` | privado | nome, tema, salário de referência, horas de trabalho no mês, módulos, cor, regra de divisão (jsonb) |
| `ciclos` | privado | início, fim, ajustado à mão |
| `entradas` | privado | valor, tipo (salário, fixa, avulsa, ajuda), data, descrição, `compra_id` opcional |
| `entradas_fixas` | privado | nome, valor, dia |
| `potes` | privado | nome, limite padrão, cor, ícone, do dia a dia, ordem, arquivado |
| `distribuicoes` | privado | ciclo, pote, valor (o limite do pote naquele ciclo) |
| `movimentos_pote` | privado | de, para, valor, data |
| `cartoes` | privado | nome, fechamento, vencimento, limite |
| `gastos` | privado | valor, pote, forma, cartão, data, nota, parcelas, aceita ajuda, origem (normal, fixa, caixinha, acerto, ajuda) |
| `parcelas` | privado | gasto, número, valor, data de vencimento da fatura |
| `faturas_pagas` | privado | cartão, mês de referência, data paga |
| `contas_fixas` | privado | nome, valor, dia, pote |
| `pagamentos_fixas` | privado | conta, ciclo, gasto gerado |
| `aportes` | privado | tipo (investimento, reserva), valor, destino, data |
| `planos_ciclo` | privado | ciclo, tipo (casa, investimento, reserva), valor planejado, aporte gerado |
| `planos_data` | privado | data especial, valor planejado, pote, guardado |
| `rotina_modelos` | privado | nome, dias da semana |
| `rotina_blocos` | privado | modelo, início, fim, nome, tipo, local |
| `rotina_dia` | privado | data, exceções (jsonb), blocos cumpridos |
| `tempo_tela` | privado | semana, minutos |
| `espacos` | compartilhado | nome, tipo |
| `membros` | compartilhado | espaço, usuário, cor |
| `convites` | compartilhado | espaço, código (hash), expira, usado |
| `metas_casa` | compartilhado | espaço, valor, prazo |
| `aportes_casa` | compartilhado | espaço, quem, valor, data, recado |
| `caixinha_movimentos` | compartilhado | espaço, quem, tipo (contribuição, gasto), valor, data, nota |
| `divisoes` | compartilhado | espaço, quem pagou, valor total, partes (jsonb), data, descrição, `gasto_id` |
| `acertos` | compartilhado | espaço, de, para, valor, data |
| `ajudas` | compartilhado | espaço, quem ajudou, valor, data, nome e total da compra (cópia), `gasto_id` |
| `datas_especiais` | compartilhado | espaço, nome, data |

**Regras de RLS:**
- Privadas: `user_id = auth.uid()` para selecionar, inserir, alterar e apagar.
- Compartilhadas: `espaco_id in (select espaco_id from membros where user_id = auth.uid())`.
- `membros` e `convites` só são alterados por funções `security definer` revisadas (entrar e sair do espaço).
- Nenhum delete físico pelo app.

**Guarda de atualização antiga:** um gatilho em cada tabela ignora `update` com `updated_at` mais antigo que o gravado.

**O que nunca vai para o cliente:** a `service_role`.

---

## 13. Segurança

- Apenas a chave pública (anon) do Supabase, em `.env.local` (fora do git). O `.env.example` traz só os nomes das variáveis.
- RLS testada com contas reais de teste. Uma conta não lê nem altera nada de outra conta, e um não membro não lê nada do espaço.
- Convite com código aleatório de 128 bits, guardado como hash, de uso único, válido por 7 dias.
- Validação com Zod nos formulários e `check constraints` no banco (valores maiores que zero, dias de 1 a 31, textos com limite).
- Backup em CSV protegido: campos com vírgula, aspas ou quebra de linha vão entre aspas, e campos que começam com `=`, `+`, `-` ou `@` recebem `'` na frente.
- Cabeçalhos de segurança na Vercel: CSP, `X-Content-Type-Options` e `Referrer-Policy`.
- Revisão de segurança no fim da leva.

---

## 14. Qualidade

- **TDD:** o teste vem antes do código, em todo o domínio e em todos os fluxos principais.
- **Vitest + Testing Library** para domínio e componentes. **Testes de RLS** contra o projeto Supabase de desenvolvimento. **Playwright** para os fluxos de ponta a ponta.
- Cada tela é conferida no navegador a 390 px e a 1280 px, nos temas claro e escuro, com teste de botões e validações.
- Contraste AA, foco visível, toque mínimo de 44 px e leitor de tela no relógio.
- Lighthouse no celular: desempenho 90 ou mais e acessibilidade 95 ou mais.

### Pontos de atenção (cada um precisa de teste)
1. Valores digitados como `12,50`, `1.234,5`, vazio ou zero.
2. Registro às 23:30 em São Luís cai no dia local.
3. Toque duplo em Salvar grava um registro só.
4. Sair e entrar com outra conta não mostra dados da anterior.
5. A Helins não vê nada privado do Rychard, e um não membro não vê nada do espaço.
6. Ciclo que começa depois de feriado ou fim de semana (1/1/2027 e 1/5/2027).
7. Compra parcelada desconta cada parcela no ciclo certo.
8. Gasto dividido desconta só a parte de quem pagou.
9. Pote estourado avisa e não bloqueia.
10. Atualização com `updated_at` antigo é ignorada.
11. Conta fixa paga não conta duas vezes: não mexe em pote nem no valor de hoje.
12. O plano de presente para uma data especial não aparece para o outro membro.

---

## 15. A leva 1 está pronta quando

- [ ] O app instala no celular com o nome Zakol, ícone próprio e o atalho "Anotar gasto".
- [ ] O Rychard e a Helins entram com as próprias contas, e a conta errada mostra a mensagem certa.
- [ ] O onboarding configura salário, potes, contas fixas, cartões, reserva e rotina.
- [ ] O ciclo de janeiro de 2027 começa em 4/1.
- [ ] A distribuição do ciclo chega a "Sem destino: R$ 0,00".
- [ ] A Hoje mostra o relógio com os blocos reais, o ponteiro andando e R$ 20,00 no cenário de referência.
- [ ] Anotar um gasto leva menos de 10 segundos e mostra o preço em horas.
- [ ] Uma compra parcelada no cartão aparece certa na fatura e nos ciclos.
- [ ] A casa sobe com tijolos nas cores dos dois, com recados e simulador.
- [ ] Caixinha, gasto dividido, saldo, acerto, ajuda no computador e data especial funcionam dos dois lados.
- [ ] O resumo de domingo aparece com o tempo de celular digitado.
- [ ] A Helins não vê nada privado do Rychard, comprovado por teste.
- [ ] Tudo foi conferido a 390 px e a 1280 px, nos temas claro e escuro.
- [ ] `vitest`, `playwright` e `build` estão verdes, e o app está publicado na Vercel com autorização do dono.

---

## 16. O que fica para quem construir

- Nomes exatos de arquivos e componentes, desde que respeitem as camadas da seção 4.
- A ordem das tarefas, desde que a primeira entrega já mostre a Hoje com o relógio.
- O desenho exato da casa em tijolos (SVG próprio, seguindo a paleta).
- O formato das colunas jsonb e dos índices do banco.
- Os textos de microcópia não listados aqui, seguindo a voz da seção 5.
