# Wireless display: PC screen and sound on the TV

Open **Wireless display** in the Home toolbar. NeonDeck offers the native Moonlight receiver, picture/sound guidance and a connection guide. Screen sharing runs in Moonlight; NeonDeck keeps its normal Home and wallpaper controls.

![Wireless display menu in the offline browser preview](images/wireless-display.png)

## PC screen with Sunshine and Moonlight

1. Install and start [Sunshine](https://docs.lizardbyte.dev/projects/sunshine/master/md_docs_2getting__started.html) on the PC. Use its local web page to complete setup and choose the screen to capture.
2. On the TV, open **Wireless display → PC screen**. If Moonlight is missing, NeonDeck opens its official Homebrew catalogue details. Confirm the verified-package installation, then open PC screen again.
3. Select the PC in Moonlight. If discovery does not find it, add the PC's local network address manually.
4. Moonlight shows a pairing PIN. Enter it in **Sunshine → PIN** on the PC. Keep the PIN and Sunshine credentials in the local setup screens.
5. Select **Desktop**, then play a film or use the PC normally. The selected screen and sound stream to the TV. Keep the PC awake while watching.

This route works with a running Sunshine host on supported Linux and Windows PCs. It streams an existing screen. A separate extended desktop needs a virtual display configured on the PC; NeonDeck does not create that display automatically.

Start with **1920×1080, 60 fps, H.264, stereo and 15–20 Mbps** in Moonlight Settings. Raise quality after testing the connection. Wi-Fi signal, interference, the PC's encoder and the TV's decoder affect the result. Protected video services may restrict screen capture; their TV apps remain separate choices.

In Moonlight, hold **Back** to open the in-stream overlay. Disconnect without quitting the PC app to keep the film/player running on the computer. The TV **Home** button returns to NeonDeck. These controls are described in [Moonlight's remote shortcuts](https://github.com/mariotaku/moonlight-tv/wiki/Input-Shortcuts).

## Network and privacy

Sunshine and Moonlight communicate over the network between the PC and TV. No LG account or LG cloud relay is needed for this route. Installing the client uses the official Homebrew catalogue and upstream package download. NeonDeck does not collect PC addresses, pairing PINs or stream content.

Allow the required Sunshine ports only from the intended TV or trusted network if the PC firewall blocks discovery or streaming. Internet port forwarding and UPnP are unnecessary for watching from the same home network. Read [Sunshine's network settings](https://docs.lizardbyte.dev/projects/sunshine/master/md_docs_2configuration.html) for the installed host version. Keep existing credentials and paired clients when adjusting a host that is already in use.

## Validation

The NeonDeck menu, missing-client installation confirmation, installed-client launch and quality guidance are checked in the browser suite. On the LG 55UR73003LA test TV, the official Moonlight 1.6.36 package installed and reached the foreground without an LG agreement prompt. The TV reached the PC's Sunshine server; its existing desktop selection and saved apps were preserved. End-to-end picture, audio and latency require PIN pairing and a live viewing test.

The images here use original geometric artwork and synthetic metadata. Moonlight and Sunshine are separate open-source projects, linked rather than bundled with NeonDeck.
