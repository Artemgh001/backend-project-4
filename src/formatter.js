import path from "node:path";

export function format(url) {
  const newURL = new URL(url);
  const pageUrl = `${newURL.hostname}${newURL.pathname}`;
  const fileName = pageUrl.replace(/\/$/, "").replace(/[^a-z0-9]/gi, "-");
  return `${fileName}.html`;
}

export function formatResource(url) {
  const newUrl = new URL(url);
  let extName = path.extname(newUrl.pathname);
  let base = `${newUrl.hostname}${newUrl.pathname}`;
  if (extName) {
    base = base.slice(0, -extName.length);
  } else {
    extName = ".html";
  }
  const name = base.replace(/[^a-z0-9]/gi, "-").slice(0, 200);
  return `${name}${extName}`;
}
