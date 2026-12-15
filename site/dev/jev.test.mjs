import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeWorkflowFit } from '../api/_jev.js';

test('Jev asks one workflow-fit Noul using only shared brief and tool description', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.TYPESAFE_API_KEY;
  process.env.TYPESAFE_API_KEY = 'test-key';
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return Response.json({ answers: { workflowFit: { type: 'noul', noul: 0.86 } } });
  };

  try {
    const fit = await judgeWorkflowFit({ needs: 'Book rooftop visits between storms', privateNotes: 'secret' }, 'Find clear two-hour weather windows');
    assert.equal(fit, 0.86);
    assert.equal(request.url, 'https://api.typesafe.ai/v1/systemone');
    const body = JSON.parse(request.options.body);
    assert.equal(body.model, 'jev-latest');
    assert.equal(body.questions.workflowFit.type, 'noul');
    assert.deepEqual(body.state, {
      tool: 'Find clear two-hour weather windows',
      companyWorkflow: 'Book rooftop visits between storms',
    });
    assert.equal(await judgeWorkflowFit({ needs: '' }, 'Find clear two-hour weather windows'), null);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.TYPESAFE_API_KEY;
    else process.env.TYPESAFE_API_KEY = originalKey;
  }
});
