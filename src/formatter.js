import path from "node:path";

export function format(url) {
  const newUrl = url.replace(/^https?\:\/\//i, "").replace(/[^a-z0-9]/gi, "-");
  return `${newUrl}.html`;
}

export function formatResource(url) {
  const urr = new URL(url);
  let fr = path.extname(urr.pathname);
  let base = `${urr.hostname}${urr.pathname}`;
  if (fr) {
    base = base.slice(0, -fr.length);
  } else {
    fr = ".html";
  }
  const name = base.replace(/[^a-z0-9]/gi, "-").slice(0, 200);
  return `${name}${fr}`;
}
