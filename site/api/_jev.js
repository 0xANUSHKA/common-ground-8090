// A company brief is shared by its admin. Evaluate only that brief and the tool description.
export const jevReady = () => Boolean(process.env.TYPESAFE_API_KEY);

export async function judgeWorkflowFit(company, toolDescription) {
  if (!jevReady() || !company.needs?.trim() || !toolDescription.trim()) return null;

  const response = await fetch('https://api.typesafe.ai/v1/systemone', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.TYPESAFE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'jev-latest',
      state: {
        tool: toolDescription.slice(0, 1500),
        companyWorkflow: company.needs.slice(0, 1500),
      },
      questions: {
        workflowFit: {
          type: 'noul',
          instructions: 'Does the tool address a concrete task described in the company workflow, even if the wording differs? Judge workflow usefulness, not merely shared vocabulary or input format.',
        },
      },
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`TypeSafe returned ${response.status}`);
  const result = await response.json();
  const probability = result.answers?.workflowFit?.noul;
  return typeof probability === 'number' && Number.isFinite(probability) && probability >= 0 && probability <= 1
    ? probability
    : null;
}
