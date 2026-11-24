import * as cheerio from "cheerio";

export function getImages(html) {
  const $ = cheerio.load(html);
  const images = $("img[src]");
  let mas = [];
  for (const i of images) {
    mas.push($(i).attr("src"));
  }
  return mas;
}

export function getUrl(src, pageUrl) {
  const ur = new URL(src, pageUrl);
  return ur.href;
}

export function getImageUrls(html, pageUrl) {
  const img = getImages(html);
  const mass = img.map((item) => getUrl(item, pageUrl));
  return mass;
}

export function replaceImages(html, pageUrl, map) {
  const $ = cheerio.load(html);
  const images = $("img[src]");

  for (const i of images) {
    const src = $(i).attr("src");
    const fullUrl = getUrl(src, pageUrl);
    const localPath = map[fullUrl];
    if (!localPath) continue;
    $(i).attr("src", localPath);
  }
  return $.html();
}

export function isLocal(resourceUrl, pageUrl) {
  const resourceUrlData = new URL(resourceUrl);
  const pageUrlData = new URL(pageUrl);
  if (
    resourceUrlData.protocol !== "http:" ||
    resourceUrlData.protocol !== "https:"
  ) {
    return false;
  }
  if (resourceUrlData.hostname !== pageUrlData.hostname) {
    return false;
  }
  return true;
}
