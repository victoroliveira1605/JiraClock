# 📦 Instalação da Extensão Jira Worklog Tool

## 🚀 Instalação Rápida

### Opção 1: Instalar a partir do arquivo ZIP
1. **Baixe o arquivo** `jira-worklog-tool.zip`
2. **Extraia o arquivo** em uma pasta local
3. **Abra o Chrome** e vá para `chrome://extensions/`
4. **Ative o "Modo do desenvolvedor"** (toggle no canto superior direito)
5. **Clique em "Carregar sem compactação"**
6. **Selecione a pasta** onde você extraiu os arquivos
7. **A extensão será instalada** e aparecerá na barra de ferramentas

### Opção 2: Instalar a partir do código fonte
1. **Clone o repositório**:
   ```bash
   git clone https://github.com/seu-usuario/jira-worklog-tool.git
   cd jira-worklog-tool
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   ```

3. **Construa a extensão**:
   ```bash
   npm run build:extension
   ```

4. **Carregue no Chrome**:
   - Abra `chrome://extensions/`
   - Ative o "Modo do desenvolvedor"
   - Clique em "Carregar sem compactação"
   - Selecione a pasta `dist/`

## ⚙️ Configuração Inicial

### 1. Configurar Conexão com Jira
1. **Clique no ícone da extensão** na barra de ferramentas
2. **Clique em "Configurações"** (ícone de engrenagem)
3. **Digite a URL do seu Jira** (ex: https://empresa.atlassian.net)
4. **Clique em "Testar Conexão"**
5. **Configure autenticação** se necessário:
   - **Basic Auth**: Usuário e senha
   - **Token**: Token de aplicativo
6. **Clique em "Salvar Configurações"**

### 2. Verificar Permissões
Certifique-se de que você tem permissões para:
- ✅ Criar worklogs no Jira
- ✅ Editar worklogs existentes
- ✅ Excluir worklogs (se necessário)
- ✅ Acessar a API do Jira

## 🎯 Primeiro Uso

### Usando o Timer
1. **Digite o nome da tarefa** no campo "Tarefa Atual"
2. **Clique em "Iniciar"** para começar o cronômetro
3. **Use "Pausar"** para pausar temporariamente
4. **Clique em "Parar"** para finalizar e salvar

### Gerenciando Worklogs
1. **Selecione uma data** no campo "Data do Worklog"
2. **Clique em "Buscar Worklog"** para carregar worklogs existentes
3. **Edite, adicione ou remova** worklogs na tabela
4. **Clique em "Salvar Worklog"** para sincronizar com o Jira

### Bulk Insert
1. **Cole texto formatado** no campo de texto
2. **Use o formato**: `PROJ-123 2h 30m Comentário do worklog`
3. **Clique em "Adicionar Worklogs"**

## 🔧 Solução de Problemas

### Erro de Conexão
- ✅ Verifique se a URL do Jira está correta
- ✅ Certifique-se de estar logado no Jira no navegador
- ✅ Teste a conexão nas configurações
- ✅ Verifique se a API do Jira está acessível

### Worklogs não aparecem
- ✅ Verifique se a data selecionada tem worklogs
- ✅ Confirme se você tem permissões para ver worklogs
- ✅ Teste com uma data diferente

### Erro ao salvar worklog
- ✅ Verifique se o número do Jira está correto
- ✅ Confirme se o formato do tempo está válido (ex: 2h 30m)
- ✅ Certifique-se de ter permissões para criar worklogs

### Extensão não carrega
- ✅ Verifique se o "Modo do desenvolvedor" está ativado
- ✅ Recarregue a extensão
- ✅ Verifique se todos os arquivos estão presentes
- ✅ Consulte o console do Chrome para erros

## 📋 Requisitos do Sistema

- **Chrome 88+** (Manifest V3)
- **Acesso ao Jira** (Cloud ou Server)
- **Permissões de worklog** no Jira
- **Conexão com a internet** para sincronização

## 🆘 Suporte

Se você encontrar problemas:

1. **Verifique os logs** no console do Chrome (F12)
2. **Consulte a documentação** no README.md
3. **Abra uma issue** no GitHub
4. **Inclua detalhes** sobre o erro e passos para reproduzir

## 🔄 Atualizações

Para atualizar a extensão:

1. **Baixe a nova versão**
2. **Remova a versão antiga** do Chrome
3. **Instale a nova versão** seguindo os passos de instalação
4. **Suas configurações serão preservadas**

---

**🎉 Pronto! Sua extensão Jira Worklog Tool está instalada e configurada!**
