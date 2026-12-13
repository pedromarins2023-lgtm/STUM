<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Pedidos e biblioteca

As rotas abaixo exigem autenticação com `Authorization: Bearer <token>`.

- `POST /pedidos` cria um pedido e adiciona os jogos comprados à biblioteca.
  Envie `produtoIds` (IDs dos produtos) e `metodoPagamento` (`pix` ou `cartao`).
  Os preços e os dados dos jogos são obtidos do banco; o total não é aceito do
  cliente.
- `GET /pedidos` lista somente os pedidos do usuário autenticado.
- `GET /biblioteca` lista os jogos da biblioteca do usuário autenticado.

O fluxo de pagamento é simulado: o pedido é marcado como pago sem integração
com uma operadora ou cobrança real.

## Comentários e avaliações

- `GET /produtos/:produtoId/comentarios` lista publicamente as avaliações do
  jogo, compartilhadas entre todas as contas.
- `POST /produtos/:produtoId/comentarios` exige autenticação e recebe
  `texto` (até 500 caracteres) e `estrelas` (inteiro de 1 a 5). A identidade e
  o nome do autor são obtidos da sessão autenticada, não do cliente.

## Alteração de senha

- `POST /auth/change-password` exige autenticação (`Authorization: Bearer
  <token>`) e recebe `{ "senhaAtual": "...", "novaSenha": "..." }`.
- A senha atual é validada e a nova senha (de 8 a 72 caracteres) é armazenada
  no MongoDB como hash bcrypt. A senha em texto puro nunca é persistida.
- Na interface, a alteração fica no perfil da conta autenticada.

## Amigos e perfis

Todas as rotas abaixo exigem autenticação. A busca retorna até 30 usuários
correspondentes ao nome, sem incluir a própria conta. Solicitações precisam ser
aceitas pelo destinatário antes de criarem uma amizade.

- `GET /amigos/buscar?q=<nome>` pesquisa usuários e informa o estado da relação.
- `GET /amigos` lista as amizades aceitas da conta autenticada.
- `GET /amigos/solicitacoes` lista solicitações recebidas e enviadas.
- `POST /amigos/solicitacoes/:usuarioId` envia uma solicitação.
- `POST /amigos/solicitacoes/:id/aceitar` aceita uma solicitação recebida.
- `DELETE /amigos/solicitacoes/:id` recusa uma solicitação recebida.
- `GET /amigos/perfis/:usuarioId` retorna nome, foto e jogos da biblioteca.
  Perfis e bibliotecas são visíveis a qualquer usuário autenticado.

## Chat entre amigos

As conversas exigem autenticação e só podem ocorrer entre amizades aceitas.
As mensagens são persistidas no MongoDB; o frontend consulta novas mensagens
periodicamente. O texto tem limite de 2000 caracteres.

- `GET /chat/:usuarioId/mensagens` lista até as últimas 100 mensagens.
- `GET /chat/:usuarioId/mensagens?apos=<mensagemId>` lista mensagens novas
  depois do identificador informado (até 100 por consulta).
- `POST /chat/:usuarioId/mensagens` envia `{ "texto": "..." }`.
- `PATCH /chat/:usuarioId/lidas?ate=<mensagemId>` marca como lidas as mensagens
  recebidas até a última mensagem exibida.
- `GET /chat/notificacoes` retorna as mensagens não lidas por amigo, a
  quantidade de solicitações recebidas e a contagem total para o selo.

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

This project is already instrumented. To connect it, run this and approve the code it prints at [observe.nestjs.com/link](https://observe.nestjs.com/link) - signing up for free if you have no account:

```bash
$ npx @nestjs/observe link
```

It writes the app key and secret into `.env` and makes every `nest start` script (`start`, `start:dev`, `start:debug`) load it. In production, set `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in the environment instead.

Or do it by hand: create an application and an API key at [observe.nestjs.com](https://observe.nestjs.com), and set the pair as `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` in the environment the app runs in.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
