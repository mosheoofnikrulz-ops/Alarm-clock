import Foundation
import UserNotifications

// MARK: - Protocol

protocol NotificationScheduling {
    func requestAuthorization(completion: @escaping (Bool) -> Void)
    func scheduleNotifications(for alarm: Alarm)
    func cancelNotifications(for alarm: Alarm)
    func rescheduleAll(_ alarms: [Alarm])
    func scheduleSnooze(originalIdentifier: String, snoozeMinutes: Int)
}

// MARK: - Notification category / action identifiers

enum NotificationIdentifiers {
    static let alarmCategory = "ALARM_CATEGORY"
    static let snoozeAction  = "SNOOZE_ACTION"
    static let dismissAction = "DISMISS_ACTION"
}

// MARK: - Implementation

final class NotificationService: NotificationScheduling {
    static let shared = NotificationService()

    private let center = UNUserNotificationCenter.current()

    private init() {}

    // MARK: - Authorization

    func requestAuthorization(completion: @escaping (Bool) -> Void) {
        let alarmCategory = makeAlarmCategory()
        center.setNotificationCategories([alarmCategory])

        center.requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            DispatchQueue.main.async { completion(granted) }
        }
    }

    // MARK: - Scheduling

    func scheduleNotifications(for alarm: Alarm) {
        guard alarm.isEnabled else { return }

        let content = makeContent(for: alarm)
        let cal     = Calendar.current
        let hour    = cal.component(.hour,   from: alarm.time)
        let minute  = cal.component(.minute, from: alarm.time)

        if alarm.repeatDays.isEmpty {
            // One-time: fire at next occurrence of hour:minute
            scheduleOneTime(alarm: alarm, content: content, hour: hour, minute: minute)
        } else {
            // Repeating: one trigger per selected weekday
            for day in alarm.repeatDays {
                scheduleRepeating(alarm: alarm, content: content,
                                  hour: hour, minute: minute, weekday: day)
            }
        }
    }

    func cancelNotifications(for alarm: Alarm) {
        var identifiers: [String] = []

        if alarm.repeatDays.isEmpty {
            identifiers.append(onceIdentifier(for: alarm))
        } else {
            for day in alarm.repeatDays {
                identifiers.append(weekdayIdentifier(for: alarm, weekday: day))
            }
        }
        // Also cancel any outstanding snooze
        identifiers.append(snoozeIdentifier(for: onceIdentifier(for: alarm)))

        center.removePendingNotificationRequests(withIdentifiers: identifiers)
    }

    func rescheduleAll(_ alarms: [Alarm]) {
        center.removeAllPendingNotificationRequests()
        for alarm in alarms where alarm.isEnabled {
            scheduleNotifications(for: alarm)
        }
    }

    // MARK: - Snooze

    func scheduleSnooze(originalIdentifier: String, snoozeMinutes: Int) {
        let content        = UNMutableNotificationContent()
        content.title      = "Alarm"
        content.body       = "Snoozed alarm"
        content.sound      = .default
        content.categoryIdentifier = NotificationIdentifiers.alarmCategory
        content.userInfo   = ["snoozeMinutes": snoozeMinutes,
                              "originalIdentifier": originalIdentifier]

        let fireDate  = Date().addingTimeInterval(Double(snoozeMinutes) * 60)
        let components = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute],
                                                         from: fireDate)
        let trigger   = UNCalendarNotificationTrigger(dateMatching: components, repeats: false)
        let request   = UNNotificationRequest(identifier: snoozeIdentifier(for: originalIdentifier),
                                              content: content,
                                              trigger: trigger)
        center.add(request)
    }

    // MARK: - Helpers

    private func makeContent(for alarm: Alarm) -> UNMutableNotificationContent {
        let content        = UNMutableNotificationContent()
        content.title      = alarm.label.isEmpty ? "Alarm" : alarm.label
        content.body       = "Tap to dismiss or snooze"
        content.sound      = alarm.soundName == "default"
            ? .default
            : UNNotificationSound(named: UNNotificationSoundName(alarm.soundName))
        content.categoryIdentifier = NotificationIdentifiers.alarmCategory
        content.userInfo   = ["alarmId": alarm.id.uuidString,
                              "snoozeMinutes": alarm.snoozeMinutes]
        return content
    }

    private func makeAlarmCategory() -> UNNotificationCategory {
        let snooze = UNNotificationAction(
            identifier: NotificationIdentifiers.snoozeAction,
            title: "Snooze",
            options: []
        )
        let dismiss = UNNotificationAction(
            identifier: NotificationIdentifiers.dismissAction,
            title: "Dismiss",
            options: [.destructive]
        )
        return UNNotificationCategory(
            identifier: NotificationIdentifiers.alarmCategory,
            actions: [snooze, dismiss],
            intentIdentifiers: [],
            options: [.customDismissAction]
        )
    }

    private func scheduleOneTime(alarm: Alarm,
                                  content: UNMutableNotificationContent,
                                  hour: Int, minute: Int) {
        var components    = DateComponents()
        components.hour   = hour
        components.minute = minute
        components.second = 0

        let fireDate = Calendar.current.nextDate(
            after: Date(),
            matching: components,
            matchingPolicy: .nextTime
        ) ?? Date().addingTimeInterval(86400)

        let fullComponents = Calendar.current.dateComponents(
            [.year, .month, .day, .hour, .minute], from: fireDate)
        let trigger  = UNCalendarNotificationTrigger(dateMatching: fullComponents, repeats: false)
        let request  = UNNotificationRequest(identifier: onceIdentifier(for: alarm),
                                             content: content,
                                             trigger: trigger)
        center.add(request)
    }

    private func scheduleRepeating(alarm: Alarm,
                                    content: UNMutableNotificationContent,
                                    hour: Int, minute: Int,
                                    weekday: Weekday) {
        var components     = DateComponents()
        components.hour    = hour
        components.minute  = minute
        components.second  = 0
        components.weekday = weekday.rawValue   // matches Calendar.Component.weekday

        let trigger = UNCalendarNotificationTrigger(dateMatching: components, repeats: true)
        let request = UNNotificationRequest(
            identifier: weekdayIdentifier(for: alarm, weekday: weekday),
            content: content,
            trigger: trigger
        )
        center.add(request)
    }

    // MARK: - Identifier helpers

    private func onceIdentifier(for alarm: Alarm) -> String {
        "alarm-\(alarm.id.uuidString)-once"
    }

    private func weekdayIdentifier(for alarm: Alarm, weekday: Weekday) -> String {
        "alarm-\(alarm.id.uuidString)-weekday-\(weekday.rawValue)"
    }

    private func snoozeIdentifier(for originalIdentifier: String) -> String {
        "snooze-\(originalIdentifier)"
    }
}
