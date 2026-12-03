#!/usr/bin/env node
import { Command } from "commander";
import { downLoadImg } from "../src/downloadImages.js";
const program = new Command();

program
  .name("page-loader")
  .description("Page loader utility")
  .version("1.0.0")
  .option("-o, --output [dir]", "output dir", process.cwd())
  .argument("<url>")
  .action((url, option) => {
    downLoadImg(url, option.output)
      .then((p) => console.log(p))
      .catch((error) => {
        process.exitCode = 1;
        console.error(error.message);
      });
  });

program.parse();
