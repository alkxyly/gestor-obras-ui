# Pesquisa Técnica e Decisões Arquiteturais (Phase 0) — `003-editar-equipamentos`

## 1. Reaproveitamento do `CadastrarEquipamentoComponent` vs. Novo Componente
- **Decisão**: Reaproveitar `CadastrarEquipamentoComponent` para ambos os modos (`/equipamentos/novo` e `/equipamentos/editar/:id`), alinhado à rota já existente em `EquipamentosRoutingModule` e ao princípio de reutilização da Constituição (`v1.2.0`).
- **Vantagem**: Zero duplicação do `FormGroup`, validadores, carregamento de encarregados, layout Mobile First e fluxo de upload em 2 etapas.

---

## 2. Separação Estrita entre `certificado` (`remoteFileName`) e `certificadoUrl`
- **Risco identificado**: Enviar `certificadoUrl` acidentalmente no campo `certificado` do `PUT /api/v1/equipamentos/{id}` corromperia a referência do arquivo no S3.
- **Decisão**: Armazenar `certificadoAtualNome = equipamento.certificado ?? null` e `certificadoAtualUrl = equipamento.certificadoUrl ?? null` em propriedades distintas; `montarPayload` recebe exclusivamente o `remoteFileName` (ou `null`), enquanto `certificadoAtualUrl` é passado apenas ao `@Input() existingFileUrl` do `<app-upload-pdf>` para visualização em nova aba.

---

## 3. Pré-preenchimento de Datas sem Drift `UTC-3`
- **Decisão**: Utilizar `this.dateUtils.parseDataIsoLocal(equipamento.dataUltimoCertificado)` e `this.dateUtils.parseDataIsoLocal(equipamento.dataValidade)` ao preencher o `FormGroup` (método já criado e validado na `002-listar-equipamentos`), garantindo que `"2027-11-26"` apareça no `p-calendar` como `26/11/2027` e seja reenviado como `"2027-11-26"`.

---

## 4. Remoção de Certificado Existente sem Limpar Datas
- **Decisão (conforme `/speckit.clarify`)**: Quando `existingFileRemoved` é emitido pelo `<app-upload-pdf>`, o componente marca `certificadoRemovido = true`, limpa a exibição do anexo atual (`certificadoExibicaoNome` passa a `null`), exibe aviso discreto de que o certificado será removido ao salvar (com opção de desfazer/anexar outro antes de salvar) e mantém `dataUltimoCertificado` e `dataValidade` intocados e editáveis no formulário.
