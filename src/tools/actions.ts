import { z } from 'zod';
import { Octokit } from '@octokit/rest';

/**
 * GitHub Actions Tools
 */

export const listWorkflowRunsSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  workflow_id: z.union([z.string(), z.number()]).optional().describe('Workflow ID or filename'),
  branch: z.string().optional().describe('Filter by branch'),
  status: z.enum(['queued', 'in_progress', 'completed']).optional(),
  per_page: z.number().optional().default(10),
});

export const getWorkflowRunSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  run_id: z.number().describe('Workflow run ID'),
});

export const listWorkflowsSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  per_page: z.number().optional().default(30),
});

export async function listWorkflows(octokit: Octokit, params: z.infer<typeof listWorkflowsSchema>) {
  const response = await octokit.actions.listRepoWorkflows({
    owner: params.owner,
    repo: params.repo,
    per_page: params.per_page,
  });

  return response.data.workflows.map(workflow => ({
    id: workflow.id,
    name: workflow.name,
    state: workflow.state,
    path: workflow.path,
    url: workflow.html_url,
  }));
}

export async function listWorkflowRuns(octokit: Octokit, params: z.infer<typeof listWorkflowRunsSchema>) {
  const requestParams: Parameters<typeof octokit.actions.listWorkflowRunsForRepo>[0] = {
    owner: params.owner,
    repo: params.repo,
    per_page: params.per_page,
    branch: params.branch,
    status: params.status as 'queued' | 'in_progress' | 'completed' | undefined,
  };

  let response;
  if (params.workflow_id) {
    response = await octokit.actions.listWorkflowRuns({
      ...requestParams,
      workflow_id: params.workflow_id,
    });
  } else {
    response = await octokit.actions.listWorkflowRunsForRepo(requestParams);
  }

  return response.data.workflow_runs.map(run => ({
    id: run.id,
    name: run.name,
    status: run.status,
    conclusion: run.conclusion,
    branch: run.head_branch,
    event: run.event,
    created_at: run.created_at,
    updated_at: run.updated_at,
    url: run.html_url,
  }));
}

export async function getWorkflowRun(octokit: Octokit, params: z.infer<typeof getWorkflowRunSchema>) {
  const [runResponse, jobsResponse] = await Promise.all([
    octokit.actions.getWorkflowRun({
      owner: params.owner,
      repo: params.repo,
      run_id: params.run_id,
    }),
    octokit.actions.listJobsForWorkflowRun({
      owner: params.owner,
      repo: params.repo,
      run_id: params.run_id,
    }),
  ]);

  const run = runResponse.data;
  return {
    id: run.id,
    name: run.name,
    status: run.status,
    conclusion: run.conclusion,
    branch: run.head_branch,
    commit: run.head_sha.slice(0, 7),
    event: run.event,
    run_attempt: run.run_attempt,
    created_at: run.created_at,
    updated_at: run.updated_at,
    url: run.html_url,
    jobs: jobsResponse.data.jobs.map(job => ({
      id: job.id,
      name: job.name,
      status: job.status,
      conclusion: job.conclusion,
      started_at: job.started_at,
      completed_at: job.completed_at,
    })),
  };
}
