# Changelog

What each release changes. Add your lines under Unreleased while you work; before `afe graft publish`, rename it to `## [x.y.z] - YYYY-MM-DD` and commit.

## [Unreleased]

## [0.4.0] - 2027-01-02

### Added

- Quick tools on AFE's start screen: Audit permissions.

### Changed

- "Check my servers" and "Audit permissions" offer Set up until the Discord server is ready.
- `afe.yaml` names no AFE version: this Graft has its own.

## [0.3.0] - 2026-12-26

### Changed

- "Connect my server" on the Servers page shows the message and lets the user pick the chat it goes to (a new chat, the open chat or another one) before sending.

## [0.2.0] - 2026-12-26

### Changed

- The Servers page reads the servers from AFE's own data, one row per server saved by the assistant, instead of snapshot files in a folder: no folder to link, and it works in every chat type. Snapshots saved in a folder before this release show again after the assistant refreshes them.

## [0.1.0] - 2026-12-26

### Added

- Discord MCP server (`@pasympa/discord-mcp`, pinned) with the bot token as a key: channels, permissions, roles, members and moderation tools.
- `discord-setup` skill: guides the user through creating the bot, inviting it and linking the token.
- `discord-manage` skill: rules for acting on a server, and the snapshot each server gets.
- Servers page (sidebar): shows the channels, roles and manual steps of each managed server from its snapshot, with Refresh and Audit permissions buttons.
- Home cards: Connect my server, Check my servers.
- Logo (`assets/logo.svg`): a speech bubble with a `#`.
- `discord-guide` skill and a "How do I use it?" home card: a step-by-step walkthrough, from the bot to the first request.
- Step-by-step setup in the README.

### Changed

- The bot no longer asks for the Message Content intent; no loaded tool reads messages.
