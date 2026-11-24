import { downloadResource, fetch } from "./fetchpage.js";
import { formatResource, format } from "./formatter.js";
import { saveResource } from "./savefile.js";
import { getImageUrls, replaceImages } from "./searchImg.js";
import fspromises from "node:fs/promises";
import path from "node:path";

function downloadAndSave(url, dirPath, dirName) {
  const name = formatResource(url);
  const filepath = path.join(dirPath, name);
  const htmlPath = path.join(dirName, name);
  return downloadResource(url)
    .then((data) => saveResource(filepath, data))
    .then(() => {
      return { url, htmlPath };
    });
}

export function downLoadImg(pageUrl, outputDir) {
  const dirName = format(pageUrl).replace(".html", "_files");
  const dirPath = path.join(outputDir, dirName);
  let html;

  return fetch(pageUrl)
    .then((data) => {
      html = data;
      return fspromises.mkdir(dirPath, { recursive: true });
    })
    .then(() => {
      const list = getImageUrls(html, pageUrl);
      const arrPromise = list.map((item) =>
        downloadAndSave(item, dirPath, dirName),
      );
      return Promise.all(arrPromise);
    })
    .then((result) => {
      return result.reduce((acc, item) => {
        acc[item.url] = item.htmlPath;
        return acc;
      }, {});
    })
    .then((map) => replaceImages(html, pageUrl, map))
    .then((newHtml) =>
      saveResource(path.join(outputDir, format(pageUrl)), newHtml),
    );
}
