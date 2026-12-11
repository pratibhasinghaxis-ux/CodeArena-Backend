const LANGUAGE_IDS = {
  python: 71,
  cpp: 54,
  java: 62,
  javascript: 63
};

const runCode = async ({ code, language, stdin }) => {
  const languageId = LANGUAGE_IDS[language];

  if (!languageId) {
    const err = new Error('This language is not supported');
    err.statusCode = 400;
    throw err;
  }

  const baseUrl = process.env.JUDGE0_URL || 'https://ce.judge0.com';

  let response;
  try {
    response = await fetch(`${baseUrl}/submissions?base64_encoded=false&wait=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source_code: code,
        language_id: languageId,
        stdin: stdin
      }),
      signal: AbortSignal.timeout(30000)
    });
  } catch (error) {
    const err = new Error('Could not reach the compiler service. Check your internet and try again.');
    err.statusCode = 502;
    throw err;
  }

  if (response.status === 429) {
    const err = new Error('The compiler is busy. Wait a few seconds and try again.');
    err.statusCode = 429;
    throw err;
  }

  if (!response.ok) {
    const text = await response.text();
    const err = new Error(`Compiler service error (${response.status}): ${text.slice(0, 200)}`);
    err.statusCode = 502;
    throw err;
  }

  const data = await response.json();

  return {
    statusId: data.status ? data.status.id : null,
    verdict: data.status ? data.status.description : 'Unknown',
    stdout: data.stdout || '',
    stderr: data.stderr || '',
    compileOutput: data.compile_output || '',
    time: data.time
  };
};

module.exports = { runCode };