/* What someone typed: plain words, a paper's DOI, the address of an image, a website or a terminal command */

export type QueryKind = "words" | "doi" | "image" | "site" | "command";

export type Query = { kind: QueryKind; text: string };

const DOI = /^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?(10\.\d{4,9}\/\S+)$/i;
const IMAGE = /^https?:\/\/\S+\.(?:png|jpe?g|gif|webp|bmp)(?:\?\S*)?$/i;
const SITE = /^(https?:\/\/)?(?:www\.)?((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?)$/i;
/** "node.js" and "main.py" look like websites but aren't */
const FILE_NAME = /\.(js|ts|jsx|tsx|css|html|json|py|rb|cpp|pdf|png|jpg|jpeg|docx?|xlsx?)$/i;
/** A program name followed by an option, such as "tar -xzf file.tar.gz" */
const COMMAND = /^[a-z][\w.-]*\s(?:.*\s)?--?[a-z]/i;

export function readQuery(input: string): Query {
  const query = input.trim();
  const doi = query.match(DOI)?.[1];
  if (doi) return { kind: "doi", text: doi };
  if (IMAGE.test(query)) return { kind: "image", text: query };
  const site = query.match(SITE);
  if (site && (site[1] || !FILE_NAME.test(query))) return { kind: "site", text: site[2] };
  if (COMMAND.test(query)) return { kind: "command", text: query };
  return { kind: "words", text: query };
}
