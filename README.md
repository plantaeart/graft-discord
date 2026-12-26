# Graft Discord

Connect your Discord servers to Agent For Everyone (AFE) and let the assistant set them up, check them and moderate them.

- The assistant guides you through creating a Discord bot, inviting it to your server and linking its token (the `discord-setup` skill).
- It then manages the server through a Discord MCP server: channels, categories, permissions, roles, members and moderation (the `discord-manage` skill).
- A **Servers** page in the sidebar shows each managed server: its channels, its roles, and what is left to do by hand in Discord.

A bot cannot create a Discord server: you create it, the assistant does the rest.

## Requirements

- AFE 0.58.0 or later.
- A Discord account and a server you own.
- Node.js 22 or later on the computer that runs the assistant (the MCP server starts with `npx`).

## Install

Add the repository on the Grafts page (Source: Git), or:

```
afe add git:github.com/plantaeart/graft-discord@<release tag>
```

A git Graft installs on a release tag: pick the newest one listed.

## Step by step

1. **Create your Discord server** if you do not have one: the + button at the bottom of the server list, then "Create My Own". A bot cannot create a server.
2. **Create the bot.** Open the Discord Developer Portal (discord.com/developers/applications), create an application, open its **Bot** page and press **Reset Token**. Keep the token: it goes into AFE in step 5, never into the chat.
3. **Turn on the Server Members Intent** on the same Bot page and save. It lets the assistant list the members of your server.
4. **Invite the bot.** Copy the Application ID from the General Information page, put it in place of CLIENT_ID in this address and open it:

   ```
   https://discord.com/oauth2/authorize?client_id=CLIENT_ID&scope=bot&permissions=1100451153078
   ```

   Pick your server and authorize. The link asks for the rights the tools need (channels, permissions, roles, members, moderation), not Administrator.
5. **Link the token.** In AFE, open **MCP & API keys › MCP servers**, find **Discord** under this Graft and add the bot token as its key. Then reload the chat.
6. **Check.** Ask the assistant: "List my Discord servers". It names the servers the bot is in. If yours is missing, the invite was not accepted.
7. **Start.** Ask for what you want, for example "Set up my server for a gaming community" or "Audit the permissions of my server". Anything that cannot be taken back needs your yes first.
8. **See your servers.** Open **Modules › Servers**. **Refresh** asks the assistant to read a server again; **Audit permissions** asks for a permission review.

The assistant can do steps 2 to 7 with you in the chat: click **How do I use it?** on the home screen. It skips the steps you have already done.

The Servers page shows what the assistant last read, not the live server: changes made directly in Discord appear after a refresh.

## What the assistant can and cannot do

The tools cover channels, categories, permission overwrites, roles, members (kick, ban, timeout, prune) and the audit log.

They do not read or send messages, and they do not cover the server name and icon, the verification level, AutoMod, onboarding, the welcome screen, emoji and stickers. The assistant tells you where to change these in Discord and lists them on the Servers page.

## Development

- `afe check` validates the Graft.
- `npm test` (Node 23.6 or later) runs the tests of the snapshot reader.

## Licence

MIT, see [LICENSE](LICENSE).
