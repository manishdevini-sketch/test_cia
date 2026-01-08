const { ESLint } = require('eslint');
const fs = require('fs');
const path = require('path');

(async function main() {
  const eslint = new ESLint({});

  // Lint files
  const results = await eslint.lintFiles(['.']);
  
  // Use the HTML formatter
  const htmlFormatter = await eslint.loadFormatter('html');
  const htmlResultText = htmlFormatter.format(results);

  // Save the HTML report
  const htmlReportPath = path.join(__dirname, 'eslint-report.html');
  fs.writeFileSync(htmlReportPath, htmlResultText);

  let errorCount = 0;
  let warningCount = 0;
  const cognitiveComplexityIssues = [];

  // Check results for cognitive complexity issues
  for (const result of results) {
    errorCount += result.errorCount;
    warningCount += result.warningCount;

    result.messages.forEach(message => {
      if (message.ruleId === 'sonarjs/cognitive-complexity') {
        cognitiveComplexityIssues.push({
          file: result.filePath,
          line: message.line,
          column: message.column,
          message: message.message,
        });
      }
    });
  }

  // Log summary
  console.log(`Errors: ${errorCount}, Warnings: ${warningCount}`);
  console.log(`Cognitive Complexity Issues: ${cognitiveComplexityIssues.length}`);

  // Exit with status code 1 if there are too many errors or warnings
  if (errorCount > 10) {
    console.error(`Too many errors (${errorCount})!`);
    process.exit(1);
  }

  if (warningCount > 10) {
    console.error(`Too many warnings (${warningCount})!`);
    process.exit(1);
  }
})().catch((error) => {
  if(error.message) {
    process.exitCode = 1;
  }
});