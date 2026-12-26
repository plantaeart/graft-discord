---
name: discord-guide
description: Use when the user asks how to use this Graft, what it can do with Discord, or where to start after connecting, and when they want to be walked through it step by step.
---

# Show how to use it

Walk the user through it in plain words, one step at a time. Check what is already done and skip those steps; never ask them to repeat one.

1. **What it is.** In two sentences: the assistant manages their Discord servers through their own bot; the bot can do only what its Discord permissions allow, and the user stays the owner.
2. **Is it connected?** If the Discord tools are not there, the bot is not set up yet: go through the discord-setup skill with them (the server, the bot, the invite, the token), then come back here.
3. **Which server?** List the servers the bot is in and ask which one they want to start with.
4. **What they can ask for.** One example per item, then offer to do the first one now:
   - set up the server: "Set up my server for a gaming community" (categories, channels, roles)
   - change who sees what: "Make #announcements visible only to members"
   - check the server: "Audit the permissions of my server", "Show the audit log of the last day"
   - members: "List the members with the Moderator role", "Ban user X"
5. **What it cannot do.** It does not read or send messages. It cannot change the server name and icon, the verification level, AutoMod, onboarding, the welcome screen, emoji or stickers; for these it says where to click in Discord.
6. **The Servers page.** Modules › Servers shows each managed server as of the last time the assistant read it; Refresh reads it again.
7. **Safety.** Anything that cannot be taken back needs their yes first. The bot token stays in AFE's settings.

End by asking what they want to do first.
