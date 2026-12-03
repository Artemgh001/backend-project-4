import * as cheerio from "cheerio";

export function getUrl(src, pageUrl) {
  const ur = new URL(src, pageUrl);
  return ur.href;
}

export function isLocal(resourceUrl, pageUrl) {
  const resourceUrlData = new URL(resourceUrl);
  const pageUrlData = new URL(pageUrl);
  if (
    resourceUrlData.protocol !== "http:" &&
    resourceUrlData.protocol !== "https:"
  ) {
    return false;
  }
  if (resourceUrlData.hostname !== pageUrlData.hostname) {
    return false;
  }
  return true;
}

function getAttrName(tegName) {
  if (tegName === "link") {
    return "href";
  } else {
    return "src";
  }
}
export function getResourceUrl(html, pageUrl) {
  const $ = cheerio.load(html);
  const node = $("img[src], script[src], link[href]");
  let mas = [];
  for (const i of node) {
    const attrName = getAttrName(i.name);
    const src = $(i).attr(attrName);
    if (!src) continue;
    const fullPath = getUrl(src, pageUrl);
    if (isLocal(fullPath, pageUrl)) {
      mas.push(fullPath);
    }
  }
  return [...new Set(mas)];
}

export function replaceResources(html, pageUrl, map) {
  const $ = cheerio.load(html);
  const node = $("img[src], script[src], link[href]");
  for (const i of node) {
    const attrName = getAttrName(i.name);
    const src = $(i).attr(attrName);
    if (!src) continue;
    const fullUrl = getUrl(src, pageUrl);
    const localPath = map[fullUrl];
    if (!localPath) continue;
    $(i).attr(attrName, localPath);
  }
  return $.html();
}
