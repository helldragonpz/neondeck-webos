# Icons, motion and remote response

Open **Customise → Theme & appearance → Icons**. The new artwork and animation selectors use cards with a live preview.

![Artwork choices in the offline browser preview](images/motion-artwork.png)

**Icon artwork** chooses the actual symbols:

- **Kinetic**: 25 original layered console, streaming and navigation symbols.
- **Minimal TV**: 25 different, clean outline symbols.
- **Classic**: the original line, filled, duotone and pixel artwork associated with each icon material.

The twelve **Icon style** materials remain separate choices. Holiday icon sets keep their complete seasonal artwork. All symbols are local SVGs; the new families add no font or image downloads.

![Animation library in the offline browser preview](images/motion-library.png)

**Icon animation** adds Spring, Ink trace, Cascade, Flip, Orbit and Snap. They animate paths and other parts of the actual artwork, including the original and holiday families. Lift, Pop, Tilt, Breathe and Off remain available. The six new effects finish and rest; Breathe is the existing continuous option. Only the selected button and its preview animate.

**More → Motion & performance** controls speed, amount, button motion and pausing video wallpapers in menus. Off and the system's reduced-motion preference stop the effects.

## Remote controls

Open **More → Remote & navigation**, also available under **Motion & performance**.

- **Held navigation speed** paces repeated arrow events. A first press or a new tap moves focus immediately.
- **Wrap left / right** moves between the first and last icon in a Home row.
- **Home OK action** normally opens on release and keeps the 650 ms hold for app options. Optional **Open on press** opens sooner and gives up the OK hold menu; pointer hold options remain available.
- Menus act on OK press. Key release immediately rearms the next tap, while repeated held OK events are suppressed. A quiet-gap fallback recovers a lost key-up event.
- Real pointer movement resumes control after a short settling period, replacing the old 1.5-second fallback lockout. Tiny/no-motion events do not take the selection back.

The handler leaves text entry, moving tiles, Live TV and embedded pages with their existing controls. It runs inside Home; native streaming apps and LG Settings keep their own input handling.

During rapid card navigation, focus changes immediately and the more expensive side preview rebuilds once per frame for the latest choice. Menu cards and rows are reused. No animation must finish before another key can move focus.

**Response diagnostics** keeps up to 64 samples in memory and reports handler and next-frame p95 times. These start when the page receives an event; they do **not** measure remote transmission, operating-system delivery or the panel. Aggregate Home navigation counts and timings can appear in the local helper log. Text entry and account contents are excluded.

## Design references

The new artwork and JavaScript are original NeonDeck code. These projects informed the design:

- [Minimal TV Icons](https://github.com/Mortisshadow/minimal-tv-icons): uniform, recognisable service icons on consistent tiles.
- [Luma](https://github.com/ecklf/lg-luma): wrapping navigation and clear, direct focus handling. The reviewed source revision was `54a0fa3cde87aa1f7f98a2c124f8410f55303c97`.
- [Smart Icons](https://github.com/smart-components/smart-icons): TV control-symbol reference. Its README marks the project deprecated.

The images above are synthetic browser previews, using NeonDeck's original geometric wallpaper. Hardware captures are labelled separately in [Showcase](SHOWCASE.md). Physical remote feel requires an owner check on the TV.

On 29 November 2026, a 20-arrow service-injected check on the test TV reported a 2.9 ms handler p95 and a 33 ms next-frame p95. This confirms the on-device software path, not the physical remote or panel. The owner confirmed the included startup fix on standby wake; the true cold-start timing remains model dependent.
