// const replaceAll = (str, search, replacement) => str.split(search).join(replacement);

export function formatMessageWithLineBreak(message: string) {
  // Strip off any leading and trailing spaces from any string in the message which starts with ** and ends with **
  // Extract strings within ** and process them
  const regex = /\*\*\s*(.*?)\s*\*\*/g;
  let formattedMessage = message;
  let match = regex.exec(message);

  // Replace the original strings with the trimmed versions
 
  while (match !== null) {
    formattedMessage = formattedMessage.replace(match[0], `**${match[1].trim()}**`);
    match = regex.exec(message);
  }

  let md = formattedMessage.replace(/```[\s\S]*?```/g, (m) => m.replace(/\n/g, '\n '));
  md = md.replace(/(?<=\n\n)(?![*-])\n/g, '&nbsp;\n ');

  // Support single linebreak with trailing spaces for Markdown
  md = md.replace(/(\n)(?!\n)/g, '  \n');
  return md;
}
