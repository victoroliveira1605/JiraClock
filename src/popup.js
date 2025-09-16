/* global JiraHelper JiraParser */

class PopupApp {
  constructor() {
    this.worklogDateInput = null;
    this.getWorklogButton = null;
    this.worklogInput = null;
    this.addWorklogsButton = null;
    this.saveButton = null;
    this.totalHoursSpan = null;
    this.table = null;
    this.tbody = null;
    this.originalWorklogItems = [];
    this.isLoading = false;
  }

  async init() {
    try {
      this.setLoadingStatus(true);

      // Initialize JiraHelper
      if (typeof JiraHelper !== 'undefined') {
        await JiraHelper.init();
      }

      this.initializeElements();
      this.setupEventListeners();
      this.initializeDate();

      // Load worklog for today
      await this.getWorklogItemsFromDate();

      this.setLoadingStatus(false);
    } catch (error) {
      console.error('Error initializing popup:', error);
      this.showError();
      this.setLoadingStatus(false);
    }
  }

  initializeElements() {
    this.worklogDateInput = document.getElementById('worklogDate');
    this.getWorklogButton = document.getElementById('getWorklogButton');
    this.worklogInput = document.getElementById('worklog');
    this.addWorklogsButton = document.getElementById('addWorklogs');
    this.saveButton = document.getElementById('save');
    this.totalHoursSpan = document.getElementById('totalHours');
    this.table = document.getElementById('worklog-items');
    this.tbody = this.table.getElementsByTagName('tbody')[0];
  }

  setupEventListeners() {
    this.getWorklogButton.addEventListener('click', () => {
      this.getWorklogItemsFromDate();
    });

    this.addWorklogsButton.addEventListener('click', () => {
      this.addWorklogs();
    });

    this.saveButton.addEventListener('click', () => {
      this.saveWorklogs();
    });

    this.worklogDateInput.addEventListener('input', () => {
      this.getWorklogItemsFromDate();
    });
  }

  initializeDate() {
    const today = new Date();
    this.worklogDateInput.value = this.formatDate(today);
  }

  async getWorklogItemsFromDate() {
    try {
      this.setLoadingStatus(true);

      if (!this.worklogDateInput.value) {
        this.setLoadingStatus(false);
        return;
      }

      const worklogDate = this.worklogDateInput.value;
      const worklogs = await JiraHelper.getWorklog(worklogDate);

      this.originalWorklogItems = worklogs || [];
      this.populateWorklogTable(this.originalWorklogItems);
      this.updateTotalHours();

      this.setLoadingStatus(false);
    } catch (error) {
      console.error('Error getting worklog items:', error);
      alert(`Erro ao buscar worklogs: ${error.message}`);
      this.setLoadingStatus(false);
    }
  }

  async addWorklogs() {
    try {
      this.setLoadingStatus(true);

      const worklogText = this.worklogInput.value.trim();
      if (!worklogText) {
        alert('Por favor, insira algum texto no campo de worklog.');
        this.setLoadingStatus(false);
        return;
      }

      const worklogItems = this.parseWorklogText(worklogText);
      if (worklogItems.length === 0) {
        alert('Nenhum worklog válido encontrado no texto.');
        this.setLoadingStatus(false);
        return;
      }

      // Add new worklog items to the table
      worklogItems.forEach(item => {
        this.addWorklogRow({
          jira: item.jira,
          timeSpent: item.timeSpent,
          comment: item.comment,
          status: 'new',
          logId: Date.now() + Math.random(),
        });
      });

      this.worklogInput.value = '';
      this.updateTotalHours();
      this.setLoadingStatus(false);
    } catch (error) {
      console.error('Error adding worklogs:', error);
      alert(`Erro ao adicionar worklogs: ${error.message}`);
      this.setLoadingStatus(false);
    }
  }

  parseWorklogText(text) {
    const lines = text.split('\n').filter(line => line.trim());
    const worklogItems = [];

    lines.forEach(line => {
      const parsed = JiraParser.parse(line);
      if (parsed && parsed.jira && parsed.timeSpent) {
        worklogItems.push({
          jira: parsed.jira,
          timeSpent: parsed.timeSpent,
          comment: parsed.comment || '',
        });
      }
    });

    return worklogItems;
  }

  async saveWorklogs() {
    try {
      this.setLoadingStatus(true);

      const worklogItems = this.getWorklogItems();
      const worklogDate = this.worklogDateInput.value;

      if (worklogItems.length === 0) {
        alert('Nenhum worklog para salvar.');
        this.setLoadingStatus(false);
        return;
      }

      // Save worklogs
      await this.saveWorklogItems(worklogItems, worklogDate);

      // Refresh the table
      await this.getWorklogItemsFromDate();

      alert('Worklogs salvos com sucesso!');
      this.setLoadingStatus(false);
    } catch (error) {
      console.error('Error saving worklogs:', error);
      alert(`Erro ao salvar worklogs: ${error.message}`);
      this.setLoadingStatus(false);
    }
  }

