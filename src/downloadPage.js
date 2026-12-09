import { getData } from "./fetchpage.js";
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
  return getData(url, "arraybuffer")
    .then((data) => saveResource(filepath, data))
    .then(() => {
      logSave(`Resource save to ${filepath}`);
      return { url, htmlPath };
    });
}

export function downLoad(pageUrl, outputDir = process.cwd()) {
  log(`Starting download ${pageUrl}`);
  const dirName = format(pageUrl).replace(".html", "_files");
  const dirPath = path.join(outputDir, dirName);

  return getData(pageUrl)
    .then((data) => {
      const html = data;
      return fspromises
        .mkdir(dirPath)
        .catch((error) => {
          const newError = new Error(`Ошибка создания директории ${dirPath}`, {
            cause: error,
          });
          throw newError;
        })
        .then(() => {
          return html;
        });
    })
    .then((data) => {
      const html = data;
      const list = getResourceUrl(html, pageUrl);
      logResource(`resources Found ${list.length} local resources`);
      const ctx = {
        results: [],
        html,
      };
      const arrPromise = list.map((item) => {
        log(`resources download ${item}`);
        return {
          title: `Скачивание ресурсов ${item}`,
          task: (ctx) =>
            downloadAndSave(item, dirPath, dirName).then((res) =>
              ctx.results.push(res),
            ),
        };
      });
      return new Listr(arrPromise, { concurrent: true }).run(ctx);
    })
    .then(({ results, html }) => {
      log(`download resources successful`);
      return {
        map: results.reduce((acc, item) => {
          acc[item.url] = item.htmlPath;
          return acc;
        }, {}),
        html,
      };
    })
    .then(({ html, map }) => {
      return replaceResources(html, pageUrl, map);
    })
    .then((newHtml) => {
      const filepath = path.join(outputDir, format(pageUrl));
      return saveResource(filepath, newHtml);
    })
    .then((data) => {
      logSave(`Html save in ${path.join(outputDir, format(pageUrl))}`);
      return data;
    });
}
