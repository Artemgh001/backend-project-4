import { downloadResource, fetch } from "./fetchpage.js";
import { formatResource, format } from "./formatter.js";
import { saveResource } from "./savefile.js";
import { getResourceUrl, replaceResources } from "./searchImg.js";
import debug from "debug";
import fspromises from "node:fs/promises";
import path from "node:path";
import Listr from "listr";
const log = debug("page-loader:download");
const logResource = debug("page-loader:resource");
const logSave = debug("page-loader:save");

function downloadAndSave(url, dirPath, dirName) {
  const name = formatResource(url);
  const filepath = path.join(dirPath, name);
  const htmlPath = path.join(dirName, name);
  return downloadResource(url)
    .then((data) => saveResource(filepath, data))
    .then(() => {
      logSave(`Resource save to ${filepath}`);
      return { url, htmlPath };
    });
}

export function downLoadImg(pageUrl, outputDir) {
  log(`Starting download ${pageUrl}`);
  const dirName = format(pageUrl).replace(".html", "_files");
  const dirPath = path.join(outputDir, dirName);
  let html;

  return fetch(pageUrl)
    .then((data) => {
      html = data;
      return fspromises.mkdir(dirPath, { recursive: true }).catch((error) => {
        const newError = new Error(`Ошибка создания дирректории ${dirPath}`, {
          cause: error,
        });
        throw newError;
      });
    })
    .then(() => {
      const list = getResourceUrl(html, pageUrl);
      logResource(`resources Found ${list.length} local resources`);
      const results = [];
      const arrPromise = list.map((item) => {
        log(`resources download ${item}`);
        return {
          title: `Скачивание ресурсов ${item}`,
          task: () =>
            downloadAndSave(item, dirPath, dirName).then((res) =>
              results.push(res),
            ),
        };
      });
      return new Listr(arrPromise, { concurrent: true })
        .run()
        .then(() => results);
    })
    .then((result) => {
      log(`download resources successful`);
      return result.reduce((acc, item) => {
        acc[item.url] = item.htmlPath;
        return acc;
      }, {});
    })
    .then((map) => replaceResources(html, pageUrl, map))
    .then((newHtml) =>
      saveResource(path.join(outputDir, format(pageUrl)), newHtml),
    )
    .then((data) => {
      logSave(`Html save in ${path.join(outputDir, format(pageUrl))}`);
      return data;
    });
}
