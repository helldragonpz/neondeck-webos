# Use the TV as an extra PC monitor

The PC creates a separate display, and Moonlight carries that display to the TV. You move a player or other windows onto it with the PC mouse, just as with a fourth HDMI monitor. The three existing physical displays keep their own desktops and settings.

![TV monitor controls in the offline browser preview](images/wireless-display.png)

## KDE Wayland host setup

The helper is tested on KDE Plasma 6.6.7 / Ubuntu 26.04 with Sunshine's KWin capture backend. It creates a 1920×1080 virtual display on the right of the existing screens, aligned with the primary screen. It keeps every existing display's position, mode, rotation, scale and priority.

1. Install [Sunshine](https://docs.lizardbyte.dev/projects/sunshine/latest/md_docs_2getting__started.html) on the PC and complete its local account setup.
2. From the repository or USB bundle, run this **as your normal desktop user**:

   ```sh
   python3 host/kde/setup.py install
   ```

   Python 3.10+, GCC, `pkg-config`, Wayland development headers/scanner, `kbuildsycoca6` and `kscreen-doctor` are required. On Ubuntu, the compiler/scanner dependencies are supplied by `build-essential`, `pkg-config` and `libwayland-dev`.
3. The installer builds a small local display helper and registers two user services. The display helper uses KDE's Wayland protocol and has no VNC or TCP server. Its connection is limited to local Unix sockets. KDE should now show **Virtual-NeonDeck-TV** as an additional display.
4. A separate Sunshine profile named **Tanados TV monitor** captures this output. It uses base port **48189** and the local administration page **https://localhost:48190**. It can use your existing Sunshine login without resetting it. The original Sunshine configuration, applications and paired clients are retained.
5. On the TV, open **Wireless display → TV monitor**. Install Moonlight from the offered official Homebrew catalogue details if needed. Select **Tanados TV monitor**. If discovery does not find it, add the PC's local address followed by **:48189** manually.
6. Enter the pairing PIN shown on the TV into the dedicated Sunshine profile's local PIN page. Then choose **TV - Fourth monitor** in Moonlight.
7. When an owner-configured private display target is present on the TV, the NeonDeck button opens this paired screen directly. Otherwise select the TV profile and application in Moonlight.
8. Drag a window from the rightmost PC screen across its right edge onto the TV display. The dedicated profile disables remote keyboard, mouse and controller input, so you continue working from the PC.

The installer does not change firewall rules or open router ports. If a firewall blocks the new profile, allow only the intended TV or trusted network; the dedicated port family is the usual Sunshine port family offset by 200. UPnP stays disabled. No LG account or LG cloud relay is needed for the Moonlight route.

## Turn the extra monitor on or off

The PC application menu gets **NeonDeck TV monitor - On** and **NeonDeck TV monitor - Off** shortcuts. Off disconnects this TV stream and removes the extra output. KDE moves its windows onto the remaining desktop; the applications keep running. On creates the extra display again.

The same controls are available from the source/bundle:

```sh
python3 host/kde/setup.py on
python3 host/kde/setup.py off
python3 host/kde/setup.py status
```

The TV profile starts with the graphical login session. To stop it starting automatically, disable the user service and turn the display off:

```sh
systemctl --user disable neondeck-tv-stream.service
python3 host/kde/setup.py off
```

Host configuration and pairing state remain private under `~/.config/neondeck-tv-monitor/` and `~/.local/state/neondeck-tv-monitor/`. Do not publish these directories, the original Sunshine state or Moonlight's `conf/key` directory.

## Picture, sound and other PCs

Start with **1920×1080, 60 fps, H.264, stereo and 15–20 Mbps**. Match the virtual monitor resolution to Moonlight's requested resolution. Stream quality is separate from the Home wallpaper settings. Protected video services can restrict capture; use their TV apps when appropriate.

Hold **Back** in Moonlight for the stream overlay, then disconnect without quitting the PC application when you want the player to stay running. The TV Home button returns to NeonDeck. See [Moonlight's remote shortcuts](https://github.com/mariotaku/moonlight-tv/wiki/Input-Shortcuts).

The bundled host helper is for KDE Wayland. A Windows PC needs its own virtual display configured before Sunshine can stream an extended desktop. Selecting a physical screen in Sunshine duplicates that screen; the separate virtual output is what makes the TV an additional monitor.

## Validation

On the test PC, KDE and XWayland reported four enabled monitors. A real test application window was moved into the fourth display's coordinates. The original three displays' positions, modes, rotation, scale and priorities were preserved. The dedicated Sunshine log confirmed KWin/PipeWire capture of **Virtual-NeonDeck-TV at 1920×1080** and an NVIDIA H.264 encoder. The original and TV profiles have separate host identities; original Sunshine settings were retained. The helper's registered desktop entry grants the specific KDE screencast interface; global permission checks are kept enabled.

On the LG 55UR73003LA test TV, Moonlight 1.6.36 installed and reached the foreground. The dedicated host was added privately and the receiver was set to view-only. All 47 wallpapers, local credentials, 17 privacy settings and declined LG agreements were preserved. The TV was paired to the dedicated host and live picture was verified on the TV: its private display captures showed the fourth-screen test window advancing from Frame 12 to Frame 18. The existing Sunshine credential file remained byte-identical; temporary local setup credentials were removed. Audio and physical latency still need the owner's feedback.

Browser checks cover the menu, missing-client package confirmation, client launch and guide. Host tests cover placement, physical-display priorities and mode-ID changes. The protocol XML is KDE's LGPL-2.1-or-later work; its source and licence are in `host/kde/protocols/`. Other preview artwork is original geometric illustration. Sunshine and Moonlight remain separate upstream projects.

The optional TV target file `/var/lib/tanados-tv/neondeck-display-target.json` contains only the paired `host_uuid` and numeric `host_app_id`. It stays on the TV, is validated before use and is not bundled. The authenticated launch action runs only while Home is foreground and restarts only the Moonlight client before passing its launch parameters. It defers if another TV application takes foreground.

The authenticated direct-launch action was also verified on the TV: it opened the paired fourth-monitor application, and an unauthenticated request was rejected. The [real-TV gallery](SHOWCASE.md) includes a capture of an original PC validation card delivered through this stream.
