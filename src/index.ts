import * as fs from "node:fs/promises";
import type { FileHandle } from "node:fs/promises";
import type { EventEmitter } from "node:events";

(async () => {
  // commands
  const CREATE_FILE = "create a file";
  const DELETE_FILE = "delete the file";
  const RENAME_FILE = "rename the file";
  const ADD_TO_FILE = "add to the file";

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

  const renameFile = async (
    oldPath: string,
    newPath: string,
  ): Promise<void> => {
    try {
      await fs.rename(oldPath, newPath);

      console.log("The file was successfully renamed.");
    } catch (e) {
      if (e instanceof Error && "code" in e && e.code === "ENOENT") {
        console.log(
          "No file at this path to rename, or the destination doesn't exist.",
        );
      } else {
        console.log("An error occurred while renaming the file:");
        console.log(e);
      }
    }
  };

  const addToFile = async (path: string, content: string): Promise<void> => {
    try {
      const fileHandle = await fs.open(path, "a");

      await fileHandle.write(content);
      await fileHandle.close();

      console.log("The content was added successfully.");
    } catch (e) {
      console.log("An error occurred while adding content to the file:");
      console.log(e);
    }
  };

  const commandFileHandler = (await fs.open(
    "./command.txt",
    "r",
  )) as FileHandle & EventEmitter;

  let previousCommand: string | undefined;

  commandFileHandler.on("change", async () => {
    // get the size of our file
    const size = (await commandFileHandler.stat()).size;

    // allocate our buffer with the size of the file
    const buff = Buffer.alloc(size);

    const offset = 0;
    const length = buff.byteLength;
    const position = 0;

    const { bytesRead } = await commandFileHandler.read(
      buff,
      offset,
      length,
      position,
    );

    const command = buff.toString("utf-8", 0, bytesRead);

    // prevent duplicate command execution
    if (previousCommand === command) return;

    previousCommand = command;

    // create a file:
    // create a file <path>
    if (command.includes(CREATE_FILE)) {
      const filePath = command.substring(CREATE_FILE.length + 1).trim();

      await createFile(filePath);
    }

    // delete a file:
    // delete the file <path>
    if (command.includes(DELETE_FILE)) {
      const filePath = command.substring(DELETE_FILE.length + 1).trim();

      await deleteFile(filePath);
    }

    // rename file:
    // rename the file <path> to <new-path>
    if (command.includes(RENAME_FILE)) {
      const _idx = command.indexOf(" to ");

      const oldFilePath = command
        .substring(RENAME_FILE.length + 1, _idx)
        .trim();

      const newFilePath = command.substring(_idx + 4).trim();

      await renameFile(oldFilePath, newFilePath);
    }

    // add to file:
    // add to the file <path> this content: <content>
    if (command.includes(ADD_TO_FILE)) {
      const _idx = command.indexOf(" this content: ");

      const filePath = command.substring(ADD_TO_FILE.length + 1, _idx).trim();

      const content = command.substring(_idx + 15);

      await addToFile(filePath, content);
    }
  });

  // watcher
  const watcher = fs.watch("./command.txt");

  for await (const event of watcher) {
    if (event.eventType === "change") {
      commandFileHandler.emit("change");
    }
  }
})();
