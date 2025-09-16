# JiraClock

Uma extensão moderna do Chrome para gerenciamento de worklogs no Jira, com sistema de timer integrado e interface intuitiva.

## 🚀 Funcionalidades

### ⏱️ Sistema de Timer
- Cronômetro em tempo real
- Controle de tarefas
- Histórico de atividades
- Atalhos de teclado

### 📝 Gerenciamento de Worklog
- Busca de worklogs por data
- Criação, edição e exclusão de worklogs
- Validação em tempo real
- Bulk insert via texto
- Sincronização com Jira

### 🔧 Configurações
- Configuração de conexão com Jira
- Autenticação (Basic Auth e Token)
- Teste de conexão
- Configurações personalizáveis

## 📦 Instalação

### Desenvolvimento
1. Clone o repositório
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Construa a extensão:
   ```bash
   npm run build:extension
   ```
4. Carregue a extensão no Chrome:
   - Abra `chrome://extensions/`
   - Ative o "Modo do desenvolvedor"
   - Clique em "Carregar sem compactação"
   - Selecione a pasta `dist/`

### Produção
1. Baixe a extensão da Chrome Web Store (quando disponível)
2. Instale normalmente no Chrome

## ⚙️ Configuração

1. **Acesse as configurações** da extensão
2. **Configure a URL do Jira** (ex: https://empresa.atlassian.net)
3. **Teste a conexão** para verificar se está funcionando
4. **Configure autenticação** se necessário:
   - Basic Auth (usuário/senha)
   - Token de aplicativo
5. **Salve as configurações**

## 🎯 Como Usar

### Timer
1. Digite o nome da tarefa
2. Clique em "Iniciar" para começar o cronômetro
3. Use "Pausar" para pausar temporariamente
4. Clique em "Parar" para finalizar e salvar

### Worklog
1. **Selecione uma data** no campo de data
2. **Busque worklogs existentes** clicando em "Buscar Worklog"
3. **Edite, adicione ou remova** worklogs na tabela
4. **Salve as alterações** clicando em "Salvar Worklog"

### Bulk Insert
1. **Cole texto formatado** no campo de texto
2. **Use o formato**: `PROJ-123 2h 30m Comentário do worklog`
3. **Clique em "Adicionar Worklogs"**

## ⌨️ Atalhos de Teclado

- `Ctrl+Shift+S` - Iniciar cronômetro
- `Ctrl+Shift+P` - Pausar cronômetro  
- `Ctrl+Shift+E` - Parar cronômetro

## 🛠️ Desenvolvimento

### Estrutura do Projeto
```
src/
├── controllers/          # Controladores
│   └── worklogController.js
├── stores/              # Modelos de dados
│   ├── timerStore.js
│   └── worklogModel.js
├── utils/               # Utilitários
│   ├── dateUtils.js
│   ├── jiraHelper.js
│   └── jiraParser.js
├── icons/               # Ícones da extensão
├── img/                 # Imagens
├── manifest.json        # Configuração da extensão
├── popup.html          # Interface principal
├── popup.js            # Lógica da interface
├── popup.css           # Estilos da interface
├── options.html        # Página de configurações
├── options.js          # Lógica das configurações
├── options.css         # Estilos das configurações
├── background.js       # Service worker
└── content.js          # Content script
```

### Scripts Disponíveis
- `npm run dev` - Modo de desenvolvimento
- `npm run build` - Build padrão
- `npm run build:extension` - Build para extensão
- `npm run test` - Executar testes
- `npm run lint` - Verificar código
- `npm run package` - Empacotar extensão

## 🔒 Segurança

- Senhas não são armazenadas localmente
- Tokens são armazenados de forma segura
- Conexões usam HTTPS
- Validação de dados em tempo real

## 📋 Requisitos

- Chrome 88+ (Manifest V3)
- Acesso ao Jira (Cloud ou Server)
- Permissões de worklog no Jira

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE.md](LICENSE.md) para detalhes.

## 🆘 Suporte

Se você encontrar algum problema ou tiver sugestões:

1. Verifique as [Issues](../../issues) existentes
2. Crie uma nova issue com detalhes
3. Inclua logs de erro se possível

## 🎉 Agradecimentos

- Baseado no projeto original [jiraworklogtool](https://github.com/alfeugds/jiraworklogtool)
- Inspirado na comunidade de desenvolvedores Chrome
- Agradecimentos especiais aos contribuidores

---

**Desenvolvido com ❤️ para produtividade**