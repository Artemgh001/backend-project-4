import { createRequire } from "module";
const require = createRequire(import.meta.url);
require("axios-debug-log");
const axios = require("axios");

export function fetch(url) {
  return axios
    .get(url, {
      validateStatus: function (status) {
        return status === 200;
      },
    })
    .then((response) => response.data)
    .catch((error) => {
      const newError = new Error(`Не удалось загрузить страницу ${url}`, {
        cause: error,
      });
      throw newError;
    });
}

export function downloadResource(url) {
  return axios
    .get(url, {
      responseType: "arraybuffer",
      validateStatus: function (status) {
        return status === 200;
      },
    })
    .then((response) => response.data)
    .catch((error) => {
      const newError = new Error(`Не удалось скачать ресурс ${url}`, {
        cause: error,
      });
      throw newError;
    });
}
