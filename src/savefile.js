import fspromises from "node:fs/promises";

export function saveResource(filePath, data) {
  return fspromises
    .writeFile(filePath, data)
    .then(() => filePath)
    .catch((error) => {
      const newError = new Error(`Не удалось сохранить файл ${filePath}`, {
        cause: error,
      });
      throw newError;
    });
}
