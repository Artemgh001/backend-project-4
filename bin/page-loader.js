#!/usr/bin/env node
import { Command } from "commander";
import { downLoad } from "../src/downloadPage.js";
const program = new Command();

program
  .name("page-loader")
  .description("Page loader utility")
  .version("1.0.0")
  .option("-o, --output [dir]", "output dir")
  .argument("<url>")
  .action((url, option) => {
    downLoad(url, option.output)
      .then((p) => console.log(p))
      .catch((error) => {
        process.exitCode = 1;
        console.error(error.message);
      });
  });

program.parse();
