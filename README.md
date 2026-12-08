# File Manager

A lightweight command-based file management application built with
Node.js and TypeScript. The application monitors a command file
and performs file system operations based on its content.

## Features

- Create files
- Delete files
- Rename files
- Append content to files
- Monitor file changes in real time
- Prevent duplicate command execution
- Handle file system errors

## Technologies

- Node.js
- TypeScript
- File System API (fs/promises)
- EventEmitter
- Buffer
- TSX

## Getting Started

Install dependencies:

```bash
npm install
```

Run the application in development mode:

```bash
npm run dev
```

Build the project:

```bash
npm run build
```

Run the compiled application:

```bash
npm start
```

Check TypeScript types:

```bash
npm run typecheck
```

## Usage

Open the `command.txt` file in the project root, enter a command,
and save the file. The application will detect the change
and execute the corresponding file operation.

### Available Commands

| Operation      | Command                                         |
| -------------- | ----------------------------------------------- |
| Create a file  | `create a file test.txt`                        |
| Delete a file  | `delete the file test.txt`                      |
| Rename a file  | `rename the file test.txt to example.txt`       |
| Append content | `add to the file test.txt this content: Hello!` |

Enter only one command at a time and replace the previous command
before executing a new one.

To repeat an identical command, clear and save `command.txt` before
entering the command again.

Use test files when experimenting with file operations.
