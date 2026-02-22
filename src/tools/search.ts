import { z } from 'zod';
import { Octokit } from '@octokit/rest';

/**
 * Search Tools
 */

export const searchRepositoriesSchema = z.object({
  query: z.string().describe('Search query'),
  sort: z.enum(['stars', 'forks', 'help-wanted-issues', 'updated']).optional(),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  per_page: z.number().optional().default(10),
});

export const searchCodeSchema = z.object({
  query: z.string().describe('Search query (can include qualifiers like repo:owner/name)'),
  sort: z.enum(['indexed']).optional(),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  per_page: z.number().optional().default(10),
});

export const searchIssuesSchema = z.object({
  query: z.string().describe('Search query'),
  sort: z.enum(['comments', 'reactions', 'created', 'updated']).optional(),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  per_page: z.number().optional().default(10),
});

export async function searchRepositories(octokit: Octokit, params: z.infer<typeof searchRepositoriesSchema>) {
  const response = await octokit.search.repos({
    q: params.query,
    sort: params.sort,
    order: params.order,
    per_page: params.per_page,
  });

  return {
    total_count: response.data.total_count,
    items: response.data.items.map(repo => ({
      full_name: repo.full_name,
      description: repo.description,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      url: repo.html_url,
    })),
  };
}

export async function searchCode(octokit: Octokit, params: z.infer<typeof searchCodeSchema>) {
  const response = await octokit.search.code({
    q: params.query,
    sort: params.sort,
    order: params.order,
    per_page: params.per_page,
  });

  return {
    total_count: response.data.total_count,
    items: response.data.items.map(item => ({
      name: item.name,
      path: item.path,
      repository: item.repository.full_name,
      url: item.html_url,
    })),
  };
}

export async function searchIssues(octokit: Octokit, params: z.infer<typeof searchIssuesSchema>) {
  const response = await octokit.search.issuesAndPullRequests({
    q: params.query,
    sort: params.sort,
    order: params.order,
    per_page: params.per_page,
  });

  return {
    total_count: response.data.total_count,
    items: response.data.items.map(item => ({
      number: item.number,
      title: item.title,
      state: item.state,
      type: item.pull_request ? 'pull_request' : 'issue',
      repository: item.repository_url.replace('https://api.github.com/repos/', ''),
      author: item.user?.login,
      url: item.html_url,
    })),
  };
}
