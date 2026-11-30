const fs = require('fs').promises;
const path = require('path');

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

(async () => {
  const frontEndPath = path.join(__dirname, '..', 'Front-End');
  const htmlPath = path.join(frontEndPath, 'html');
  const dest = path.join(__dirname, '..', 'dist');
  try {
    await fs.rm(dest, { recursive: true, force: true });
    await copyDir(frontEndPath, dest);
    await copyDir(htmlPath, dest);
    console.log('Build completed: dist/ created');
  } catch (err) {
    console.error('Build failed:', err);
    process.exit(1);
  }
})();