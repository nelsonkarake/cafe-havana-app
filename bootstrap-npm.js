const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const TGZ = path.join(require('os').tmpdir(), 'npm.tgz');
const DEST = 'C:\\Users\\Personal\\.npm-global';

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    function get(u) {
      https.get(u, res => {
        if (res.statusCode === 301 || res.statusCode === 302) return get(res.headers.location);
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(); });
      }).on('error', reject);
    }
    get(url);
  });
}

(async () => {
  console.log('Downloading npm...');
  await download('https://registry.npmjs.org/npm/-/npm-10.9.2.tgz', TGZ);
  console.log('Extracting...');
  if (!fs.existsSync(DEST)) fs.mkdirSync(DEST, { recursive: true });
  execSync(`tar -xzf "${TGZ}" -C "${DEST}"`, { stdio: 'inherit' });
  // npm extracts to package/ subfolder
  const npmBin = path.join(DEST, 'package', 'bin', 'npm-cli.js');
  console.log('npm-cli.js at:', npmBin, '- exists:', fs.existsSync(npmBin));
  console.log('Done. Run: node ' + npmBin + ' install');
})().catch(console.error);
