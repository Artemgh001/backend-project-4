import { expect, test, beforeEach, afterEach, describe } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "path";
import nock from "nock";
import { downLoad } from "../src/downloadPage.js";
import {
  getUrl,
  isLocal,
  getResourceUrl,
  replaceResources,
} from "../src/searchImg.js";

import { saveResource } from "../src/savefile.js";

const getFixturePath = (filename) =>
  path.resolve(import.meta.dirname, "../__fixtures__/", filename);

test("testing Url", () => {
  expect(getUrl("/courses", "https://ru.hexlet.io")).toBe(
    "https://ru.hexlet.io/courses",
  );
  expect(getUrl("page", "https://google.com")).toBe("https://google.com/page");
  expect(getUrl("page", "https://example.com/page")).toBe(
    "https://example.com/page",
  );
});

test("true or false", () => {
  expect(isLocal("https://google.com", "https://google.com/page")).toBe(true);
  expect(isLocal("htt://google.com", "htt://google.com/page")).toBe(false);
  expect(isLocal("https://google.ru", "https://google.com/page")).toBe(false);
  expect(isLocal("ftp://google.com", "ftp://google.com/page")).toBe(false);
});

test("testing changes", async () => {
  const fixturePath = getFixturePath("htmll.html");
  const html = await fs.readFile(fixturePath, "utf-8");
  expect(getResourceUrl(html, "https://example.com/courses")).toEqual([
    "https://example.com/images/photo.png",
    "https://example.com/js/app.js",
    "https://example.com/css/style.css",
  ]);
});
const map = {
  "https://example.com/images/photo.png": "example-com-images-photo.png",
  "https://example.com/js/app.js": "example-com-js-app.js",
  "https://example.com/css/style.css": "example-com-css-style.css",
};

const normalize = (html) =>
  html
    .replace(/\s+/g, "")
    .replace(/\/>/g, ">")
    .replace(/<!doctype/gi, "<!doctype");
test("testing replaceResource", async () => {
  const filePath = getFixturePath("htmll.html");
  const filePathRes = getFixturePath("newhtml.html");
  const html = await fs.readFile(filePath, "utf8");
  const htmlRes = await fs.readFile(filePathRes, "utf8");
  expect(
    normalize(replaceResources(html, "https://example.com/courses", map)),
  ).toEqual(normalize(htmlRes));
});
describe("testing download", () => {
  let outputDir;
  beforeEach(async () => {
    outputDir = await fs.mkdtemp(path.join(os.tmpdir(), "page-loader-"));
  });

  test("testing download", async () => {
    const html = await fs.readFile(getFixturePath("oldcourses.html"), "utf8");
    const image = await fs.readFile(getFixturePath("picture-test.png"));
    const expectedHtml = await fs.readFile(
      getFixturePath("newoldcourses.html"),
      "utf8",
    );
    nock("https://ru.hexlet.io")
      .get("/courses")
      .twice()
      .reply(200, html)
      .get("/assets/application.css")
      .reply(200, "body {color : red}")
      .get("/assets/professions/nodejs.png")
      .reply(200, image)
      .get("/packs/js/runtime.js")
      .reply(200, "const numb = 5");
    const result = await downLoad("https://ru.hexlet.io/courses", outputDir);
    await expect(
      fs.access(path.join(outputDir, "ru-hexlet-io-courses.html")),
    ).resolves.toBeUndefined();
    const actualHtml = await fs.readFile(result, "utf8");
    expect(normalize(actualHtml)).toEqual(normalize(expectedHtml));
    expect(nock.isDone()).toBe(true);
  });

  test("Catch error 404", async () => {
    const status = 404;
    nock("https://ru.hexlet.io")
      .get("/courses")
      .reply(404, "Сервер не отвечает");
    await expect(
      downLoad("https://ru.hexlet.io/courses", outputDir),
    ).rejects.toMatchObject({ cause: { response: { status } } });
    expect(nock.isDone()).toBe(true);
  });
  test("rejects when one of the resources returns 404", async () => {
    const html = await fs.readFile(getFixturePath("oldcourses.html"), "utf8");
    const image = await fs.readFile(getFixturePath("picture-test.png"));
    const status = 404;
    nock("https://ru.hexlet.io")
      .get("/courses")
      .twice()
      .reply(200, html)
      .get("/assets/application.css")
      .reply(404)
      .get("/assets/professions/nodejs.png")
      .reply(200, image)
      .get("/packs/js/runtime.js")
      .reply(200, "const numb = 5");
    await expect(
      downLoad("https://ru.hexlet.io/courses", outputDir),
    ).rejects.toMatchObject({
      message: expect.stringContaining(
        "https://ru.hexlet.io/assets/application.css",
      ),
      cause: { response: { status } },
    });
    expect(nock.isDone()).toBe(true);
  });
  test("Connection refused", async () => {
    nock("https://ru.hexlet.io")
      .get("/courses")
      .replyWithError(
        Object.assign(new Error("Connection refused"), {
          code: "ECONNREFUSED",
        }),
      );
    await expect(
      downLoad("https://ru.hexlet.io/courses", outputDir),
    ).rejects.toMatchObject({
      cause: {
        code: "ECONNREFUSED",
      },
    });
    expect(nock.isDone()).toBe(true);
  });
  test("rejects when output directory is a file", async () => {
    await fs.rm(outputDir, { recursive: true, force: true });
    await fs.writeFile(outputDir, "hi");
    const html = await fs.readFile(getFixturePath("oldcourses.html"), "utf8");
    nock("https://ru.hexlet.io").get("/courses").reply(200, html);
    await expect(
      downLoad("https://ru.hexlet.io/courses", outputDir),
    ).rejects.toMatchObject({
      cause: {
        code: "ENOTDIR",
      },
    });
    expect(nock.isDone()).toBe(true);
  });
  test("throws an error when file cannot be saved", async () => {
    const savedFile = saveResource(
      "/tmp/nonexistent-directory/file.html",
      "hello",
    );
    await expect(savedFile).rejects.toMatchObject({
      cause: {
        code: "ENOENT",
      },
    });
    await expect(savedFile).rejects.toThrow(
      "Не удалось сохранить файл /tmp/nonexistent-directory/file.html",
    );
  });
  afterEach(async () => {
    await fs.rm(outputDir, { recursive: true, force: true });
    nock.cleanAll();
  });
});
