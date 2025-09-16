/* global JiraHelper */

class OptionsApp {
  constructor() {
    this.jiraUrlInput = null;
    this.userInput = null;
    this.passwordInput = null;
    this.tokenInput = null;
    this.statusElement = null;
  }

  async init() {
    try {
      this.initializeElements();
      this.setupEventListeners();
      await this.loadSettings();
    } catch (error) {
      console.error('Error initializing options:', error);
      this.showStatus('Erro ao inicializar configurações', 'error');
    }
  }

  initializeElements() {
    this.jiraUrlInput = document.getElementById('jiraUrl');
    this.userInput = document.getElementById('user');
    this.passwordInput = document.getElementById('password');
    this.tokenInput = document.getElementById('token');
    this.statusElement = document.getElementById('status');
  }

  setupEventListeners() {
    const saveButton = document.getElementById('save');
    const testConnectionButton = document.getElementById('testConnection');

    if (saveButton) {
      saveButton.addEventListener('click', () => {
        this.saveSettings();
      });
    }

    if (testConnectionButton) {
      testConnectionButton.addEventListener('click', () => {
        this.testConnection();
      });
    }
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get({ jiraOptions: {} });
      const options = result.jiraOptions;

      this.jiraUrlInput.value = options.jiraUrl || '';
      this.userInput.value = options.user || '';
      this.passwordInput.value = options.password || '';
      this.tokenInput.value = options.token || '';
    } catch (error) {
      console.error('Error loading settings:', error);
      this.showStatus('Erro ao carregar configurações', 'error');
    }
  }

  async saveSettings() {
    try {
      const options = this.getOptionsFromInput();

      // Don't save password for security
      options.password = '';

      await chrome.storage.sync.set({ jiraOptions: options });
      this.showStatus('Configurações salvas!', 'success');
    } catch (error) {
      console.error('Error saving settings:', error);
      this.showStatus('Erro ao salvar configurações', 'error');
    }
  }

  async testConnection() {
    try {
      const options = this.getOptionsFromInput();

      if (!options.jiraUrl) {
        this.showStatus('Por favor, insira a URL do Jira', 'error');
        return;
      }

      this.showStatus('Testando conexão...', 'info');

      const result = await JiraHelper.testConnection(options);

      if (result) {
        this.showStatus('Conexão bem-sucedida!', 'success');
        await this.saveSettings();
      } else {
        this.showStatus(
          'Falha na conexão. Verifique as configurações.',
          'error'
        );
      }
    } catch (error) {
      console.error('Connection test failed:', error);
      this.showStatus('Falha na conexão. Verifique as configurações.', 'error');
    }
  }

  getOptionsFromInput() {
    return {
      jiraUrl: this.jiraUrlInput.value.trim(),
      user: this.userInput.value.trim(),
      password: this.passwordInput.value.trim(),
      token: this.tokenInput.value.trim(),
    };
  }

  showStatus(message, type = 'info') {
    if (this.statusElement) {
      this.statusElement.textContent = message;
      this.statusElement.className = `status status-${type}`;

      // Clear status after 3 seconds
      setTimeout(() => {
        this.statusElement.textContent = '';
        this.statusElement.className = 'status';
      }, 3000);
    }
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new OptionsApp();
  app.init();
});
