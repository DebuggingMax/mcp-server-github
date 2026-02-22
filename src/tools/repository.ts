import { z } from 'zod';
import { Octokit } from '@octokit/rest';

/**
 * Repository Tools
 */

export const getRepositorySchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
});

export const getFileContentsSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  path: z.string().describe('File path'),
  ref: z.string().optional().describe('Branch, tag, or commit SHA'),
});

export const listDirectorySchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  path: z.string().optional().default('').describe('Directory path'),
  ref: z.string().optional().describe('Branch, tag, or commit SHA'),
});

export const listBranchesSchema = z.object({
  owner: z.string().describe('Repository owner'),
  repo: z.string().describe('Repository name'),
  per_page: z.number().optional().default(30),
});

export async function getRepository(octokit: Octokit, params: z.infer<typeof getRepositorySchema>) {
  const response = await octokit.repos.get({
    owner: params.owner,
    repo: params.repo,
  });

  const repo = response.data;
  return {
    full_name: repo.full_name,
    description: repo.description,
    private: repo.private,
    default_branch: repo.default_branch,
    language: repo.language,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    open_issues: repo.open_issues_count,
    topics: repo.topics,
    created_at: repo.created_at,
    updated_at: repo.updated_at,
    url: repo.html_url,
    clone_url: repo.clone_url,
  };
}

export async function getFileContents(octokit: Octokit, params: z.infer<typeof getFileContentsSchema>) {
  const response = await octokit.repos.getContent({
    owner: params.owner,
    repo: params.repo,
    path: params.path,
    ref: params.ref,
  });

  const data = response.data;
  
  if (Array.isArray(data)) {
    // It's a directory
    return {
      type: 'directory',
      path: params.path,
      entries: data.map(item => ({
        name: item.name,
        path: item.path,
        type: item.type,
        size: item.size,
      })),
    };
  }

  if (data.type === 'file' && 'content' in data) {
    const content = Buffer.from(data.content, 'base64').toString('utf-8');
    return {
      type: 'file',
      path: data.path,
      name: data.name,
      size: data.size,
      content: content.length > 50000 ? content.slice(0, 50000) + '\n... (truncated)' : content,
      url: data.html_url,
    };
  }

  return {
    type: data.type,
    path: data.path,
    name: data.name,
  };
}

export async function listDirectory(octokit: Octokit, params: z.infer<typeof listDirectorySchema>) {
  const response = await octokit.repos.getContent({
    owner: params.owner,
    repo: params.repo,
    path: params.path,
    ref: params.ref,
  });

  const data = response.data;
  
  if (!Array.isArray(data)) {
    throw new Error('Path is not a directory');
  }

  return data.map(item => ({
    name: item.name,
    path: item.path,
    type: item.type,
    size: item.size,
  }));
}

export async function listBranches(octokit: Octokit, params: z.infer<typeof listBranchesSchema>) {
  const response = await octokit.repos.listBranches({
    owner: params.owner,
    repo: params.repo,
    per_page: params.per_page,
  });

  return response.data.map(branch => ({
    name: branch.name,
    protected: branch.protected,
    commit: branch.commit.sha.slice(0, 7),
  }));
}
