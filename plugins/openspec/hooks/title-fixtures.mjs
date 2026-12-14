// The cut `sessionTitleOf` makes, for the tests that write out a title holding this machine's name, which may be long.
// The 59 is literal so that a change of TITLE_MAX fails those tests.
export function fitTitle(text) {
  const code = [...text];
  return code.length > 59 ? code.slice(0, 59).join('').replace(/[ ·]+$/u, '') : text;
}
