// tsc only compiles .ts files, so it never copies the generated Prisma
// client's native query engine binary (.node) into dist/generated - without
// it, the compiled client can't find its engine at runtime. Run after build.
const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "..", "generated", "prisma");
const destDir = path.join(__dirname, "..", "dist", "generated", "prisma");

function copyEngineFiles(dir, relative = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const srcPath = path.join(dir, entry.name);
    const relPath = path.join(relative, entry.name);
    if (entry.isDirectory()) {
      copyEngineFiles(srcPath, relPath);
    } else if (entry.name.endsWith(".node")) {
      const destPath = path.join(destDir, relPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyEngineFiles(srcDir);
