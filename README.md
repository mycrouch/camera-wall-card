# Camera Wall Card

A Home Assistant Lovelace card for a whole camera system on one page: live snapshot tiles with AI detections, floodlight and siren buttons, a detection timeline for every camera and the recorder's status. Built for Reolink via the Reolink integration, but any camera with binary-sensor detections works.

| Wide | Phone |
| --- | --- |
| ![Wide](images/wide.png) | ![Phone](images/narrow.png) |

## Features

- **Live tiles.** Snapshots refresh every 10 seconds without flashing. Tap for the live view; hold for the camera's own page.
- **Big tile follows the action.** The camera with a person in view, or else the most recent detection, takes the large tile. Or pin one camera.
- **Detections.** Person, vehicle and animal markers light up live; each tile shows its last detection ("Vehicle · 24 min ago"). A person in view outlines the tile red and appears in the header.
- **Floodlight** toggles with a tap. **Siren** needs a hold (ring fills), and the header has a one-tap "silence all".
- **Night mode** shown with a moon; recording shown with a REC dot.
- **24-hour timeline.** Every detection plotted per camera, coloured by type, with counts.
- **Recorder.** Disk use (shown as "overwriting" when full), record and push-alert switches, firmware status, tucked into the grid beside the tiles.
- **Adapts to the column** and has a **GUI editor**.

## Installation

### HACS (custom repository)

1. In HACS, open the menu and choose **Custom repositories**.
2. Add `https://github.com/mycrouch/camera-wall-card` with the type **Dashboard**.
3. Install **Camera Wall Card** and reload your browser.

### Manual

Copy `camera-wall-card.js` to `/config/www/` and add it as a dashboard resource (`/local/camera-wall-card.js`, type **JavaScript module**).

## Configuration

```yaml
type: custom:camera-wall-card
title: Cameras
hours: 24              # timeline length
refresh: 10            # snapshot refresh, seconds
hero: latest           # or a camera entity to pin the big tile
siren_seconds: 30
hold_ms: 1000          # siren hold time
nvr:
  storage: sensor.home_hdd_0_storage
  record: switch.home_record
  push: switch.home_push_notifications
  firmware: update.home_firmware
cameras:
  - name: Front Door
    camera: camera.front_door_fluent
    person: binary_sensor.front_door_person
    vehicle: binary_sensor.front_door_vehicle
    animal: binary_sensor.front_door_animal
    floodlight: light.front_door_floodlight
    siren: siren.front_door_siren
    day_night: sensor.front_door_day_night_state
    settings_path: /lovelace/camera-front-door   # hold opens this page
    clips_path: /media-browser                    # optional, timeline row opens this
```

Use the card in a full-width section (`column_span` equal to the view's columns) for the layout shown above.

## Licence

MIT
