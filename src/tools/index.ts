import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { Octokit } from "@octokit/rest";

// Tool definitions
export const tools: Tool[] = [
  // === ISSUES ===
  {
    name: "list_issues",
    description: "List issues in a repository",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        state: { type: "string", enum: ["open", "closed", "all"], description: "Filter by state" },
        labels: { type: "string", description: "Comma-separated list of labels" },
        per_page: { type: "number", description: "Results per page (max 100)" },
      },
      required: ["owner", "repo"],
    },
  },
  {
    name: "get_issue",
    description: "Get a specific issue by number",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        issue_number: { type: "number", description: "Issue number" },
      },
      required: ["owner", "repo", "issue_number"],
    },
  },
  {
    name: "create_issue",
    description: "Create a new issue",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        title: { type: "string", description: "Issue title" },
        body: { type: "string", description: "Issue body (markdown supported)" },
        labels: { type: "array", items: { type: "string" }, description: "Labels to add" },
        assignees: { type: "array", items: { type: "string" }, description: "Usernames to assign" },
      },
      required: ["owner", "repo", "title"],
    },
  },
  {
    name: "update_issue",
    description: "Update an existing issue",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        issue_number: { type: "number", description: "Issue number" },
        title: { type: "string", description: "New title" },
        body: { type: "string", description: "New body" },
        state: { type: "string", enum: ["open", "closed"], description: "Issue state" },
        labels: { type: "array", items: { type: "string" }, description: "Labels" },
      },
      required: ["owner", "repo", "issue_number"],
    },
  },
  {
    name: "add_issue_comment",
    description: "Add a comment to an issue",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        issue_number: { type: "number", description: "Issue number" },
        body: { type: "string", description: "Comment body" },
      },
      required: ["owner", "repo", "issue_number", "body"],
    },
  },

  // === PULL REQUESTS ===
  {
    name: "list_pull_requests",
    description: "List pull requests in a repository",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        state: { type: "string", enum: ["open", "closed", "all"], description: "Filter by state" },
        head: { type: "string", description: "Filter by head branch (user:branch)" },
        base: { type: "string", description: "Filter by base branch" },
      },
      required: ["owner", "repo"],
    },
  },
  {
    name: "get_pull_request",
    description: "Get a specific pull request",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        pull_number: { type: "number", description: "Pull request number" },
      },
      required: ["owner", "repo", "pull_number"],
    },
  },
  {
    name: "create_pull_request",
    description: "Create a new pull request",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        title: { type: "string", description: "PR title" },
        body: { type: "string", description: "PR description" },
        head: { type: "string", description: "The branch with your changes" },
        base: { type: "string", description: "The branch you want to merge into" },
        draft: { type: "boolean", description: "Create as draft PR" },
      },
      required: ["owner", "repo", "title", "head", "base"],
    },
  },
  {
    name: "create_review",
    description: "Create a review on a pull request",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        pull_number: { type: "number", description: "Pull request number" },
        body: { type: "string", description: "Review body" },
        event: { type: "string", enum: ["APPROVE", "REQUEST_CHANGES", "COMMENT"], description: "Review action" },
      },
      required: ["owner", "repo", "pull_number", "event"],
    },
  },
  {
    name: "merge_pull_request",
    description: "Merge a pull request",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        pull_number: { type: "number", description: "Pull request number" },
        merge_method: { type: "string", enum: ["merge", "squash", "rebase"], description: "Merge method" },
        commit_title: { type: "string", description: "Custom commit title" },
      },
      required: ["owner", "repo", "pull_number"],
    },
  },

  // === REPOSITORY ===
  {
    name: "get_repository",
    description: "Get repository information",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
      },
      required: ["owner", "repo"],
    },
  },
  {
    name: "list_repositories",
    description: "List repositories for a user or organization",
    inputSchema: {
      type: "object",
      properties: {
        username: { type: "string", description: "Username (omit for authenticated user)" },
        type: { type: "string", enum: ["all", "owner", "public", "private", "member"], description: "Type filter" },
        sort: { type: "string", enum: ["created", "updated", "pushed", "full_name"], description: "Sort field" },
      },
      required: [],
    },
  },
  {
    name: "search_repositories",
    description: "Search for repositories",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query (GitHub search syntax)" },
        sort: { type: "string", enum: ["stars", "forks", "help-wanted-issues", "updated"], description: "Sort by" },
        order: { type: "string", enum: ["asc", "desc"], description: "Sort order" },
        per_page: { type: "number", description: "Results per page (max 100)" },
      },
      required: ["query"],
    },
  },
  {
    name: "get_file_contents",
    description: "Get contents of a file from a repository",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        path: { type: "string", description: "File path" },
        ref: { type: "string", description: "Branch, tag, or commit SHA" },
      },
      required: ["owner", "repo", "path"],
    },
  },
  {
    name: "create_or_update_file",
    description: "Create or update a file in a repository",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        path: { type: "string", description: "File path" },
        message: { type: "string", description: "Commit message" },
        content: { type: "string", description: "File content (will be base64 encoded)" },
        branch: { type: "string", description: "Branch name" },
        sha: { type: "string", description: "SHA of file being replaced (for updates)" },
      },
      required: ["owner", "repo", "path", "message", "content"],
    },
  },

  // === CODE SEARCH ===
  {
    name: "search_code",
    description: "Search for code across GitHub",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query (GitHub code search syntax)" },
        sort: { type: "string", enum: ["indexed"], description: "Sort by" },
        order: { type: "string", enum: ["asc", "desc"], description: "Sort order" },
        per_page: { type: "number", description: "Results per page (max 100)" },
      },
      required: ["query"],
    },
  },

  // === NOTIFICATIONS ===
  {
    name: "list_notifications",
    description: "List notifications for the authenticated user",
    inputSchema: {
      type: "object",
      properties: {
        all: { type: "boolean", description: "Show all notifications (including read)" },
        participating: { type: "boolean", description: "Only participating notifications" },
        per_page: { type: "number", description: "Results per page" },
      },
      required: [],
    },
  },
  {
    name: "mark_notifications_read",
    description: "Mark all notifications as read",
    inputSchema: {
      type: "object",
      properties: {
        last_read_at: { type: "string", description: "ISO 8601 timestamp" },
      },
      required: [],
    },
  },

  // === USER ===
  {
    name: "get_authenticated_user",
    description: "Get the authenticated user's profile",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_user",
    description: "Get a user's profile",
    inputSchema: {
      type: "object",
      properties: {
        username: { type: "string", description: "GitHub username" },
      },
      required: ["username"],
    },
  },

  // === PRO FEATURES (Placeholder) ===
  {
    name: "org_wide_permissions",
    description: "🔒 PRO FEATURE: Manage organization-wide permissions. Upgrade to Pro for this feature.",
    inputSchema: {
      type: "object",
      properties: {
        org: { type: "string", description: "Organization name" },
      },
      required: ["org"],
    },
  },
  {
    name: "setup_webhook",
    description: "🔒 PRO FEATURE: Set up webhooks for real-time events. Upgrade to Pro for this feature.",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        events: { type: "array", items: { type: "string" }, description: "Events to listen for" },
      },
      required: ["owner", "repo", "events"],
    },
  },
  {
    name: "advanced_search",
    description: "🔒 PRO FEATURE: Advanced search with filters and analytics. Upgrade to Pro for this feature.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Advanced search query" },
      },
      required: ["query"],
    },
  },
];

