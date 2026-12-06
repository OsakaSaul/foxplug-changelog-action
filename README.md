# FoxPlug Changelog and Launch Posts

**FoxPlug is your startup's chief of staff: it reads your whole stack and tells you what to fix, what to say, and what to skip.**

This GitHub Action is one of the 15 sources FoxPlug reads. Every release or push to your main branch is sent to your FoxPlug project, where it becomes a changelog entry and ready-to-post launch updates, waiting for you to approve.

[Watch the 2-minute video](https://youtu.be/XeH2EG8QBGk) · [See plans](https://foxplug.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=foxplug-changelog-action) · [The Action's page](https://foxplug.com/github-action?utm_source=github&utm_medium=readme&utm_campaign=foxplug-changelog-action)

A live example: [FoxPlug's own changelog](https://foxplug.com/changelog/foxplug/?utm_source=github_marketplace&utm_medium=readme&utm_campaign=changelog_action), written by FoxPlug from its own commits.

Which one to use: this action sends each release or push into a FoxPlug project; [FoxPlug update writer](https://github.com/OsakaSaul/foxplug-action "The other FoxPlug action: a weekly update in your repository, no account") writes a weekly update into your repository with no account.

## What you get back

- **Today brief**: one thing to fix, one to say and one to skip, with where each number came from.
- **Verdicts**: every win gets one plain label (worth a post, mention it briefly, or skip it) and the reason for it.
- **Drafts you approve**: a changelog entry and a post for each platform. FoxPlug never posts for you; nothing goes out until you approve it and press send.

## Install in 3 steps

1. **[Get your token](https://foxplug.com/app/?connect=github-action&utm_source=github_marketplace&utm_medium=readme&utm_campaign=changelog_action)**. This opens the GitHub Action row of your FoxPlug project (you sign up or sign in first if you need to). Press **Create a token**. It is shown once.
2. In your repository, open **Settings → Secrets and variables → Actions → New repository secret**. Name it `FOXPLUG_TOKEN` and paste the token.
3. Add this file as `.github/workflows/foxplug.yml`:

```yaml
on: { push: { branches: ['**'] }, release: { types: [published] } }
jobs:
  foxplug:
    runs-on: ubuntu-latest
    steps:
      - { uses: OsakaSaul/foxplug-changelog-action@v1, with: { foxplug-token: "${{ secrets.FOXPLUG_TOKEN }}" } }
```

That's it. The next release shows up in FoxPlug as a draft and a changelog entry, waiting for you. Pushes are gathered by day: a single commit on its own waits until the next push that day joins it.

What it looks like once you publish (a picture; the live page is linked above):

[![A changelog written by FoxPlug from a repository's commits](docs/example-changelog.png)](https://foxplug.com/changelog/foxplug/?utm_source=github_marketplace&utm_medium=readme&utm_campaign=changelog_action "Open the live example changelog")

## Tell your team in Slack or Discord

The action's one-sentence result is available as `steps.<id>.outputs.message`. [examples/foxplug-then-chat.yml](examples/foxplug-then-chat.yml) posts it, with the run link, to a Slack or Discord webhook (kept in a repository secret). It sends only that sentence and the link, passes the message through an environment variable rather than a shell line, and never fails your build if the chat is down. The script and its tests are in [examples/](examples/).

## What it does

- **On a release**: sends the release name, notes, tag and link.
- **On a push to the default branch**: sends the subject line of each commit in that push. Pushes to other branches send nothing.
- FoxPlug writes a changelog entry and launch posts from it, in your voice, as drafts. **Nothing is posted until you approve it.**
- The run's log says in one sentence what happened, for example that a draft is waiting, or that this release was already captured.

## What leaves your runner

Only what is listed above: release name, notes, tag and link, or commit subject lines. **Nothing else leaves the runner: no source code, no secrets, no environment.** The script is one file with no dependencies, [index.js](index.js), so you can read every line of it.

## Inputs

| Input | Required | What it is |
| --- | --- | --- |
| `foxplug-token` | yes | Your project token, from the repository's secrets. |
| `project` | no | Your FoxPlug project name, as a check that the token is the one you meant. |
| `github-token` | no | Used only to list the commits of a push with more than 20 of them. The default workflow token is enough. |

## Revoking

Revoke the token in your FoxPlug project at any time; the next run then stops with a message saying so.

## Licence

MIT

---

Part of the Fox family, made by one developer: [FoxAPIs](https://foxapis.com), [FoxPlug](https://foxplug.com/?utm_source=github&utm_medium=readme&utm_campaign=foxplug-changelog-action), [GetFoxChat](https://getfoxchat.com/?utm_source=github&utm_medium=readme&utm_campaign=foxplug-changelog-action) and [MentionFox](https://mentionfox.com/?utm_source=github&utm_medium=readme&utm_campaign=foxplug-changelog-action). Every product is listed at https://github.com/OsakaSaul/OsakaSaul .
