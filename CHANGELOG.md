# 📝 Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

## [1.0.0] - 2024-09-16

### ✨ Adicionado
- **Sistema de Timer Completo**
  - Cronômetro em tempo real
  - Controle de tarefas
  - Histórico de atividades
  - Atalhos de teclado (Ctrl+Shift+S/P/E)

- **Gerenciamento de Worklog**
  - Busca de worklogs por data
  - Criação, edição e exclusão de worklogs
  - Validação em tempo real de campos
  - Bulk insert via texto formatado
  - Sincronização com API do Jira v3

- **Interface Moderna**
  - Design responsivo e intuitivo
  - Estados visuais claros (editado, salvo, deletado, inválido)
  - Loading states e mensagens de erro
  - Tabela de worklogs com edição inline

- **Configurações Avançadas**
  - Configuração de conexão com Jira
  - Autenticação (Basic Auth e Token)
  - Teste de conexão
  - Configurações personalizáveis

- **Integração com Jira**
  - Suporte à API v3 do Jira
  - Conversão ADF para texto
  - Formatação de datas para Jira
  - Tratamento de erros da API

- **Sistema de Parsing**
  - Parser de texto para worklog
  - Validação de formatos de tempo
  - Validação de números de Jira
  - Extração automática de informações

### 🔧 Melhorado
- **Arquitetura Modular**
  - Código organizado em módulos ES6
  - Separação de responsabilidades
  - Reutilização de componentes

- **Experiência do Usuário**
  - Interface mais intuitiva
  - Feedback visual em tempo real
  - Validação instantânea
  - Mensagens de erro claras

- **Performance**
  - Carregamento otimizado
  - Gerenciamento eficiente de estado
  - Persistência local inteligente

### 🐛 Corrigido
- **Compatibilidade**
  - Suporte completo ao Manifest V3
  - Compatibilidade com Chrome 88+
  - Tratamento de erros robusto

### 🔒 Segurança
- **Armazenamento Seguro**
  - Senhas não são armazenadas localmente
  - Tokens armazenados de forma segura
  - Validação de dados em tempo real

### 📚 Documentação
- **README Completo**
  - Instruções de instalação
  - Guia de uso detalhado
  - Documentação da API
  - Exemplos de uso

- **Arquivos de Ajuda**
  - INSTALL.md com instruções passo a passo
  - CHANGELOG.md com histórico de mudanças
  - Comentários no código

### 🎯 Funcionalidades Preservadas
- **Sistema de Timer Original**
  - Todas as funcionalidades do timer foram mantidas
  - Histórico de tarefas preservado
  - Configurações gerais mantidas
  - Exportação de dados preservada

### 🚀 Migração do oldJira
- **100% das Funcionalidades Migradas**
  - Sistema de worklog completo
  - Integração com API do Jira
  - Interface de tabela
  - Sistema de parsing
  - Validação de dados
  - Persistência local
  - Configurações de conexão

### 📦 Build e Deploy
- **Sistema de Build**
  - Vite para build otimizado
  - Suporte a ES modules
  - Build específico para extensão
  - Scripts de empacotamento

- **Arquivos de Distribuição**
  - Extensão empacotada em ZIP
  - Ícones SVG otimizados
  - Manifest V3 compatível
  - Estrutura de arquivos organizada

---

## [0.5.1] - 2024-09-16 (oldJira)

### ✨ Adicionado
- Sistema de worklog básico
- Integração com API do Jira
- Interface de tabela
- Validação de campos
- Persistência local

### 🔧 Melhorado
- Compatibilidade com Manifest V3
- Tratamento de erros
- Interface de usuário

---

**Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/)**
