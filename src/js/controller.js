window.Controller = window.Controller || {};
window.Controller.LogController = (function (JiraHelper, Model, JiraParser) {
  "use strict";
  function init() {
    return JiraHelper.init();
  }

  function getWorklogsByDay(worklogDate) {
    return new Promise((resolve, reject) => {
      var p = Model.WorklogModel.getUnsavedWorklogFromLocal(worklogDate);
      p.then((items) => {
        Model.WorklogModel.clearItems();
        Model.WorklogModel.updateItemsWithLocalData(items);
        JiraHelper.getWorklog(worklogDate)
          .then((worklogItems) => {
            worklogItems.forEach((item) => {
              item.jiraUrl = JiraHelper.getJiraUrl(item.jira);
            });
            Model.WorklogModel.updateItemsFromJira(worklogItems);
            resolve();
          })
          .catch((error) => {
            reject(error);
          })
          .then(() => {});
      });
    });
  }

  function getFromText(worklogItemsText) {
    var arr = worklogItemsText.split("\n");
    var result = [];
    for (var i = 0; i < arr.length; i++) {
      var worklogText = arr[i];
      if (worklogText && worklogText.trim()) {
        result.push(JiraParser.parse(worklogText));
      }
    }
    return result;
  }

  function bulkInsert(worklogItemsText) {
    return new Promise((resolve) => {
      var worklogItems = getFromText(worklogItemsText);
      Model.WorklogModel.addAll(worklogItems);
      resolve();
    });
  }

  function save(items, date) {
    return new Promise((resolve) => {
      console.log("=== INICIANDO SALVAMENTO ===");
      console.log("Items para salvar:", items);
      console.log("Data:", date);

      var promises = [];
      var i = items.length;
      while (i--) {
        var item = items[i];
        console.log(`Processando item ${i}:`, item);

        // ignore invalid items
        var invalidFields = getInvalidFields(item);
        if (item.status !== "deleted" && invalidFields.length) {
          console.log(`Item ${i} ignorado - campos inválidos:`, invalidFields);
          continue;
        }

        var promise;
        switch (item.status) {
          case "saved":
            console.log("item already saved", item);
            break;
          case "invalid":
            console.log("item invalid - ignorando", item);
            break;
          case "edited":
            console.log("Atualizando item:", item);
            promise = JiraHelper.updateWorklog(item);
            promise
              .then((item) => {
                items.splice(items.indexOf(item), 1);
                console.log("✅ item update success", item);
              })
              .catch((error) => {
                console.error("❌ controller.save update error", error, item);
              })
              .then(() => {});
            break;
          case "new":
            console.log("Criando novo item:", item);
            promise = JiraHelper.logWork(item, date);
            promise
              .then((item) => {
                items.splice(items.indexOf(item), 1);
                console.log("✅ item inserted success", item);
              })
              .catch((error) => {
                console.error("❌ controller.save insert error", error, item);
              })
              .then(() => {});
            break;
          case "deleted":
            console.log("Deletando item:", item);
            promise = JiraHelper.deleteWorklog(item);
            promise
              .then((item) => {
                items.splice(items.indexOf(item), 1);
                console.log("✅ item deleted success", item);
              })
              .catch((error) => {
                console.error("❌ controller.save delete error", error, item);
              })
              .then(() => {});
            break;
          default:
            console.log(
              "item ignored - status desconhecido:",
              item.status,
              item
            );
            break;
        }

        // Só adiciona à lista de promises se promise foi definido
        if (promise) {
          promises.push(promise);
        }
      }

      Promise.all(promises)
        .then(() => {
          persistUnsavedData(date, items).then(() => {
            resolve();
          });
        })
        .catch((error) => {
          // persistUnsavedData(date, items).then(() => {
          //     reject(error);
          // })
          console.log("after save error", error);
          resolve();
        });
    });
  }

  function persistUnsavedData(date, items) {
    return Model.WorklogModel.persistUnsavedWorklogToLocal(date, items).then(
      () => {
        Model.WorklogModel.clearItems();
        Model.WorklogModel.updateItemsWithLocalData(items);
      }
    );
  }

  function getInvalidFields(worklog) {
    return JiraParser.getInvalidFields(worklog);
  }

  return {
    getWorklogsByDay: getWorklogsByDay,
    bulkInsert: bulkInsert,
    persistUnsavedData: persistUnsavedData,
    save: save,
    init: init,
    getInvalidFields: getInvalidFields,
  };
})(window.JiraHelper, window.Model, window.JiraParser);
