# Alarm Clock — iOS App

A native iOS alarm clock app built with **Swift** and **SwiftUI**, targeting **iOS 16+**.

## Features

- **Add / Edit / Delete alarms** — time, label, repeat days
- **Repeat** — select any combination of weekdays (Mon–Sun); leave empty for a one-time alarm
- **Snooze** — configurable 1–30 minutes; tap the Snooze action on the notification
- **Enable / Disable** — toggle alarms without deleting them
- **Persistent** — alarms are saved to `UserDefaults` and restored on next launch
- **Local Notifications** — alarms fire even when the app is closed or the device is locked

## Architecture

| Layer | Files | Description |
|-------|-------|-------------|
| Models | `Alarm.swift`, `Weekday.swift` | Pure value types, `Codable` |
| Services | `AlarmStore.swift`, `NotificationService.swift` | Persistence + `UNUserNotificationCenter` |
| ViewModel | `AlarmViewModel.swift` | `@MainActor ObservableObject`, single source of truth |
| Views | `AlarmListView`, `AlarmRowView`, `AddEditAlarmView` | SwiftUI, MVVM via `@EnvironmentObject` |

## Getting Started

### Requirements

- macOS 13+ with Xcode 15+
- iOS 16+ device or simulator

### Running the App

1. Clone the repository
2. Open `AlarmClock.xcodeproj` in Xcode
3. Select your **Development Team** under *Signing & Capabilities*
4. Choose a simulator or connected device
5. Press **⌘R** to build and run
6. Grant notification permission when prompted on first launch

### Running Tests

```bash
# In Xcode
⌘U

# Command line (macOS)
xcodebuild test \
  -project AlarmClock.xcodeproj \
  -scheme AlarmClock \
  -destination 'platform=iOS Simulator,name=iPhone 15,OS=latest'
```

## Project Structure

```
Alarm-clock/
├── AlarmClock.xcodeproj/          # Xcode project
├── AlarmClock/
│   ├── AlarmClockApp.swift        # @main entry + UNUserNotificationCenterDelegate
│   ├── Info.plist
│   ├── Models/
│   │   ├── Alarm.swift
│   │   └── Weekday.swift
│   ├── ViewModels/
│   │   └── AlarmViewModel.swift
│   ├── Views/
│   │   ├── AlarmListView.swift
│   │   ├── AlarmRowView.swift
│   │   └── AddEditAlarmView.swift
│   ├── Services/
│   │   ├── AlarmStore.swift
│   │   └── NotificationService.swift
│   └── Resources/
│       └── Assets.xcassets/
└── AlarmClockTests/
    ├── AlarmTests.swift
    └── AlarmViewModelTests.swift
```

## Notes

- iOS limits apps to **64 pending notifications**. With many repeating alarms this ceiling can be approached; notifications are rescheduled each time the app becomes active.
- **Do Not Disturb** will silence notifications unless you have the Critical Alerts entitlement (requires Apple approval).
- The `DEVELOPMENT_TEAM` build setting is intentionally left empty — fill in your team ID before building to a device.
