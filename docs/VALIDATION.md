# Validation for the preview release

Latest validation: 29 November 2026. Hardware: LG 55UR73003LA, firmware 33.31.75, webOS 25 / SDK 10.3.2. Earlier release checks are retained below.

Version 0.8.0 creates a separate KDE virtual TV output rather than selecting a physical monitor for duplication. KDE and XWayland reported four monitors; an independent test window was moved inside the fourth output's coordinates. The three physical displays retained their position, mode, scale, rotation and priority. Dedicated Sunshine startup confirmed capture of Virtual-NeonDeck-TV at 1920×1080 through KWin/PipeWire and an NVIDIA H.264 encoder. The two Sunshine profiles have distinct identities; the TV profile disables remote input and keeps the original profile separate. Host placement/mode tests pass. The dedicated host and TV were paired; live TV captures showed an independent fourth-screen test window advancing from Frame 12 to Frame 18. Original Sunshine credentials remained byte-identical and temporary setup credentials were deleted. Audio and physical latency remain owner checks. [Fourth monitor setup](WIRELESS-DISPLAY.md).

Version 0.7.0 adds browser checks for the wireless display cards, missing-client installation confirmation, installed-client launch, quality guidance and connection guide. The existing full suite also passes. The official Moonlight client installed and opened on the test TV. Sunshine started on the Linux PC, found an NVIDIA H.264 encoder and answered a server-info request from the TV. No firewall change was needed. Owner PIN pairing, streamed picture/sound and physical-remote latency still require a live viewing test. [Setup and scope](WIRELESS-DISPLAY.md).

Version 0.6.0 adds browser checks for glass/solid materials, large wallpaper thumbnails, keyboard previews, preview-side persistence, storage actions, safe deletion confirmation and app preparation before launch. Sixty consecutive focus changes reuse the same cards. The complete existing browser regression suite also passes. These checks use fixtures; they do not measure physical remote latency.

On the TV, Jellyfin, YouTube, Netflix, Prime Video and Disney+ opened after removing only their optional `requiredEULA: generalTerms` launch metadata. The agreement document remained byte-identical and consent flags stayed unchanged, with all five agreement records withdrawn. All five reviewed installed apps received the local manifest fix. The final setup package was installed and applied; the active, mounted and recovery Home hashes matched, all 47 wallpapers and local credentials were preserved, Home video playback was active and YouTube HTTPS returned 200. All 17 privacy controls still matched their requested values and automatic firmware updates remained blocked. The restricted management service also passed a simulated-app-update repair through the authenticated loopback API with only `CAP_CHOWN` and `NoNewPrivileges`; an unauthenticated policy change was rejected. Streaming account/DRM playback remains an owner check. [Implementation and controls](GLASS-AND-APP-LAUNCH.md).

Version 0.2.0 adds TV-only setup packaging, USB payload validation, immediate pointer selection after keypresses, menu-row reuse, new clock controls and optional motion. Browser checks include pointer preview without clicking, 60 consecutive focus moves retaining the same row elements, and clock persistence. USB mount discovery and setup compatibility checks use synthetic fixtures. The setup IPK installed on the real TV and its packaged installer successfully applied the release to the existing Home. Fresh baseline setup and a physical flash-drive installation need owner testing; no stock-TV USB autorun or universal rooting claim is made.

| Check | Evidence and limits |
| --- | --- |
| Public installer | Read-only preflight and actual installation completed on the TV |
| Home overlay | Installed, mounted and recovery HTML hashes matched; foreground Home refreshed without a full TV restart |
| Video | Real MP4 playback and release on HDMI handoff verified in prior on-device checks |
| 4K download | Full 7.63-second 3840×2160 H.264/24 fps output verified after a real source download and TV-local conversion; 4K viewing needs owner confirmation |
| App store | Official catalogue loaded; a verified small test game installed, appeared in app-manager, then uninstalled; existing owner apps preserved |
| Browser UI | 30 automated checks for dock, focus, side preview, quality requests, media handoff, seasonal settings, storage, delete confirmation and saved appearance |
| Gallery HTTP | 40 route/authentication/byte-range checks |
| Calendar | 15 seasonal/date-boundary checks, including Orthodox Easter |
| Public-source tests | Synthetic parsing, source boundaries, preparation concurrency, deletion of the last wallpaper, checksum handoff, active/core app protection and installer rejection cases |
| Worker isolation | UID/GID 7779, no effective capabilities and NoNewPrivileges verified |
| Reboot | Earlier configuration survived a full reboot; this revision has not repeated a full TV reboot |

Automated browser previews use fixtures and do not demonstrate hardware 4K playback. Physical remote responsiveness, every streaming app's DRM/account playback, long-term storage behaviour and other TV models need owner testing. No universal compatibility or complete telemetry suppression is claimed.

Version 0.2.1 regression tests cover a long 4K time budget, widescreen output dimensions, preservation of a 4K job's poster while browsing, a simulated conversion-memory error, persisted error history and reuse of the same original on retry. On-device long-source retry verification is recorded separately from these synthetic checks.

The browser suite also checks that an HTTP 200 response describing a failed download reaches the retry menu, retains the selected 4K quality on Retry, and requests 720p when that fallback is chosen. An error in a completed job is distinct from an HTTP/authentication failure.

Version 0.3.0 adds palette hue/neutral/contrast tests plus browser checks for automatic colour changes on selection, manual override, saved mode/animation choices, distinct style previews, contrast for filled icons, grid pagination, remote category navigation and preserved app-install confirmation.

The 0.3.0 setup IPK installed and its packaged update completed on the TV above. Active, mounted and recovery Home files matched the built HTML; the existing wallpaper library, local credentials, isolated media worker and 17 privacy settings were preserved. Home video playback and internet access remained available. The browser regression suite passed 31 checks, including palette extraction from a JPEG served on a separate local origin. The new card menus and animation choices still need the owner's physical-remote feedback.

Version 0.3.1 tests all twelve icon styles against actual dock and Apps-grid elements, checks matching frame geometry, four artwork families, contrasting filled glyphs and PS4/PS5 generation badges. The picker shows three sample icons per style, with all twelve cards on one page. The existing 31-check browser regression suite still passed. Its setup package and packaged update completed on the same TV, all three installed Home hashes matched, and the existing library and privacy settings were preserved. A TV capture confirmed the updated Glass style and local video playback; the twelve-style comparison image is an offline browser preview, not a hardware capture.

Version 0.4.0 tests complete replacement of eight dock glyphs and six navigation glyphs for all four holiday sets, distinct path geometry, restoration with Off, saved choices, automatic holiday following and preservation of the icon finish and wallpaper accent. Artwork is drawn inside each replacement SVG. The existing 31-check Home/gallery/store regression suite also passed. The real-TV gallery separately documents on-device appearance and controls. Physical-remote feel remains an owner check.
