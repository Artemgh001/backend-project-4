import fspromises from "node:fs/promises";

export function save(filepath, content) {
  return fspromises.writeFile(filepath, content).then(() => filepath);
}

export function saveResource(filePath, data) {
  return fspromises.writeFile(filePath, data).then(() => filePath);
}
