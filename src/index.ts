import * as fs from "node:fs/promises";
import type { FileHandle } from "node:fs/promises";
import type { EventEmitter } from "node:events";

(async () => {
  const CREATE_FILE = "create a file";
  const DELETE_FILE = "delete the file";

  const createFile = async (path: string): Promise<void> => {
    try {
      const existingFileHandle = await fs.open(path, "r");
      await existingFileHandle.close();

      return console.log(`The file ${path} already exists.`);
    } catch (e) {
      const newFileHandle = await fs.open(path, "w");

      console.log("A new file was successfully created.");

      await newFileHandle.close();
    }
  };

  const deleteFile = async (path: string): Promise<void> => {
    try {
      await fs.unlink(path);

      console.log("The file was successfully removed.");
    } catch (e) {
      if (e instanceof Error && "code" in e && e.code === "ENOENT") {
        console.log("No file at this path to remove.");
      } else {
        console.log("An error occurred while removing the file:");
        console.log(e);
      }
    }
  };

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

    if (command.includes(CREATE_FILE)) {
      const filePath = command.substring(CREATE_FILE.length + 1).trim();

      createFile(filePath);
    }

    if (command.includes(DELETE_FILE)) {
      const filePath = command.substring(DELETE_FILE.length + 1).trim();


      deleteFile(filePath);
    }
  });

  const watcher = fs.watch("./command.txt");

  for await (const event of watcher) {
    if (event.eventType === "change") {
      commandFileHandler.emit("change");
    }
  }
})();
