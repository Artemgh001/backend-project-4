import axios from "axios";

export function getData(url, responseType = "text") {
  return axios
    .get(url, {
      responseType,
      validateStatus: function (status) {
        return status === 200;
      },
    })
    .then((response) => response.data)
    .catch((error) => {
      let errorText;
      if (responseType === "text") {
        errorText = "Не удалось загрузить страницу";
      } else {
        errorText = "Не удалось скачать ресурс";
      }
      const newError = new Error(`${errorText} ${url}`, {
        cause: error,
      });
      throw newError;
    });
}
