import * as fs from "node:fs/promises";
import type { FileHandle } from "node:fs/promises";
import type { EventEmitter } from "node:events";

(async () => {
  const commandFileHandler = (await fs.open(
    "./command.txt",
    "r",
  )) as FileHandle & EventEmitter;

  commandFileHandler.on("change", async () => {
    const size = (await commandFileHandler.stat()).size;

    const buff = Buffer.alloc(size);

    const offset = 0;

    const length = buff.byteLength;

    const position = 0;

    await commandFileHandler.read(buff, offset, length, position);

    const command = buff.toString("utf-8");

    console.log(command);
  });

  const watcher = fs.watch("./command.txt");

  for await (const event of watcher) {
    if (event.eventType === "change") {
      commandFileHandler.emit("change");
    }
  }
})();
