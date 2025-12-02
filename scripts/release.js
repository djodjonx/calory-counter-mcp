import { execSync } from 'node:child_process';
import process from 'node:process';

function run(command) {
  try {
    execSync(command, { stdio: 'inherit' });
  } catch (error) {
    process.exit(1);
  }
}

function getOutput(command) {
  try {
    return execSync(command, { encoding: 'utf8' }).trim();
  } catch (error) {
    return '';
  }
}

console.log('🔍 Checking git status...');
const gitStatus = getOutput('git status --porcelain');

if (gitStatus) {
  console.error('❌ Error: Working directory is not clean. Please commit or stash changes.');
  process.exit(1);
}

// Pass arguments to standard-version (e.g. --dry-run, --first-release)
const args = process.argv.slice(2).join(' ');

console.log('📦 Running standard-version...');
run(`npx standard-version ${args}`);

// Check if it was a dry run to avoid pushing
if (args.includes('--dry-run')) {
  console.log('----------------------------------------------------------------');
  console.log('✅ Dry run complete.');
  process.exit(0);
}

const branch = getOutput('git rev-parse --abbrev-ref HEAD');

console.log(`🚀 Pushing changes and tags to origin/${branch}...`);
run(`git push origin ${branch} --follow-tags`);

console.log('----------------------------------------------------------------');
console.log('✅ Release process complete.');
console.log('   - Version bumped');
console.log('   - CHANGELOG.md updated');
console.log('   - Changes & Tag pushed');
console.log('');
console.log("The GitHub Action 'Publish Package to npmjs' should now start.");
console.log('Check progress at: https://github.com/djodjonx/calory-counter-mcp/actions');
console.log('----------------------------------------------------------------');
