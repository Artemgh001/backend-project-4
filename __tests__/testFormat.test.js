import { format } from "./src/formatter.js";
import { save } from "./src/savefile.js";
import { fetch } from "./src/fetchpage.js";
import { expect, test, beforeEach } from "vitest";
import fs from "node:fs/promises";
import nock from "nock";

test("format converts url to filename", () => {
  expect(format("https://ru.hexlet.io/courses")).toBe(
    "ru-hexlet-io-courses.html",
  );
  expect(format("https://ru.2hexlet1.io/courses")).toBe(
    "ru-2hexlet1-io-courses.html",
  );
});

/*const filepath = path.join(os.tmpdir(), "lines.txt");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getFixturePath = (filename) =>
  path.resolve(__dirname, "../__fixtures__/", filename);

beforeEach(async () => {
  await fs.copyFile(getFixturePath("coplog.txt"), filepath);
});*/

const content = "hello";
test("write", async () => {
  await save(filepath, content);
  const actual = await fs.readFile(filepath, "utf-8");
  expect(actual).toBe(content);
});

nock.disableNetConnect();
test("fetchpage", async () => {
  nock("https://ru.hexlet.io").get("/courses").reply(200, "<html>hello</html>");
  const name = await fetch("https://ru.hexlet.io/courses");
  expect(name).toEqual("<html>hello</html>");
});
