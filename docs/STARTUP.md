# Opening NeonDeck at power-on

LG can open its original Home before Homebrew Channel runs the scripts that replace it. On the test TV, the app manager started about 7 seconds into a cold boot and the Home replacement finished at 71 seconds. Replacing Home later does not prevent that first screen.

The startup fix saves LG's **Home Auto Launch** setting, turns it off through the settings service, and opens Home after the mounted page matches the approved NeonDeck frontend and the app manager reports a web app. The existing local management service follows the TV's power state; no computer or internet service is needed.

- At a cold start, the last input can show while the Homebrew startup hooks finish. NeonDeck then opens. This fix does not make Homebrew hooks run before LG's operating system.
- On a wake from standby or suspend, NeonDeck opens after a short settling delay.
- Starting an app with a streaming shortcut or casting preserves that app. Installing an update or restarting the management service on a TV already running also preserves the current screen.
- If the replacement is unavailable, the handler times out and leaves the current input or app alone. The existing CleanYourTV recovery remains available.

Suppressing LG's automatic screen does not prove that none of its original code is preloaded before the root hooks run. The fix leaves the read-only firmware intact.

## Verify on your TV

1. Install the updated NeonDeck setup payload.
2. Turn the TV off with the remote, wait ten seconds, then turn it on.
3. Check that LG Home does not appear and NeonDeck opens. A last-input picture while a cold boot finishes is expected.
4. Repeat with an app shortcut to check that the selected app stays in front.

The management service logs `Startup Home:` with its result. Its authenticated loopback `/startup/status` endpoint reports the power state, pending attempt and last result. Do not share authentication tokens or raw device logs publicly.

## Recovery

To stop opening NeonDeck automatically, set `enabled` to `false` in `/var/lib/tanados-tv/neondeck-startup.json`, then restart only `tanados-management.service`. Home remains available from the remote. `DISABLE-PERSONAL-UI` or CleanYourTV's `DISABLE` marker also prevents the handler from opening Home.

The normal uninstall command restores the saved **Home Auto Launch** preference before removing startup files:

```sh
node /var/lib/tanados-tv/neondeck-uninstall.js
```

Updating NeonDeck preserves the original preference backup and a saved automatic-start opt-out. It keeps downloaded wallpapers and input labels.
