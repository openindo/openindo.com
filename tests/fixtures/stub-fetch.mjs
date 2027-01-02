const pages = {
  'https://changed.test/pricing': '<h1>Free</h1><p>Includes <b>20</b> projects and 10,000 requests per day.</p>',
  'https://same.test/pricing': '# Free\n\n- **5** projects on the free plan\n',
  'https://invented.test/pricing': '<p>Contact sales for a quote.</p>',
  'https://long.test/pricing': '<p>The free plan includes 7,000,000,000 projects.</p>',
};

const replies = {
  Changed: [
    { id: 0, values: ['20'], quotes: ['Includes 20 projects'] },
    { id: 1, values: ['10,000'], quotes: ['10,000 requests per day'] },
  ],
  Same: [{ id: 0, values: ['5'], quotes: ['5 projects on the free plan'] }],
  Invented: [{ id: 0, values: ['99'], quotes: ['99 projects for free'] }],
  Long: [{ id: 0, values: ['7,000,000,000'], quotes: ['includes 7,000,000,000 projects'] }],
};

globalThis.fetch = async (url, { body } = {}) => {
  if (url === 'https://model.test/v1/chat/completions') {
    if (process.env.STUB_MODEL_STATUS) return new Response('', { status: Number(process.env.STUB_MODEL_STATUS) });
    const [, name] = /^Service: (.+)$/m.exec(JSON.parse(body).messages[1].content);
    return Response.json({ choices: [{ message: { content: JSON.stringify({ claims: replies[name] }) } }] });
  }
  return pages[url] ? new Response(pages[url]) : new Response('', { status: 403 });
};
