# 🐙 MCP Server GitHub

[![npm version](https://badge.fury.io/js/@debuggingmax%2Fmcp-server-github.svg)](https://www.npmjs.com/package/@debuggingmax/mcp-server-github)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/DebuggingMax?style=social)](https://github.com/sponsors/DebuggingMax)

A **Model Context Protocol (MCP)** server that provides seamless GitHub API integration for Claude and other AI assistants. Enable your AI to manage issues, pull requests, repositories, and more!

## ✨ Features

- 📋 **Issues Management** - List, create, update, and close issues
- 🔀 **Pull Requests** - View PRs, check status, manage reviews
- 🔍 **Repository Search** - Search code, issues, and repositories
- 🔔 **Notifications** - Check and manage GitHub notifications
- ⚡ **Actions Status** - Monitor workflow runs and job status
- 📁 **File Operations** - Read repository contents and file trees

## 🚀 Quick Start

### Installation

```bash
npm install -g @debuggingmax/mcp-server-github
```

### Configuration

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "github": {
      "command": "mcp-server-github",
      "env": {
        "GITHUB_TOKEN": "your-github-token"
      }
    }
  }
}
```

Or run directly:

```bash
GITHUB_TOKEN=your-token mcp-server-github
```

### Getting a GitHub Token

1. Go to [GitHub Settings → Developer settings → Personal access tokens](https://github.com/settings/tokens)
2. Generate a new token (classic) with these scopes:
   - `repo` - Full control of private repositories
   - `notifications` - Access notifications
   - `workflow` - Update GitHub Action workflows
3. Copy the token and add it to your configuration

## 🛠️ Available Tools

| Tool | Description |
|------|-------------|
| `list_issues` | List issues in a repository |
| `create_issue` | Create a new issue |
| `update_issue` | Update an existing issue |
| `get_issue` | Get details of a specific issue |
| `list_pull_requests` | List pull requests |
| `get_pull_request` | Get PR details with diff |
| `search_repositories` | Search GitHub repositories |
| `search_code` | Search code across repositories |
| `get_file_contents` | Read file contents from a repo |
| `list_notifications` | List your notifications |
| `get_workflow_runs` | Get GitHub Actions status |

## 📖 Usage Examples

Once configured, you can ask Claude:

- *"List open issues in my repo"*
- *"Create an issue for the login bug"*
- *"Show me the latest pull requests"*
- *"Search for authentication code in my project"*
- *"What's the status of my GitHub Actions?"*

## 🏢 Pro & Enterprise {#enterprise}

Need more power? **MCP Server GitHub Pro** offers advanced features for teams and enterprises:

| Feature | Open Source | Pro | Enterprise |
|---------|:-----------:|:---:|:----------:|
| Basic GitHub Operations | ✅ | ✅ | ✅ |
| Single Repository | ✅ | ✅ | ✅ |
| **Multi-Repo Support** | ❌ | ✅ | ✅ |
| **Team Management** | ❌ | ✅ | ✅ |
| **Advanced Analytics** | ❌ | ✅ | ✅ |
| **Webhook Integration** | ❌ | ✅ | ✅ |
| **Custom Workflows** | ❌ | ❌ | ✅ |
| **SSO/SAML Support** | ❌ | ❌ | ✅ |
| **Priority Support** | ❌ | ✅ | ✅ |
| **SLA Guarantee** | ❌ | ❌ | ✅ |
| **On-Premise Deployment** | ❌ | ❌ | ✅ |

### 📬 Contact for Enterprise

Interested in Pro or Enterprise? We'd love to hear from you!

- 📧 **Email:** [enterprise@example.com](mailto:enterprise@example.com)
- 💬 **GitHub Discussions:** [Start a discussion](https://github.com/DebuggingMax/mcp-server-github/discussions)
- 📄 **Details:** [Enterprise Documentation](./docs/ENTERPRISE.md)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 💖 Support

If you find this project useful, please consider:

- ⭐ Starring the repository
- 🐛 Reporting bugs
- 💡 Suggesting new features
- ❤️ [Sponsoring on GitHub](https://github.com/sponsors/DebuggingMax)

---

Built with ❤️ by [DebuggingMax](https://github.com/DebuggingMax)
