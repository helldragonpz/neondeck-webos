# Glass menus and local app launch checks

Version 0.6.0 adds a Wallpaper Studio, large landscape gallery cards and shared glass surfaces. Actions reuse the existing download, quality, playlist and deletion logic.

## Wallpaper Studio

![Wallpaper dashboard in the offline browser preview](images/wallpaper-studio.png)

Open **Wallpapers** for the library, search, download status, seasonal playlists, animation, rotation and storage controls.

![Wallpaper gallery in the offline browser preview](images/wallpaper-gallery.png)

The gallery shows six landscape cards per page. Move focus to change the side preview without selecting a wallpaper. **OK** selects a saved scene or opens an online result's preview and quality choices. The preview can remain on the left or right. Saved-video resolution labels use actual dimensions.

**Storage & delete** has cards for removing wallpapers or apps, clearing the preview cache and adjusting space notifications and library limits. Deletion opens a confirmation with **Cancel** selected first. Deleting the active wallpaper selects another saved scene, or clears the background if the library is empty.

![Storage controls in the offline browser preview](images/glass-storage.png)

## Menu appearance

Open **Customise → Theme & appearance → Layout → Menu surface**.

- **Soft glass**: translucent panels and a softly blurred wallpaper poster.
- **Frosted glass**: deeper panels and stronger background separation.
- **Solid / fastest**: opaque panels without the blurred layer.

One cached poster is blurred, rather than a moving backdrop behind each card. Home keeps its real video wallpaper. **Pause wallpaper in menus** remains under **Motion & performance**. Focus updates reuse the visible cards and coalesce side-preview work to the next frame.

## LG User Agreements appearing instead of apps

On the reviewed LG 55UR73003LA, firmware 33.31.75, installed app manifests declared `requiredEULA: "generalTerms"`. With LG's general terms declined, the system app manager redirected launches to User Agreements. The [LG application-manager API](https://www.webosose.org/docs/reference/ls2-api/com-webos-service-applicationmanager/) describes `requiredEULA` as an optional application-description field.

The local fix removes only that property from the reviewed Netflix, YouTube, Prime Video, Disney+ and Jellyfin user-app manifests. It **does not accept any LG agreement**, change consent flags, modify accounts or subscriptions, alter executable code, or remove an application's own account requirements. Metadata is backed up privately. Native launches were verified with Jellyfin, YouTube, Netflix, Prime Video and Disney+ while the agreement records and consent flags stayed unchanged and the agreements remained withdrawn.

The management service checks again while Home is foreground. NeonDeck also prepares these apps immediately before launch, so an app update that restores the field can be repaired. Metadata refreshes are deferred during native-app viewing. Apps, paths, model and firmware are checked; other models and system-app folders are not modified by this policy.

The root management service retains only `CAP_CHOWN`, needed to preserve an installed manifest's original owner and group during atomic replacement. It keeps `NoNewPrivileges` and its resource limits. The separate wallpaper conversion worker still runs as its restricted user with no effective capabilities. An on-TV test restored the launch prerequisite to simulate an app update, then verified that the restricted management service repaired it while the consent files stayed unchanged. Unauthenticated requests to change this policy are rejected.

Open **Theme & appearance → More → App launch privacy** to restore the original checks or enable the local fix. Normal uninstall restores the property where the app still matches its backed-up version. Newer unmodified app versions are kept. Recovery records remain in `/var/lib/tanados-tv/app-launch-policy/`; keep this directory and raw device logs private.

The images above are synthetic browser previews with original geometric artwork. Actual device captures are labelled in [Showcase](SHOWCASE.md).