// Tool handlers
type ToolHandler = (octokit: Octokit, args: Record<string, any>) => Promise<any>;

export const toolHandlers: Record<string, ToolHandler> = {
  // === ISSUES ===
  list_issues: async (octokit, args) => {
    const { owner, repo, state = "open", labels, per_page = 30 } = args;
    const response = await octokit.issues.listForRepo({
      owner,
      repo,
      state,
      labels,
      per_page,
    });
    return response.data.map((issue) => ({
      number: issue.number,
      title: issue.title,
      state: issue.state,
      labels: issue.labels.map((l: any) => (typeof l === "string" ? l : l.name)),
      created_at: issue.created_at,
      user: issue.user?.login,
      url: issue.html_url,
    }));
  },

  get_issue: async (octokit, args) => {
    const { owner, repo, issue_number } = args;
    const response = await octokit.issues.get({ owner, repo, issue_number });
    const issue = response.data;
    return {
      number: issue.number,
      title: issue.title,
      body: issue.body,
      state: issue.state,
      labels: issue.labels.map((l: any) => (typeof l === "string" ? l : l.name)),
      assignees: issue.assignees?.map((a) => a.login),
      created_at: issue.created_at,
      updated_at: issue.updated_at,
      user: issue.user?.login,
      url: issue.html_url,
      comments: issue.comments,
    };
  },

  create_issue: async (octokit, args) => {
    const { owner, repo, title, body, labels, assignees } = args;
    const response = await octokit.issues.create({
      owner,
      repo,
      title,
      body,
      labels,
      assignees,
    });
    return {
      number: response.data.number,
      title: response.data.title,
      url: response.data.html_url,
      message: "Issue created successfully",
    };
  },

  update_issue: async (octokit, args) => {
    const { owner, repo, issue_number, title, body, state, labels } = args;
    const response = await octokit.issues.update({
      owner,
      repo,
      issue_number,
      title,
      body,
      state,
      labels,
    });
    return {
      number: response.data.number,
      title: response.data.title,
      state: response.data.state,
      url: response.data.html_url,
      message: "Issue updated successfully",
    };
  },

  add_issue_comment: async (octokit, args) => {
    const { owner, repo, issue_number, body } = args;
    const response = await octokit.issues.createComment({
      owner,
      repo,
      issue_number,
      body,
    });
    return {
      id: response.data.id,
      url: response.data.html_url,
      message: "Comment added successfully",
    };
  },

  // === PULL REQUESTS ===
  list_pull_requests: async (octokit, args) => {
    const { owner, repo, state = "open", head, base } = args;
    const response = await octokit.pulls.list({
      owner,
      repo,
      state,
      head,
      base,
    });
    return response.data.map((pr) => ({
      number: pr.number,
      title: pr.title,
      state: pr.state,
      user: pr.user?.login,
      head: pr.head.ref,
      base: pr.base.ref,
      created_at: pr.created_at,
      url: pr.html_url,
      draft: pr.draft,
    }));
  },

  get_pull_request: async (octokit, args) => {
    const { owner, repo, pull_number } = args;
    const response = await octokit.pulls.get({ owner, repo, pull_number });
    const pr = response.data;
    return {
      number: pr.number,
      title: pr.title,
      body: pr.body,
      state: pr.state,
      user: pr.user?.login,
      head: pr.head.ref,
      base: pr.base.ref,
      mergeable: pr.mergeable,
      merged: pr.merged,
      created_at: pr.created_at,
      updated_at: pr.updated_at,
      url: pr.html_url,
      additions: pr.additions,
      deletions: pr.deletions,
      changed_files: pr.changed_files,
    };
  },

  create_pull_request: async (octokit, args) => {
    const { owner, repo, title, body, head, base, draft = false } = args;
    const response = await octokit.pulls.create({
      owner,
      repo,
      title,
      body,
      head,
      base,
      draft,
    });
    return {
      number: response.data.number,
      title: response.data.title,
      url: response.data.html_url,
      message: "Pull request created successfully",
    };
  },

  create_review: async (octokit, args) => {
    const { owner, repo, pull_number, body, event } = args;
    const response = await octokit.pulls.createReview({
      owner,
      repo,
      pull_number,
      body,
      event,
    });
    return {
      id: response.data.id,
      state: response.data.state,
      message: "Review submitted successfully",
    };
  },

  merge_pull_request: async (octokit, args) => {
    const { owner, repo, pull_number, merge_method = "merge", commit_title } = args;
    const response = await octokit.pulls.merge({
      owner,
      repo,
      pull_number,
      merge_method,
      commit_title,
    });
    return {
      merged: response.data.merged,
      sha: response.data.sha,
      message: response.data.message,
    };
  },

  // === REPOSITORY ===
  get_repository: async (octokit, args) => {
    const { owner, repo } = args;
    const response = await octokit.repos.get({ owner, repo });
    const r = response.data;
    return {
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      private: r.private,
      fork: r.fork,
      stars: r.stargazers_count,
      watchers: r.watchers_count,
      forks: r.forks_count,
      open_issues: r.open_issues_count,
      language: r.language,
      default_branch: r.default_branch,
      created_at: r.created_at,
      updated_at: r.updated_at,
      url: r.html_url,
    };
  },

  list_repositories: async (octokit, args) => {
    const { username, type = "all", sort = "updated" } = args;
    let response;
    if (username) {
      response = await octokit.repos.listForUser({ username, type: type as any, sort: sort as any });
    } else {
      response = await octokit.repos.listForAuthenticatedUser({ type: type as any, sort: sort as any });
    }
    return response.data.map((r) => ({
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      private: r.private,
      stars: r.stargazers_count,
      language: r.language,
      url: r.html_url,
    }));
  },

  search_repositories: async (octokit, args) => {
    const { query, sort, order = "desc", per_page = 30 } = args;
    const response = await octokit.search.repos({
      q: query,
      sort,
      order,
      per_page,
    });
    return {
      total_count: response.data.total_count,
      items: response.data.items.map((r) => ({
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        stars: r.stargazers_count,
        language: r.language,
        url: r.html_url,
      })),
    };
  },

  get_file_contents: async (octokit, args) => {
    const { owner, repo, path, ref } = args;
    const response = await octokit.repos.getContent({
      owner,
      repo,
      path,
      ref,
    });
    const data = response.data as any;
    if (data.type === "file") {
      const content = Buffer.from(data.content, "base64").toString("utf-8");
      return {
        name: data.name,
        path: data.path,
        size: data.size,
        content,
        sha: data.sha,
      };
    }
    return data;
  },

  create_or_update_file: async (octokit, args) => {
    const { owner, repo, path, message, content, branch, sha } = args;
    const encodedContent = Buffer.from(content).toString("base64");
    const response = await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message,
      content: encodedContent,
      branch,
      sha,
    });
    return {
      path: response.data.content?.path,
      sha: response.data.content?.sha,
      commit: response.data.commit.sha,
      message: sha ? "File updated successfully" : "File created successfully",
    };
  },

  // === CODE SEARCH ===
  search_code: async (octokit, args) => {
    const { query, sort, order = "desc", per_page = 30 } = args;
    const response = await octokit.search.code({
      q: query,
      sort,
      order,
      per_page,
    });
    return {
      total_count: response.data.total_count,
      items: response.data.items.map((item) => ({
        name: item.name,
        path: item.path,
        repository: item.repository.full_name,
        url: item.html_url,
      })),
    };
  },

  // === NOTIFICATIONS ===
  list_notifications: async (octokit, args) => {
    const { all = false, participating = false, per_page = 30 } = args;
    const response = await octokit.activity.listNotificationsForAuthenticatedUser({
      all,
      participating,
      per_page,
    });
    return response.data.map((n) => ({
      id: n.id,
      reason: n.reason,
      unread: n.unread,
      title: n.subject.title,
      type: n.subject.type,
      repository: n.repository.full_name,
      updated_at: n.updated_at,
    }));
  },

  mark_notifications_read: async (octokit, args) => {
    const { last_read_at } = args;
    await octokit.activity.markNotificationsAsRead({
      last_read_at,
    });
    return { message: "All notifications marked as read" };
  },

  // === USER ===
  get_authenticated_user: async (octokit) => {
    const response = await octokit.users.getAuthenticated();
    const user = response.data;
    return {
      login: user.login,
      name: user.name,
      email: user.email,
      bio: user.bio,
      public_repos: user.public_repos,
      followers: user.followers,
      following: user.following,
      url: user.html_url,
    };
  },

  get_user: async (octokit, args) => {
    const { username } = args;
    const response = await octokit.users.getByUsername({ username });
    const user = response.data;
    return {
      login: user.login,
      name: user.name,
      bio: user.bio,
      public_repos: user.public_repos,
      followers: user.followers,
      following: user.following,
      url: user.html_url,
    };
  },

  // === PRO FEATURES (Placeholders) ===
  org_wide_permissions: async () => {
    return {
      error: "PRO_FEATURE_REQUIRED",
      message: "🔒 Organization-wide permissions is a Pro feature.",
      upgrade: "Visit https://github.com/sponsors/DebuggingMax to upgrade to Pro",
      features: [
        "Manage permissions across all org repositories",
        "Bulk user management",
        "Role-based access control",
        "Audit logging",
      ],
    };
  },

  setup_webhook: async () => {
    return {
      error: "PRO_FEATURE_REQUIRED",
      message: "🔒 Webhook setup is a Pro feature.",
      upgrade: "Visit https://github.com/sponsors/DebuggingMax to upgrade to Pro",
      features: [
        "Real-time event notifications",
        "Custom webhook endpoints",
        "Event filtering",
        "Retry logic and monitoring",
      ],
    };
  },

  advanced_search: async () => {
    return {
      error: "PRO_FEATURE_REQUIRED",
      message: "🔒 Advanced search is a Pro feature.",
      upgrade: "Visit https://github.com/sponsors/DebuggingMax to upgrade to Pro",
      features: [
        "Search across all organizations",
        "Advanced filters and facets",
        "Search analytics and insights",
        "Saved search queries",
      ],
    };
  },
};
