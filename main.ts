// Longest palindromic substring length for every input line.
//
// Manacher's algorithm over the raw bytes of each line: linear time, no
// marker characters (the input may itself contain ^, # or $), and exact
// byte comparison, so case, spaces and punctuation all count as written.
// d1[i] is the radius count of odd palindromes centred at i (the longest
// has length 2*d1[i]-1); d2[i] is the radius of even palindromes centred
// between i-1 and i (the longest has length 2*d2[i]).

const fs = require("fs");

function longestPalindrome(buf, start, end, d) {
  const n = end - start;
  if (n === 0) return 0;
  let best = 1;

  // Odd-length palindromes.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
    if (best === n) return best;
  }

  // Even-length palindromes.
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
    if (best === n) return best;
  }

  return best;
}

function main() {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const name = fs.readdirSync(inDir).find((f) => f.endsWith(".in"));
  const data = fs.readFileSync(inDir + "/" + name);

  // One reusable radius array sized for the longest allowed line; grow
  // it if a line ever exceeds the stated 5,000-character bound.
  let d = new Int32Array(8192);
  const ensure = (n) => {
    if (n > d.length) d = new Int32Array(n);
    return d;
  };
  const answers = [];

  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      answers.push(longestPalindrome(data, lineStart, i, ensure(i - lineStart)));
      lineStart = i + 1;
    }
  }
  // The file ends with LF, so nothing after the last LF is a line. If a
  // final line somehow lacked its LF, it still counts as a line.
  if (lineStart < data.length) {
    answers.push(
      longestPalindrome(data, lineStart, data.length, ensure(data.length - lineStart))
    );
  }

  const outName = name.slice(0, -3) + ".out";
  fs.writeFileSync(outDir + "/" + outName, answers.join("\n") + "\n");
}

main();
