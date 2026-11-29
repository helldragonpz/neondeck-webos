# NeonDeck for webOS

A console-style Home screen for rooted LG TVs, built on [CleanYourTV](https://github.com/lasharor/cleanyourtv-WebOS). Matching icons, real video wallpapers, seasonal playlists and a Homebrew app shop run on the TV. Your computer can be switched off after installation.

![NeonDeck running on the LG test TV](docs/images/tv/motion-home-050.png)

*Actual display capture from the LG 55UR73003LA test TV. [See the real-TV gallery and wallpaper credits](docs/SHOWCASE.md).*

- Wallpaper browsing with a left or right preview, optional animated preview and background downloads.
- HD 720p, Full HD 1080p and opt-in 4K downloads where the original video supports them. Lower-resolution files are never enlarged to pretend to be 4K.
- Wallpaper deletion, preview-cache cleanup, app removal and warnings based on actual free TV storage.
- Multiple wallpapers per holiday, configurable Christmas dates and Bulgarian Orthodox Easter timing. New Year and Halloween are optional. Automation starts off.
- Four complete holiday icon sets replace the console, app and navigation artwork: Christmas, Easter, New Year and Halloween. Choose Automatic, Off or a holiday to use immediately.
- Auto Theme matches Home icon colours to the selected wallpaper locally, with a saved manual override. Twelve icon styles, eleven focus animation choices, sizes, outlines, corners, dock opacity, clock size, image fit and dimming.
- A visual Theme Studio and card-based App Shop with category tabs and remote navigation.
- Glass menu surfaces, a Wallpaper Studio with large thumbnails, side previews and card-based storage controls. [Glass menus and local app launch checks](docs/GLASS-AND-APP-LAUNCH.md).
- Kinetic and Minimal TV artwork families, six new effects that animate the actual symbol parts, adjustable motion speed and amount, and remote response controls. See [Icons, motion and remote response](docs/MOTION-AND-REMOTE.md).
- One themed shop for the official webOS Homebrew catalogue: browse, install, update, open and remove apps. Commercial streaming apps still require their normal installation and accounts.
- A Wireless display menu and KDE Wayland host helper for using the TV as a separate PC monitor through Moonlight and Sunshine. [Connection guide](docs/WIRELESS-DISPLAY.md).
- Per-TV credentials, local-only helper services, preserved input labels and saved preferences, installation backup and rollback.

The [startup fix](docs/STARTUP.md) that suppresses LG's automatic Home screen and opens NeonDeck once the replacement is ready, with standby/wake handling and a saved setting for recovery. A cold boot can show the last input while Homebrew starts.

**Installable release v0.8.0. Tested on LG 55UR73003LA, firmware 33.31.75, webOS 25.** Other models need the checks in [Compatibility](docs/COMPATIBILITY.md). Root access, an aarch64 kernel, Node 16.20+ and the reviewed CleanYourTV frontend are required. Developer Mode alone cannot replace Home. This release cannot promise support for every LG TV.

For installation using the remote, follow [TV-only setup and USB repair](docs/TV-SETUP.md). Get the setup IPK and USB ZIP from [Releases](https://github.com/helldragonpz/neondeck-webos/releases/latest). The USB route needs the setup app already installed; stock LG media apps cannot run it.

Version 0.2.0 adds immediate pointer previews, reused menu rows for faster focus movement, optional wallpaper pausing in menus, short button animations with an Off choice, and Clean/Glass/Large/Analogue clock styles. Clock date, 12/24-hour format, seconds, language, position and timezone are configurable.

Start with the [illustrated installation guide](docs/INSTALL.md). Read [Privacy](docs/PRIVACY.md), [Recovery](docs/RECOVERY.md) and [validation details](docs/VALIDATION.md) before installing. Owner network settings and credentials are excluded. Wallpaper video files are not bundled; documentation captures show optional backgrounds with source credits.

## Complete holiday icon sets

![Christmas icon set on the real TV](docs/images/tv/christmas-home.png)

Open **Customise → Holiday icon sets**. Christmas uses gingerbread controllers, a gift-wrapped TV, bauble playback icons and candy-striped lettering. Easter, New Year and Halloween each have their own complete drawings for apps and navigation. **Automatic** follows the active holiday wallpaper playlist; **Off** restores everyday icons.

## Settings and apps on the TV

![Glass Wallpaper Studio on the real TV](docs/images/tv/wallpaper-studio-060.png)

Wallpaper Studio provides large gallery previews, downloads, seasonal playlists and storage cards. Choose the menu material under **Customise → Theme & appearance → Layout → Menu surface**. Theme Studio also provides colours, twelve icon finishes, animations, clock and layout controls. The [full gallery](docs/SHOWCASE.md) shows the actual App Shop, wallpaper previews, holiday controls and all four seasonal icon sets.

Build and test locally with Python 3.10+ and Node 16.20+:

```sh
python3 build.py
node tests/core.cjs
python3 -m unittest discover -s tests -p 'installer.py'
python3 tools/audit_public.py
```

NeonDeck code is MIT licensed. Upstream licenses and artwork credits are in [THIRD-PARTY.md](THIRD-PARTY.md). This project is independent of LG, Apple, Sony and the services shown.

Version 0.2.1 repairs long 4K wallpaper conversions: duration-based time budgets, a bounded 320 MiB conversion worker, protected active posters, correct widescreen quality checks, retained errors and retry without downloading a complete source again. Clear preview cache also removes the retained retry source.

Version 0.3.0 introduces Auto Theme, a local wallpaper-colour matcher with a saved manual override, eight icon finishes and five icon animation choices. Theme Studio and App Shop use visual cards, category tabs and remote-friendly navigation. App details and installation/removal confirmations remain separate steps.

Version 0.3.1 adds distinct pixel, filled and duotone artwork alongside the original line icons, and introduces Sticker, Metal and Hologram materials. All twelve styles have three-icon previews on one screen. Dock and Apps grid rendering now share the same style rules, including circular Orbit frames.

Version 0.4.0 adds four original holiday icon sets with locally rendered SVG artwork and saved appearance controls. The documentation gallery now includes actual-TV display captures.

Version 0.5.0 adds two complete 25-symbol artwork families, six new animations of actual symbol parts, a visual motion library, speed/amount controls, immediate Home/menu input handling, navigation wrapping and response diagnostics. Rapid card focus coalesces preview work to one frame. The earlier startup fix is included; native-app and physical remote latency remain separate owner checks.

Version 0.6.0 adds glass menu materials, a landscape wallpaper gallery, card-based storage controls and a reversible local fix for LG's general-terms app launch gate on the reviewed model and firmware. Agreement choices remain unchanged. The local fix checks again after app updates while Home is foreground. See [details and controls](docs/GLASS-AND-APP-LAUNCH.md).

Version 0.7.0 adds Wireless display to the toolbar, original connection artwork and a remote-friendly pairing/quality guide. It opens the native Moonlight client or offers its existing verified-package installation flow. PC-side Sunshine setup and PIN pairing are required.

Version 0.8.0 adds a real extended-desktop setup for KDE Wayland: a separate virtual TV output, preserved physical monitors, a dedicated Sunshine profile with PC input kept local, and PC shortcuts to turn the display on or off. Host sources and setup are included in the USB bundle. The test TV was paired and verified showing the independent fourth screen with advancing live picture. New installations use their own PIN pairing.
