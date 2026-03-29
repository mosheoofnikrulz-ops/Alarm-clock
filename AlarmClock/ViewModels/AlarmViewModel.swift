import Foundation
import Combine

@MainActor
final class AlarmViewModel: ObservableObject {
    @Published var alarms: [Alarm] = []
    @Published var notificationsAuthorized: Bool = false

    private let store:         any AlarmStoring
    private let notifications: any NotificationScheduling

    init(store:         any AlarmStoring         = AlarmStore.shared,
         notifications: any NotificationScheduling = NotificationService.shared) {
        self.store         = store
        self.notifications = notifications
    }

    // MARK: - Lifecycle

    func loadAlarms() {
        alarms = store.load()
        notifications.requestAuthorization { [weak self] granted in
            Task { @MainActor in
                self?.notificationsAuthorized = granted
                if granted {
                    // Sync pending notifications with stored alarms on launch
                    self?.notifications.rescheduleAll(self?.alarms ?? [])
                }
            }
        }
    }

    // MARK: - CRUD

    func addAlarm(_ alarm: Alarm) {
        alarms.append(alarm)
        persist()
        if alarm.isEnabled {
            notifications.scheduleNotifications(for: alarm)
        }
    }

    func updateAlarm(_ alarm: Alarm) {
        guard let idx = alarms.firstIndex(where: { $0.id == alarm.id }) else { return }
        notifications.cancelNotifications(for: alarms[idx])
        alarms[idx] = alarm
        persist()
        if alarm.isEnabled {
            notifications.scheduleNotifications(for: alarm)
        }
    }

    func deleteAlarms(at offsets: IndexSet) {
        for idx in offsets {
            notifications.cancelNotifications(for: alarms[idx])
        }
        alarms.remove(atOffsets: offsets)
        persist()
    }

    func deleteAlarm(_ alarm: Alarm) {
        guard let idx = alarms.firstIndex(where: { $0.id == alarm.id }) else { return }
        notifications.cancelNotifications(for: alarm)
        alarms.remove(at: idx)
        persist()
    }

    func toggleAlarm(_ alarm: Alarm) {
        guard let idx = alarms.firstIndex(where: { $0.id == alarm.id }) else { return }
        var updated = alarms[idx]
        updated.isEnabled.toggle()
        alarms[idx] = updated
        persist()

        if updated.isEnabled {
            notifications.scheduleNotifications(for: updated)
        } else {
            notifications.cancelNotifications(for: updated)
        }
    }

    // MARK: - Private

    private func persist() {
        store.save(alarms)
    }
}
