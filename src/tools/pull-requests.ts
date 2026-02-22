import { z } from 'zod';
import { Octokit } from '@octokit/rest';

/**
 * Pull Request Management Tools
 */

export const listPullRequestsSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  state: z.enum(['open', 'closed', 'all']).optional().default('open'),
  sort: z.enum(['created', 'updated', 'popularity']).optional().default('created'),
  direction: z.enum(['asc', 'desc']).optional().default('desc'),
  per_page: z.number().optional().default(30),
});

export const getPullRequestSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  pull_number: z.number().describe('Pull request number'),
});

export const getPullRequestDiffSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  pull_number: z.number().describe('Pull request number'),
});

export async function listPullRequests(octokit: Octokit, params: z.infer<typeof listPullRequestsSchema>) {
  const response = await octokit.pulls.list({
    owner: params.owner,
    repo: params.repo,
    state: params.state,
    sort: params.sort,
    direction: params.direction,
    per_page: params.per_page,
  });

  return response.data.map(pr => ({
    number: pr.number,
    title: pr.title,
    state: pr.state,
    draft: pr.draft,
    author: pr.user?.login,
    head: pr.head.ref,
    base: pr.base.ref,
    created_at: pr.created_at,
    updated_at: pr.updated_at,
    url: pr.html_url,
  }));
}

export async function getPullRequest(octokit: Octokit, params: z.infer<typeof getPullRequestSchema>) {
  const response = await octokit.pulls.get({
    owner: params.owner,
    repo: params.repo,
    pull_number: params.pull_number,
  });

  const pr = response.data;
  return {
    number: pr.number,
    title: pr.title,
    body: pr.body,
    state: pr.state,
    draft: pr.draft,
    merged: pr.merged,
    mergeable: pr.mergeable,
    author: pr.user?.login,
    head: {
      ref: pr.head.ref,
      sha: pr.head.sha,
    },
    base: {
      ref: pr.base.ref,
    },
    additions: pr.additions,
    deletions: pr.deletions,
    changed_files: pr.changed_files,
    commits: pr.commits,
    comments: pr.comments,
    review_comments: pr.review_comments,
    created_at: pr.created_at,
    updated_at: pr.updated_at,
    url: pr.html_url,
  };
}

export async function getPullRequestFiles(octokit: Octokit, params: z.infer<typeof getPullRequestDiffSchema>) {
  const response = await octokit.pulls.listFiles({
    owner: params.owner,
    repo: params.repo,
    pull_number: params.pull_number,
    per_page: 100,
  });

  return response.data.map(file => ({
    filename: file.filename,
    status: file.status,
    additions: file.additions,
    deletions: file.deletions,
    changes: file.changes,
    patch: file.patch?.slice(0, 1000), // Limit patch size
  }));
}
