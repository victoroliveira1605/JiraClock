(function (chrome) {
  var user = "";
  var headers = {
    "content-type": "application/json",
    "cache-control": "no-cache",
  };
  var jiraOptions = {};

  function searchForWorklogKeysByDate(worklogDate) {
    return new Promise((resolve, reject) => {
      var fields = "fields=fields,key";
      var jql = `jql=worklogDate='${worklogDate}' AND worklogAuthor=currentUser()`;
      var url =
        jiraOptions.jiraUrl.replace(/\/$/, "") +
        "/rest/api/3/search/jql?" +
        fields +
        "&" +
        jql;

      var config = {
        headers: headers,
        method: "GET",
        url: url,
      };
      request(config)
        .then((response) => {
          var keys = [];
          for (var i = 0; i < response.issues.length; i++) {
            var item = response.issues[i];
            keys.push(item.key);
          }
          resolve(keys);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  function testConnection(options) {
    return new Promise((resolve, reject) => {
      var fields = "fields=fields,key";
      var jql = `jql=worklogAuthor=currentUser()`;
      var url =
        options.jiraUrl.replace(/\/$/, "") +
        "/rest/api/3/search/jql?" +
        fields +
        "&" +
        jql;

      if (options.user && options.password) {
        var b64 = btoa(`${options.user}:${options.password}`);
        headers.Authorization = `Basic ${b64}`;
      } else if (options.token) {
        headers.Authorization = `Bearer ${options.token}`;
      }

      var config = {
        headers: headers,
        method: "GET",
        url: url,
      };
      // TODO: check if URL is valid before making the request
      request(config)
        .then((response) => {
          var keys = [];
          for (var i = 0; i < response.issues.length; i++) {
            var item = response.issues[i];
            keys.push(item.key);
          }
          resolve(keys);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  function request(config) {
    return new Promise((resolve, reject) => {
      // console.log(config)
      axios(config)
        .then((response) => {
          // TODO: define better way to save user name, which will be used to filter the worklogs

          setUserFromHeader(response.headers);
          var data = response.data;
          resolve(data);
        })
        .catch((axiosResponse) => {
          const response = axiosResponse.response;
          if (!response) {
            reject(new Error("Network error"));
            return;
          }
          // console.log(response)
          if (response.status === 429) {
            reject(
              new Error(
                `Too many requests to Jira API. Please wait some seconds before making another request.\n\nServer response: ${response.status}(${response.statusText}): ${response.data.errorMessages[0]}`
              )
            );
            return;
          }

          reject(
            new Error(
              `Server response: ${response.status}(${response.statusText}): ${
                response.data ? response.data.errorMessages : "undefined"
              }`
            )
          );
        });
    });
  }

  function setUserFromHeader(headers) {
    let userFromHeader;
    if (headers["x-aaccountid"]) {
      userFromHeader = headers["x-aaccountid"].toLowerCase();
    } else {
      userFromHeader = headers["x-ausername"].toLowerCase();
    }

    user = decodeURIComponent(userFromHeader);
  }

  function isWorklogFromUser(worklog) {
    const possibleUserIds = [];
    possibleUserIds.push(worklog.author.accountId);
    possibleUserIds.push(worklog.author.key);
    possibleUserIds.push(worklog.author.name);

    for (const possibleUserId of possibleUserIds) {
      if (
        possibleUserId &&
        possibleUserId.toLowerCase() === (user || jiraOptions.user)
      ) {
        return true;
      }
    }

    return false;
  }

  function getDetailedWorklogFromIssue(key) {
    var url = `${jiraOptions.jiraUrl.replace(
      /\/$/,
      ""
    )}/rest/api/3/issue/${key}/worklog`;
    var config = {
      headers: headers,
      method: "GET",
      url: url,
    };
    return request(config);
  }

  function convertADFToText(adfComment) {
    // Converter comentário ADF para texto simples para exibição
    if (!adfComment) {
      return "";
    }

    // Se já é string, retornar como está
    if (typeof adfComment === "string") {
      return adfComment;
    }

    // Se é objeto ADF, extrair o texto
    if (adfComment.type === "doc" && adfComment.content) {
      var text = "";
      adfComment.content.forEach(function (block) {
        if (block.type === "paragraph" && block.content) {
          block.content.forEach(function (node) {
            if (node.type === "text") {
              text += node.text;
            }
          });
        }
      });
      return text;
    }

    // Fallback: converter objeto para string
    return JSON.stringify(adfComment);
  }

  function getWorklogObjects(key, worklogs) {
    return new Promise((resolve) => {
      // console.log(`key: ${key}`, worklogs);
      var worklogObjectArray = [];
      worklogs.forEach((worklog) => {
        worklogObjectArray.push({
          jira: key,
          timeSpent: worklog.timeSpent,
          comment: convertADFToText(worklog.comment),
          started: worklog.started,
          logId: worklog.id,
          status: "saved",
        });
      });
      resolve(worklogObjectArray);
    });
  }

  function getDetailedWorklogs(keys, worklogDate) {
    return new Promise((resolve, reject) => {
      var promises = [];
      var worklogsObjectArray = [];
      keys.forEach((key) => {
        var responsePromise = getDetailedWorklogFromIssue(key);
        promises.push(responsePromise);

        responsePromise.then((response) => {
          // filter worklogs by 'started' date and user author
          var worklogs = response.worklogs.filter((worklog) => {
            return (
              worklog.started.indexOf(worklogDate) > -1 &&
              isWorklogFromUser(worklog)
            );
          });
          var promise = getWorklogObjects(key, worklogs);
          promises.push(promise);
          promise.then((arr) => {
            worklogsObjectArray = worklogsObjectArray.concat(arr);
          });
        });
      });
      Promise.all(promises)
        .then(() => {
          resolve(worklogsObjectArray);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  function getWorklog(worklogDate) {
    return searchForWorklogKeysByDate(worklogDate).then((keys) => {
      return getDetailedWorklogs(keys, worklogDate);
    });
  }

  const zeroPad = (num, places) => String(num).padStart(places, "0");

  function getDateInJiraFormat(dateStr) {
    let date;

    if (dateStr) {
      // Se dateStr é uma string no formato YYYY-MM-DD, criar data local
      if (typeof dateStr === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        // Criar data local para evitar interpretação UTC
        const [year, month, day] = dateStr.split("-").map(Number);
        date = new Date(year, month - 1, day, 10, 0, 0); // 10:00 AM local
      } else {
        date = new Date(dateStr);
      }
    } else {
      date = new Date();
    }

    // Usar fuso horário local para manter a data selecionada
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    const milliseconds = String(date.getMilliseconds()).padStart(3, "0");

    // Calcular offset do fuso horário local
    const timezoneOffset = date.getTimezoneOffset();
    const offsetHours = Math.floor(Math.abs(timezoneOffset) / 60);
    const offsetMinutes = Math.abs(timezoneOffset) % 60;
    const offsetSign = timezoneOffset <= 0 ? "+" : "-";
    const offsetString = `${offsetSign}${String(offsetHours).padStart(
      2,
      "0"
    )}${String(offsetMinutes).padStart(2, "0")}`;

    const jiraFormat = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}${offsetString}`;

    console.log(`Data formatada para Jira (fuso local): ${jiraFormat}`);
    console.log(`Data original: ${dateStr || "data atual"}`);
    console.log(`Data criada: ${date.toLocaleString()}`);
    console.log(
      `Fuso horário local: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`
    );
    return jiraFormat;
  }

  function convertCommentToADF(comment) {
    // Converter comentário para formato ADF (Atlassian Document Format)
    if (!comment || comment.trim() === "") {
      comment = "Work logged via extension";
    }

    // Limitar tamanho do comentário
    if (comment.length > 1000) {
      comment = comment.substring(0, 997) + "...";
    }

    return {
      type: "doc",
      version: 1,
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: comment,
            },
          ],
        },
      ],
    };
  }

  function logWork(worklog, date) {
    worklog.started = getDateInJiraFormat(date);

    // Converter comentário para formato ADF
    var commentADF = convertCommentToADF(worklog.comment);

    // Converter timeSpent para segundos
    var timeSpentSeconds = formatTimeSpentForAPI(worklog.timeSpent);

    var url = `${jiraOptions.jiraUrl.replace(/\/$/, "")}/rest/api/3/issue/${
      worklog.jira
    }/worklog`;

    // Usar formato correto da API v3
    var payload = {
      started: worklog.started,
      comment: commentADF,
      timeSpentSeconds: timeSpentSeconds,
    };

    var config = {
      headers: headers,
      method: "POST",
      url: url,
      data: payload,
    };

    console.log("Enviando worklog (formato v3):", {
      url: url,
      data: payload,
      headers: headers,
    });

    return request(config)
      .then(() => {
        return Promise.resolve(worklog);
      })
      .catch((error) => {
        console.error("Erro ao salvar worklog:", error);
        return Promise.reject(worklog);
      });
  }

  function normalizeTimeSpent(timeSpent) {
    // Normalizar formatos como "0h 26m" para "26m"
    var match = /(\d+)h\s+(\d+)m/.exec(timeSpent);
    if (match) {
      var hours = parseInt(match[1]);
      var minutes = parseInt(match[2]);
      if (hours === 0) {
        return minutes + "m";
      }
    }
    return timeSpent;
  }

  function tryTimeSpentFormats(timeSpentFormats, comment, url, worklog) {
    if (timeSpentFormats.length === 0) {
      // Se todos os formatos de timeSpent falharam, tentar timeSpentSeconds
      var timeSpentSeconds = formatTimeSpentForAPI(worklog.timeSpent);
      var payloadSeconds = {
        started: worklog.started,
        comment: comment,
        timeSpentSeconds: timeSpentSeconds,
      };

      var configSeconds = {
        headers: headers,
        method: "POST",
        url: url,
        data: payloadSeconds,
      };

      console.log("Tentando com timeSpentSeconds:", {
        url: url,
        data: payloadSeconds,
        headers: headers,
      });

      return request(configSeconds)
        .then(() => {
          return Promise.resolve(worklog);
        })
        .catch((error) => {
          console.error("Erro ao salvar worklog:", error);
          return Promise.reject(worklog);
        });
    }

    var timeSpent = timeSpentFormats.shift();
    var payload = {
      started: worklog.started,
      comment: comment,
      timeSpent: timeSpent,
    };

    var config = {
      headers: headers,
      method: "POST",
      url: url,
      data: payload,
    };

    console.log("Enviando worklog:", {
      url: url,
      data: payload,
      headers: headers,
    });

    return request(config)
      .then(() => {
        return Promise.resolve(worklog);
      })
      .catch((error) => {
        console.error(
          `Erro com timeSpent "${timeSpent}", tentando próximo formato:`,
          error
        );
        return tryTimeSpentFormats(timeSpentFormats, comment, url, worklog);
      });
  }

  function formatTimeSpentForAPI(timeSpent) {
    // Converter para segundos, que é mais confiável na API v3
    var totalMinutes = convertToMinutes(timeSpent);
    var totalSeconds = totalMinutes * 60;

    console.log(
      `Convertendo "${timeSpent}" para ${totalSeconds} segundos (${totalMinutes} minutos)`
    );
    return totalSeconds;
  }

  function convertToMinutes(timeSpent) {
    var totalMinutes = 0;
    var match;

    // Extrair horas
    if (timeSpent.indexOf("h") > -1) {
      match = /\b(\d+)h\b/.exec(timeSpent);
      if (match) {
        totalMinutes += parseInt(match[1]) * 60;
      }
    }

    // Extrair minutos
    if (timeSpent.indexOf("m") > -1) {
      match = /\b(\d+)m\b/.exec(timeSpent);
      if (match) {
        totalMinutes += parseInt(match[1]);
      }
    }

    return totalMinutes;
  }

  function convertToHours(timeSpent) {
    var totalHours = 0;
    var match;

    // Extrair horas
    if (timeSpent.indexOf("h") > -1) {
      match = /\b(\d+)h\b/.exec(timeSpent);
      if (match) {
        totalHours += parseInt(match[1]);
      }
    }

    // Extrair minutos e converter para horas
    if (timeSpent.indexOf("m") > -1) {
      match = /\b(\d+)m\b/.exec(timeSpent);
      if (match) {
        totalHours += parseInt(match[1]) / 60;
      }
    }

    return Math.round(totalHours * 100) / 100; // Arredondar para 2 casas decimais
  }

  function updateWorklog(worklog) {
    worklog = {
      comment: worklog.comment,
      jira: worklog.jira,
      logId: worklog.logId,
      timeSpent: worklog.timeSpent,
    };

    var url = `${jiraOptions.jiraUrl.replace(/\/$/, "")}/rest/api/3/issue/${
      worklog.jira
    }/worklog/${worklog.logId}`;
    var config = {
      headers: headers,
      method: "PUT",
      url: url,
      data: {
        started: worklog.started,
        comment: worklog.comment,
        timeSpent: worklog.timeSpent,
      },
    };
    return request(config)
      .then(() => {
        return Promise.resolve(worklog);
      })
      .catch(() => {
        return Promise.reject(worklog);
      });
  }

  function deleteWorklog(worklog) {
    worklog = {
      comment: worklog.comment,
      jira: worklog.jira,
      logId: worklog.logId,
      timeSpent: worklog.timeSpent,
    };

    var url = `${jiraOptions.jiraUrl.replace(/\/$/, "")}/rest/api/3/issue/${
      worklog.jira
    }/worklog/${worklog.logId}`;
    var config = {
      headers: headers,
      method: "DELETE",
      url: url,
    };
    return request(config)
      .then(() => {
        return Promise.resolve(worklog);
      })
      .catch(() => {
        return Promise.reject(worklog);
      });
  }

  function configureHeaders(jiraOptions) {
    // Limpar headers de autenticação anteriores
    delete headers.Authorization;
    delete headers.app_token;

    if (jiraOptions.user && jiraOptions.password) {
      var b64 = btoa(`${jiraOptions.user}:${jiraOptions.password}`);
      headers.Authorization = `Basic ${b64}`;
    } else if (jiraOptions.token) {
      headers.Authorization = `Bearer ${jiraOptions.token}`;
    }
  }

  function setJiraOptions(options) {
    jiraOptions = options;
    configureHeaders(options);
    // console.log(jiraOptions);
  }

  function getJiraUrl(jiraNumber) {
    if (!jiraNumber) {
      return "";
    }
    return `${jiraOptions.jiraUrl}/browse/${jiraNumber}`;
  }

  function init() {
    return new Promise((resolve, reject) => {
      chrome.storage.sync.get(
        {
          jiraOptions: {},
        },
        function (items) {
          // console.log(items);
          setJiraOptions(items.jiraOptions);
          testConnection(items.jiraOptions).then(resolve).catch(reject);
        }
      );
    });
  }

  window.JiraHelper = {
    init: init,
    getWorklog: getWorklog,
    logWork: logWork,
    updateWorklog: updateWorklog,
    deleteWorklog: deleteWorklog,
    testConnection: testConnection,
    getJiraUrl: getJiraUrl,
    getDateInJiraFormat,
  };
})(window.chrome);

if (typeof module !== "undefined") {
  module.exports = window.JiraHelper;
}
