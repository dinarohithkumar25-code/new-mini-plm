const fs = require('fs');
const path = require('path');
const git = require('./backend/node_modules/isomorphic-git');
const http = require('./backend/node_modules/isomorphic-git/http/node');

const projectDir = path.join(__dirname);
const remoteUrl = 'https://github.com/dinarohithkumar25-code/new-mini-plm.git';

async function pushToGithub() {
  console.log('🚀 Initializing Git repository...');
  
  // Initialize repository
  await git.init({ fs, dir: projectDir });

  console.log('📦 Staging files for commit...');
  
  // List files to add excluding node_modules, .git, db files
  function getFiles(dir, baseDir = '') {
    let results = [];
    const list = fs.readdirSync(dir);
    for (const file of list) {
      if (file === 'node_modules' || file === '.git' || file === 'dist' || file.endsWith('.sqlite') || file.endsWith('.db')) continue;
      const filePath = path.join(dir, file);
      const relPath = path.join(baseDir, file).replace(/\\/g, '/');
      const stat = fs.statSync(filePath);
      if (stat && stat.isDirectory()) {
        results = results.concat(getFiles(filePath, relPath));
      } else {
        results.push(relPath);
      }
    }
    return results;
  }

  const files = getFiles(projectDir);

  for (const filepath of files) {
    await git.add({ fs, dir: projectDir, filepath });
  }

  console.log(`✅ Staged ${files.length} files. Creating initial commit...`);

  const sha = await git.commit({
    fs,
    dir: projectDir,
    author: {
      name: 'Dina Rohith Kumar',
      email: 'dinarohithkumar25@gmail.com',
    },
    message: 'Initial commit: Complete MiniPLM Full-Stack Application'
  });

  console.log(`🎉 Created commit: ${sha}`);

  // Set branch to main
  await git.branch({ fs, dir: projectDir, ref: 'main', checkout: true, force: true });

  console.log(`🔗 Setting remote origin to ${remoteUrl}...`);
  await git.addRemote({ fs, dir: projectDir, remote: 'origin', url: remoteUrl, force: true });

  console.log('📡 Pushing code to GitHub main branch...');
  
  try {
    await git.push({
      fs,
      http,
      dir: projectDir,
      remote: 'origin',
      ref: 'main',
      onAuth: () => ({ username: process.env.GITHUB_TOKEN || '' }),
    });
    console.log('✨ Successfully pushed project to GitHub!');
  } catch (err) {
    console.log('\n⚠️ Push requires GitHub authentication. Run standard git push or enter credentials when prompted:');
    console.log('Command: git push -u origin main');
  }
}

pushToGithub().catch(console.error);
