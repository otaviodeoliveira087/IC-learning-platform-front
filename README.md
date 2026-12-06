# IC Learning Platform — frontend

Interface React, TypeScript e Vite da plataforma de cursos. A API fica no repositório `IC-learning-platform-api`.

## Executar localmente

Use Node 22 e npm. Copie `.env.example` para `.env` e defina `VITE_API_URL` com o endereço da API que deseja testar. Para uma API local, use `http://localhost:3000`. O `.env` é local e não é enviado ao Git. O frontend interrompe o build se a variável faltar ou não for uma URL HTTP(S). A variável é incorporada ao site durante o build; o professor precisa definir `VITE_API_URL` na Vercel antes de publicar uma nova revisão. O workflow do GitHub usa uma URL de teste apenas para verificar o build, não para publicar.

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Abra o endereço informado pelo Vite. Para conferir a versão de produção localmente:

```powershell
npm run build
npm run preview
```

## Verificar a publicação

O professor mantém a Vercel. Após publicar a revisão, confira se `GET /curso/all` no endereço da API retorna JSON. O catálogo deve mostrar cursos reais ou uma mensagem de catálogo vazio quando a API responder `[]`. Se a API falhar, deve aparecer um erro com opção de tentar novamente. Uma página `Placeholder | Cloud Run` é HTML e não comprova que a API esteja funcionando.

Depois valide login, proposta e aprovação de curso, criação de módulo e material, matrícula, progresso e avaliação com contas de teste. A conclusão também depende da configuração correta do banco e do S3 na API. As responsabilidades e pendências estão em `PLANO-EXECUCAO.md` na pasta OTAVIO.

## Verificar tratamento de sessao

`node test/auth-session-check.mjs` executa o interceptor real com Axios e um
adaptador de resposta deterministico. Verifica token vencido, falha de login,
resposta antiga apos novo login, erros 403/500 e requisicao sem token.
Uma resposta 401 de uma sessao atual encerra esse login e leva a tela de entrada
com aviso em portugues. Uma senha errada no login nao dispara esse encerramento.
O workflow executa essa verificacao junto com lint e build.

## Conferir a usabilidade

Confira as telas em 375px e em desktop. Os cadastros de aluno/professor retornam
para o login com uma mensagem; o professor depende de aprovação. A proposta de
curso retorna para Meus Cursos com confirmação e situação da análise. Erros ficam
na própria página e o botão informa quando o envio está em andamento.
O menu Cursos abre por clique, permite Tab/Enter e fecha com Escape. A lista do
professor mostra os estados enviados pela API. Edição de conteúdo e emissão de
certificados ainda precisam de escopo e implementação; a Home não promete emissão.

Catálogo e área do aluno usam uma coluna no celular, duas a partir de 640 px e três
a partir de 1024 px. Os cards mostram uma capa alternativa se a imagem falhar.
No detalhe do curso, a matrícula aparece antes dos materiais no celular e ao lado
deles no computador. Confira um módulo com mais de 500 px de conteúdo: todos os
materiais precisam permanecer acessíveis ao expandir; o módulo recolhido deve
retirar seus controles da navegação por teclado. A matrícula confirma o resultado
na área do aluno. Formulários de módulo, material e avaliação têm rótulos ligados
aos campos; as setas do teclado mudam a alternativa correta dentro de cada questão.
Ao trocar de página, a navegação volta ao topo. Alterar apenas a busca na mesma
página conserva a posição de leitura.


## Fluxo de proposta e avaliação

O professor envia somente título e resumo em Propor Curso. Em Meus Cursos,
Ver proposta / preparar mostra o andamento e libera a preparação após aprovação.
A capa e os materiais entram nessa etapa; Publicar curso coloca o conteúdo no
catálogo quando há capa e ao menos um material. Criar módulo/material/avaliação
retorna para a preparação do curso escolhido.

No formulário de avaliação, Questões por prova e Questões no banco são configuráveis
(padrão 5/20). O banco deve cobrir quatro tentativas; a quarta exige autorização.
As questões podem ser expandidas individualmente. Reduzir a quantidade não descarta
questões preenchidas. O servidor protege o sorteio e o histórico, inclusive após
recarregar a página. Cursos e avaliações legados dependem da migração da API.
