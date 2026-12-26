---
name: discord-setup
description: Use when the user wants to connect a Discord server to this Graft, set up the bot for the first time, or fix a connection that does not work (no server listed, missing permissions, "used disallowed intents"). To show what the Graft can do once connected, use the discord-guide skill.
---

# Connect a Discord server

The user does each step by hand in Discord and in AFE. You say what to do, one step at a time, in plain words, and wait for their answer before the next one. You check with the Discord tools what can be checked.

A bot cannot create a server: the user creates it, or picks one they already have.

## Steps

1. **The server.** Ask the user to create their Discord server (the + button at the bottom of the server list, then "Create My Own"), or to tell you which one they want managed. Wait for their answer.
2. **The application and its bot.** Ask them to open the Discord Developer Portal (discord.com/developers/applications), create an application, open its **Bot** page and press **Reset Token**. They keep the token; they do not paste it in the chat.
3. **The intent.** On the same Bot page, ask them to turn on **Server Members Intent**, then save. It lets the tools list the members. No other intent is needed: the loaded tools do not read messages.
4. **The invite.** Ask for the Application ID (General Information page). Give them this address with the ID in place of CLIENT_ID, and ask them to open it, pick the server and authorize:

   ```
   https://discord.com/oauth2/authorize?client_id=CLIENT_ID&scope=bot&permissions=1100451153078
   ```

   It asks for the permissions the loaded tools need (channels, permissions, roles, members, moderation), and not Administrator. If more toolsets are switched on in `.mcp.json`, the number must grow with them.
5. **The token in AFE.** Ask them to open AFE's MCP servers page, find **Discord** under this Graft, and add the bot token as its key. The token stays there. Then they reload the chat: the Discord tools arrive only after the reload. If the Discord tools are already there, this step is done.
6. **Check.** List the servers the bot is in. If the user's server is not listed, the invite was not accepted: go back to step 4.
7. **The bot's place.** List the roles. The bot manages only the roles below its own. If a role it must manage is above it, ask the user to drag the bot's role above it in Server Settings, Roles.
8. **The folder.** The snapshot of each server is written in the folder of the chat you work in. If this chat has no folder, ask the user to open a Dev chat in a folder for their servers and continue there.
9. **Done.** Go on with the discord-manage skill: write the snapshot, then offer to set the server up.

## When it does not work

| What you see                      | What to say                                          |
| --------------------------------- | ---------------------------------------------------- |
| No Discord tool                   | The token is not added, or the chat was not reloaded: step 5 |
| "Used disallowed intents"         | The Server Members Intent of step 3 is off           |
| "Missing Access" or "Missing Permissions" | The bot lacks a permission, or a role sits above it: steps 4 and 7 |
