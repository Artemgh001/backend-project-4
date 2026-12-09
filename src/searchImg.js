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

function getAttrName(attrName) {
  if (attrName === "link") {
    return "href";
  } else {
    return "src";
  }
}
export function getResourceUrl(html, pageUrl) {
  const $ = cheerio.load(html);
  const node = $("img[src], script[src], link[href]");
  let array = [];
  for (const item of node) {
    const attrName = getAttrName(item.name);
    const src = $(item).attr(attrName);
    if (!src) continue;
    const fullPath = getUrl(src, pageUrl);
    if (isLocal(fullPath, pageUrl)) {
      array.push(fullPath);
    }
  }
  return [...new Set(array)];
}

export function replaceResources(html, pageUrl, map) {
  const $ = cheerio.load(html);
  const node = $("img[src], script[src], link[href]");
  for (const item of node) {
    const attrName = getAttrName(item.name);
    const src = $(item).attr(attrName);
    if (!src) continue;
    const fullUrl = getUrl(src, pageUrl);
    const localPath = map[fullUrl];
    if (!localPath) continue;
    $(item).attr(attrName, localPath);
  }
  return $.html();
}
