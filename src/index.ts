#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { Octokit } from '@octokit/rest';

// Import tools
import {
  listIssuesSchema, createIssueSchema, updateIssueSchema, getIssueSchema,
  listIssues, createIssue, updateIssue, getIssue,
} from './tools/issues.js';
import {
  listPullRequestsSchema, getPullRequestSchema, getPullRequestDiffSchema,
  listPullRequests, getPullRequest, getPullRequestFiles,
} from './tools/pull-requests.js';
import {
  searchRepositoriesSchema, searchCodeSchema, searchIssuesSchema,
  searchRepositories, searchCode, searchIssues,
} from './tools/search.js';
import {
  listNotificationsSchema, markNotificationReadSchema,
  listNotifications, markNotificationRead, markAllNotificationsRead,
} from './tools/notifications.js';
import {
  listWorkflowsSchema, listWorkflowRunsSchema, getWorkflowRunSchema,
  listWorkflows, listWorkflowRuns, getWorkflowRun,
} from './tools/actions.js';
import {
  getRepositorySchema, getFileContentsSchema, listDirectorySchema, listBranchesSchema,
  getRepository, getFileContents, listDirectory, listBranches,
} from './tools/repository.js';

// Initialize GitHub client
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

if (!GITHUB_TOKEN) {
  console.error('Error: GITHUB_TOKEN environment variable is required');
  console.error('Set it with: export GITHUB_TOKEN=your-token');
  process.exit(1);
}

const octokit = new Octokit({
  auth: GITHUB_TOKEN,
  userAgent: 'mcp-server-github/1.0.0',
});

// Create MCP server
const server = new Server(
  {
    name: 'mcp-server-github',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
const tools = [
  {
    name: 'list_issues',
    description: 'List issues in a GitHub repository',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        state: { type: 'string', enum: ['open', 'closed', 'all'], default: 'open' },
        labels: { type: 'string', description: 'Comma-separated labels' },
        per_page: { type: 'number', default: 30 },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'create_issue',
    description: 'Create a new issue in a GitHub repository',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        title: { type: 'string', description: 'Issue title' },
        body: { type: 'string', description: 'Issue body' },
        labels: { type: 'array', items: { type: 'string' }, description: 'Labels to add' },
        assignees: { type: 'array', items: { type: 'string' }, description: 'Users to assign' },
      },
      required: ['owner', 'repo', 'title'],
    },
  },
  {
    name: 'update_issue',
    description: 'Update an existing issue',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        issue_number: { type: 'number', description: 'Issue number' },
        title: { type: 'string', description: 'New title' },
        body: { type: 'string', description: 'New body' },
        state: { type: 'string', enum: ['open', 'closed'] },
        labels: { type: 'array', items: { type: 'string' } },
        assignees: { type: 'array', items: { type: 'string' } },
      },
      required: ['owner', 'repo', 'issue_number'],
    },
  },
  {
    name: 'get_issue',
    description: 'Get details of a specific issue',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        issue_number: { type: 'number', description: 'Issue number' },
      },
      required: ['owner', 'repo', 'issue_number'],
    },
  },
  {
    name: 'list_pull_requests',
    description: 'List pull requests in a repository',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        state: { type: 'string', enum: ['open', 'closed', 'all'], default: 'open' },
        sort: { type: 'string', enum: ['created', 'updated', 'popularity'], default: 'created' },
        direction: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
        per_page: { type: 'number', default: 30 },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'get_pull_request',
    description: 'Get details of a specific pull request',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        pull_number: { type: 'number', description: 'Pull request number' },
      },
      required: ['owner', 'repo', 'pull_number'],
    },
  },
  {
    name: 'get_pull_request_files',
    description: 'Get files changed in a pull request',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        pull_number: { type: 'number', description: 'Pull request number' },
      },
      required: ['owner', 'repo', 'pull_number'],
    },
  },
  {
    name: 'search_repositories',
    description: 'Search GitHub repositories',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        sort: { type: 'string', enum: ['stars', 'forks', 'help-wanted-issues', 'updated'] },
        order: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
        per_page: { type: 'number', default: 10 },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_code',
    description: 'Search code across GitHub',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query (can include repo:owner/name)' },
        sort: { type: 'string', enum: ['indexed'] },
        order: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
        per_page: { type: 'number', default: 10 },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_issues',
    description: 'Search issues and pull requests',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        sort: { type: 'string', enum: ['comments', 'reactions', 'created', 'updated'] },
        order: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
        per_page: { type: 'number', default: 10 },
      },
      required: ['query'],
    },
  },
  {
    name: 'list_notifications',
    description: 'List your GitHub notifications',
    inputSchema: {
      type: 'object',
      properties: {
        all: { type: 'boolean', default: false, description: 'Show all notifications' },
        participating: { type: 'boolean', default: false, description: 'Only participating' },
        per_page: { type: 'number', default: 30 },
      },
    },
  },
  {
    name: 'mark_notification_read',
    description: 'Mark a notification as read',
    inputSchema: {
      type: 'object',
      properties: {
        thread_id: { type: 'string', description: 'Notification thread ID' },
      },
      required: ['thread_id'],
    },
  },
  {
    name: 'mark_all_notifications_read',
    description: 'Mark all notifications as read',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'list_workflows',
    description: 'List workflows in a repository',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        per_page: { type: 'number', default: 30 },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'list_workflow_runs',
    description: 'List workflow runs (GitHub Actions)',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        workflow_id: { type: 'string', description: 'Workflow ID or filename' },
        branch: { type: 'string', description: 'Filter by branch' },
        status: { type: 'string', enum: ['queued', 'in_progress', 'completed'] },
        per_page: { type: 'number', default: 10 },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'get_workflow_run',
    description: 'Get details of a specific workflow run',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        run_id: { type: 'number', description: 'Workflow run ID' },
      },
      required: ['owner', 'repo', 'run_id'],
    },
  },
  {
    name: 'get_repository',
    description: 'Get repository information',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'get_file_contents',
    description: 'Get file contents from a repository',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        path: { type: 'string', description: 'File path' },
        ref: { type: 'string', description: 'Branch, tag, or commit SHA' },
      },
      required: ['owner', 'repo', 'path'],
    },
  },
  {
    name: 'list_directory',
    description: 'List contents of a directory in a repository',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        path: { type: 'string', default: '', description: 'Directory path' },
        ref: { type: 'string', description: 'Branch, tag, or commit SHA' },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'list_branches',
    description: 'List branches in a repository',
    inputSchema: {
      type: 'object',
      properties: {
        owner: { type: 'string', description: 'Repository owner' },
        repo: { type: 'string', description: 'Repository name' },
        per_page: { type: 'number', default: 30 },
      },
      required: ['owner', 'repo'],
    },
  },
];

