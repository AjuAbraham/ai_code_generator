import { exec } from "child_process";
import fs from "fs";
export const executeCommand = async (cmd) => {
  return new Promise((resolve, reject) => {
    try {
      exec(cmd, (err, stdout, stderr) => {
        if (err) {
          return reject(err);
        }
        resolve(`Executed successfully`);
      });
    } catch (error) {
      console.log("error ", err);
    }
  });
};
export function createFile({ path, content }) {
  fs.writeFileSync(path, content, "utf8");
  return { success: true, path };
}

export const toolMap = {
  executeCommand: executeCommand,
  createFile: createFile,
};
