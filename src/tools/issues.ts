import { z } from 'zod';
import { Octokit } from '@octokit/rest';

/**
 * Issue Management Tools
 */

export const listIssuesSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  state: z.enum(['open', 'closed', 'all']).optional().default('open'),
  labels: z.string().optional().describe('Comma-separated labels'),
  per_page: z.number().optional().default(30),
});

export const createIssueSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  title: z.string().describe('Issue title'),
  body: z.string().optional().describe('Issue body'),
  labels: z.array(z.string()).optional().describe('Labels to add'),
  assignees: z.array(z.string()).optional().describe('Users to assign'),
});

export const updateIssueSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  issue_number: z.number().describe('Issue number'),
  title: z.string().optional().describe('New title'),
  body: z.string().optional().describe('New body'),
  state: z.enum(['open', 'closed']).optional().describe('New state'),
  labels: z.array(z.string()).optional().describe('Labels to set'),
  assignees: z.array(z.string()).optional().describe('Assignees to set'),
});

export const getIssueSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  issue_number: z.number().describe('Issue number'),
});

export async function listIssues(octokit: Octokit, params: z.infer<typeof listIssuesSchema>) {
  const response = await octokit.issues.listForRepo({
    owner: params.owner,
    repo: params.repo,
    state: params.state,
    labels: params.labels,
    per_page: params.per_page,
  });

  return response.data.map(issue => ({
    number: issue.number,
    title: issue.title,
    state: issue.state,
    author: issue.user?.login,
    labels: issue.labels.map(l => typeof l === 'string' ? l : l.name),
    assignees: issue.assignees?.map(a => a.login) || [],
    created_at: issue.created_at,
    url: issue.html_url,
  }));
}

export async function createIssue(octokit: Octokit, params: z.infer<typeof createIssueSchema>) {
  const response = await octokit.issues.create({
    owner: params.owner,
    repo: params.repo,
    title: params.title,
    body: params.body,
    labels: params.labels,
    assignees: params.assignees,
  });

  return {
    number: response.data.number,
    title: response.data.title,
    url: response.data.html_url,
    state: response.data.state,
  };
}

export async function updateIssue(octokit: Octokit, params: z.infer<typeof updateIssueSchema>) {
  const response = await octokit.issues.update({
    owner: params.owner,
    repo: params.repo,
    issue_number: params.issue_number,
    title: params.title,
    body: params.body,
    state: params.state,
    labels: params.labels,
    assignees: params.assignees,
  });

  return {
    number: response.data.number,
    title: response.data.title,
    state: response.data.state,
    url: response.data.html_url,
  };
}

export async function getIssue(octokit: Octokit, params: z.infer<typeof getIssueSchema>) {
  const response = await octokit.issues.get({
    owner: params.owner,
    repo: params.repo,
    issue_number: params.issue_number,
  });

  const issue = response.data;
  return {
    number: issue.number,
    title: issue.title,
    body: issue.body,
    state: issue.state,
    author: issue.user?.login,
    labels: issue.labels.map(l => typeof l === 'string' ? l : l.name),
    assignees: issue.assignees?.map(a => a.login) || [],
    comments: issue.comments,
    created_at: issue.created_at,
    updated_at: issue.updated_at,
    url: issue.html_url,
  };
}