  async saveWorklogItems(items, date) {
    const promises = items.map(async item => {
      if (item.status === 'new') {
        // Create new worklog
        return await JiraHelper.logWork(item, date);
      } else if (item.status === 'edited') {
        // Update existing worklog
        return await JiraHelper.updateWorklog(item);
      } else if (item.status === 'deleted') {
        // Delete worklog
        return await JiraHelper.deleteWorklog(item);
      }
    });

    await Promise.all(promises);
  }

  populateWorklogTable(worklogItems) {
    this.clearRows();

    worklogItems.forEach(item => {
      this.addWorklogRow(item);
    });
  }

  addWorklogRow(worklogItem) {
    const row = document.createElement('tr');
    row.className = `worklog worklog--${worklogItem.status}`;
    row.setAttribute('data-status', worklogItem.status);
    row.setAttribute('data-id', worklogItem.logId);

    const jiraUrl = JiraHelper.getJiraUrl(worklogItem.jira);

    row.innerHTML = `
      <td class="table-line jira-number-column-item">
        <input aria-label="jira number" name="jira" type="text" value="${worklogItem.jira || ''}" class="jira-number-input" />
      </td>
      <td class="table-line time-spent-column-item">
        <input aria-label="time spent" name="timeSpent" type="text" value="${worklogItem.timeSpent || ''}" class="time-spent-input" />
      </td>
      <td class="table-line comment-column-item">
        <input aria-label="worklog comment" name="comment" type="text" value="${worklogItem.comment || ''}" class="comment-input" />
      </td>
      <td class="table-line action-column-item">
        <a aria-label="delete" href="#" class="delete-button">🗑️</a>
        <a aria-label="open link" target="_blank" href="${jiraUrl || '#'}" class="open-link-button ${jiraUrl ? '' : 'link-disabled'}">🔗</a>
      </td>
    `;

    this.tbody.appendChild(row);
    this.setupRowEventListeners(row);
  }

  setupRowEventListeners(row) {
    const inputs = row.querySelectorAll('input[type=text]');
    inputs.forEach(input => {
      input.addEventListener('input', e => {
        this.onWorklogInputChange(e, row);
      });
    });

    const deleteButton = row.querySelector('.delete-button');
    deleteButton.addEventListener('click', e => {
      e.preventDefault();
      this.onWorklogDelete(e, row);
    });
  }

  onWorklogInputChange(event, row) {
    const worklog = this.getWorklogFromRow(row);
    this.validateInput(worklog, row);
    this.updateWorklogRowStatus(row, 'edited');
    this.updateTotalHours();
  }

  onWorklogDelete(event, row) {
    const worklog = this.getWorklogFromRow(row);

    if (worklog.status === 'new') {
      row.remove();
    } else {
      this.updateWorklogRowStatus(row, 'deleted');
    }

    this.updateTotalHours();
  }

  getWorklogFromRow(row) {
    const status = row.getAttribute('data-status');
    const logId = row.getAttribute('data-id');
    const jira = row.querySelector('[name=jira]').value;
    const timeSpent = row.querySelector('[name=timeSpent]').value;
    const comment = row.querySelector('[name=comment]').value;

    return {
      status,
      jira,
      timeSpent,
      comment,
      logId,
    };
  }

  validateInput(worklog, row) {
    const invalidFields = JiraParser.getInvalidFields(worklog);
    this.updateWorklogRowInputStatus(row, invalidFields);
  }

  updateWorklogRowInputStatus(row, invalidFields) {
    const inputs = row.querySelectorAll('input[type=text]');
    inputs.forEach(input => {
      input.classList.remove('input--invalid');
    });

    if (invalidFields && invalidFields.length) {
      invalidFields.forEach(fieldName => {
        const input = row.querySelector(`[name=${fieldName}]`);
        if (input) {
          input.classList.add('input--invalid');
        }
      });
    }
  }

  updateWorklogRowStatus(row, newStatus) {
    row.classList.remove(
      'worklog--saved',
      'worklog--edited',
      'worklog--deleted',
      'worklog--invalid'
    );
    row.classList.add(`worklog--${newStatus}`);
    row.setAttribute('data-status', newStatus);
  }

  getWorklogItems() {
    const items = [];
    const rows = this.tbody.querySelectorAll('tr.worklog');

    rows.forEach(row => {
      items.push(this.getWorklogFromRow(row));
    });

    return items;
  }

  updateTotalHours() {
    const items = this.getWorklogItems();
    let totalHours = 0;

    items.forEach(item => {
      if (item.status !== 'deleted' && item.timeSpent) {
        const hours = JiraParser.timeSpentToHours(item.timeSpent);
        if (!isNaN(hours)) {
          totalHours += hours;
        }
      }
    });

    this.totalHoursSpan.textContent = totalHours.toFixed(2) + 'h';
  }

  clearRows() {
    this.tbody.innerHTML = '';
  }

  formatDate(date) {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return [year, month, day].join('-');
  }

  setLoadingStatus(isLoading) {
    this.isLoading = isLoading;
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
      if (isLoading) {
        loadingElement.classList.remove('hidden');
      } else {
        loadingElement.classList.add('hidden');
      }
    }
  }

  showError() {
    const container = document.querySelector('.container');
    const errorStatus = document.querySelector('.error_status');

    if (container) container.classList.add('hidden');
    if (errorStatus) errorStatus.classList.remove('hidden');
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new PopupApp();
  app.init();
});
