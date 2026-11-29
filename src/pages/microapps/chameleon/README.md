# Chameleon game

Open `/microapps/chameleon`. This is a multiplayer game: each player uses their own browser/device and joins the same room. It requires the external Google Apps Script game service; it does not have an offline mode.

## Set up a game

1. Enter your name and select **Create game**. The creator becomes the host.
2. Share the four-character room code. Other players enter their names and the code, then select **Join game**.
3. The host checks the player list and configures the topic, minimum/maximum Chameleons, whether zero Chameleons can occur, whether Chameleon votes count, and scoring. The service validates game actions and player counts.
4. Select **Start game**, directly below the player list and above settings. This control is only available to the current host. Settings are sent when edited, so wait for an update to finish before starting.

## Play a round

1. Look at your private role screen without showing it to others. Regular players see the secret word; Chameleons do not. Everyone sees the topic's possible words.
2. In person or over voice chat, take turns giving a clue associated with the secret word. Clue discussion happens outside the app. Try to identify who is bluffing without giving away the word.
3. The host selects **Vote**. Eligible players choose a suspect or the displayed no-one/abstain option. Eliminated players cannot participate in remaining votes; Chameleon participation follows the room setting.
4. During the first vote, eligible Chameleons can submit a secret-word guess. Guesses remain hidden until the reveal.
5. Once all required votes arrive, the host selects **Reveal**. The service may return an intermediate vote result: ties allow another vote, and additional votes may be required when more Chameleons remain. The host uses **Vote again** or **Start vote N** as offered.
6. The final results show the secret word, Chameleons, guesses, vote history, round scores, and total scores. The host can select **New round**, or **Restart game / reset scores** for a fresh game.

The server determines roles, voting outcomes, round progression, and scoring. The client displays its response; it does not calculate final scores locally.

## Default scoring

The host can change these values in the lobby.

| Setting | Default |
| --- | ---: |
| Player votes correctly | +1 |
| Chameleon escapes | +2 |
| Chameleon survives a vote | +1 |
| Chameleon guesses word | +1 |
| Players when Chameleon guesses word | -1 |
| Abstain | 0 |
| Player votes no one correctly | +3 |
| Player votes no one incorrectly | -2 |

These are the settings sent by the client, not a guarantee of how every deployed service version combines scoring events.

## Rejoining and troubleshooting

- The browser stores a player ID, your name, and a separate token per room in localStorage. After a reload, enter the room code and join again using the same browser/profile. Clearing storage, using private browsing, or changing devices creates a different identity; host recovery depends on the service recognizing your saved token.
- Host controls follow the server's `me.isHost` flag. If an older service omits this flag, the client falls back to whether the current session created the room. An explicit server `false` always wins.
- Start Game appears in the **lobby**, not on the initial name/room form. Regular players do not see it. It is disabled while an action is pending. Once a round starts, it is replaced by phase-specific controls.
- State refreshes every six seconds and immediately after actions. **Refresh** requests an update manually. **Leave** clears the current screen/session; it does not clear the stored browser identity.
- If the screen stays on “Loading game…”, check the displayed error and network access to `script.google.com` and its redirects. The current JSONP read has no timeout, so a request blocked without an error event can remain pending. No service source or deployment logs are included in this repository.

## Implementation and regression checks

`src/pages/microapps/chameleon/index.tsx` contains the UI, identity storage, and polling transport. `topics.json` supplies the words sent with `startRound`. Requests use form-encoded POST actions and JSONP reads. POST uses `no-cors`, so a successful fetch alone cannot confirm that the service accepted an action; the following state response is the source of truth.

To run the browser regression checks:

```sh
npm run dev -- --host 127.0.0.1 --port 5180
# In another terminal:
node --test src/pages/microapps/chameleon/index.test.cjs
```

The checks cover returning/new hosts, ordinary players, revoked host privileges, the legacy fallback, mobile Start Game placement, and the start-round payload/transition. Every game-service request is intercepted; these checks never create or modify live rooms. They do not verify the deployed service's rules or permissions.
