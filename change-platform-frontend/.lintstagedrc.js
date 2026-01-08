const path = require('path');
const exec = require('node:child_process').execSync;

function isMerge() {
  try {
    const stdout = exec('git merge HEAD &> /dev/null');
    //console.log('No merge found, proceeding with pre-commit hooks');
    return false;
  } catch (e) {
    //console.log('Merge in progress, skipping pre-commit hooks')
    return true;
  }
}

const buildEslintCommand = (filenames) => {
  return [
    `next lint --fix --file ${filenames
      .map((f) => path.relative(process.cwd(), f))
      .join(' --file ')}`,
  ];
};

// checks that if package.json or package-lock.json is in the commit,
// the corresponding package*.json file must also be present
const buildJsonFileCheck = (filenames) => {
  // if both are present, all good.
  if (filenames.length == 0 || filenames.length == 2) return [];
  // otherwise, find the committed file name and reference the other
  const committedFilename = filenames[0].split('/').pop();
  const missingFilename =
    committedFilename === 'package.json' ? 'package-lock.json' : 'package.json';
  // return a command that exits with failure, and a console log to provide a message.
  return ['exit 1', console.log(`Cannot commit ${committedFilename} without ${missingFilename}!`)];
};

module.exports = {
  '*.{ts,tsx}': isMerge() ? [] : [buildEslintCommand, 'prettier --write'],
  'package(-lock)?.json': [buildJsonFileCheck],
};