// Register tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: unknown;

    switch (name) {
      // Issues
      case 'list_issues':
        result = await listIssues(octokit, listIssuesSchema.parse(args));
        break;
      case 'create_issue':
        result = await createIssue(octokit, createIssueSchema.parse(args));
        break;
      case 'update_issue':
        result = await updateIssue(octokit, updateIssueSchema.parse(args));
        break;
      case 'get_issue':
        result = await getIssue(octokit, getIssueSchema.parse(args));
        break;

      // Pull Requests
      case 'list_pull_requests':
        result = await listPullRequests(octokit, listPullRequestsSchema.parse(args));
        break;
      case 'get_pull_request':
        result = await getPullRequest(octokit, getPullRequestSchema.parse(args));
        break;
      case 'get_pull_request_files':
        result = await getPullRequestFiles(octokit, getPullRequestDiffSchema.parse(args));
        break;

      // Search
      case 'search_repositories':
        result = await searchRepositories(octokit, searchRepositoriesSchema.parse(args));
        break;
      case 'search_code':
        result = await searchCode(octokit, searchCodeSchema.parse(args));
        break;
      case 'search_issues':
        result = await searchIssues(octokit, searchIssuesSchema.parse(args));
        break;

      // Notifications
      case 'list_notifications':
        result = await listNotifications(octokit, listNotificationsSchema.parse(args ?? {}));
        break;
      case 'mark_notification_read':
        result = await markNotificationRead(octokit, markNotificationReadSchema.parse(args));
        break;
      case 'mark_all_notifications_read':
        result = await markAllNotificationsRead(octokit);
        break;

      // Actions
      case 'list_workflows':
        result = await listWorkflows(octokit, listWorkflowsSchema.parse(args));
        break;
      case 'list_workflow_runs':
        result = await listWorkflowRuns(octokit, listWorkflowRunsSchema.parse(args));
        break;
      case 'get_workflow_run':
        result = await getWorkflowRun(octokit, getWorkflowRunSchema.parse(args));
        break;

      // Repository
      case 'get_repository':
        result = await getRepository(octokit, getRepositorySchema.parse(args));
        break;
      case 'get_file_contents':
        result = await getFileContents(octokit, getFileContentsSchema.parse(args));
        break;
      case 'list_directory':
        result = await listDirectory(octokit, listDirectorySchema.parse(args));
        break;
      case 'list_branches':
        result = await listBranches(octokit, listBranchesSchema.parse(args));
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP GitHub Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
