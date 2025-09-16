import archiver from 'archiver';
import fs from 'fs';

async function packageExtension() {
  const output = fs.createWriteStream('jiraclock.zip');
  const archive = archiver('zip', { zlib: { level: 9 } });

  return new Promise((resolve, reject) => {
    output.on('close', () => {
      console.log(
        `✅ Extensão empacotada: jiraclock.zip (${archive.pointer()} bytes)`
      );
      resolve();
    });

    archive.on('error', err => {
      reject(err);
    });

    archive.pipe(output);

    // Adicionar todos os arquivos do dist
    archive.directory('dist/', false);

    // Adicionar arquivos adicionais
    archive.file('README.md', { name: 'README.md' });
    archive.file('package.json', { name: 'package.json' });
    archive.file('LICENSE.md', { name: 'LICENSE.md' });

    archive.finalize();
  });
}

packageExtension().catch(console.error);
