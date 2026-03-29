import SwiftUI
import UserNotifications

@main
struct AlarmClockApp: App {
    @StateObject private var viewModel = AlarmViewModel()

    // Held strongly so the delegate is not deallocated
    private let notificationDelegate = NotificationDelegate()

    init() {
        UNUserNotificationCenter.current().delegate = notificationDelegate
    }

    var body: some Scene {
        WindowGroup {
            AlarmListView()
                .environmentObject(viewModel)
                .task {
                    viewModel.loadAlarms()
                }
        }
    }
}

// MARK: - UNUserNotificationCenterDelegate

/// Handles foreground presentation and interactive actions (snooze / dismiss).
final class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate {

    /// Show the notification banner + play sound even when the app is in the foreground.
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        completionHandler([.banner, .sound, .badge])
    }

    /// Handle user tapping a notification action (Snooze or Dismiss).
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        let userInfo       = response.notification.request.content.userInfo
        let originalID     = response.notification.request.identifier
        let snoozeMinutes  = userInfo["snoozeMinutes"] as? Int ?? 9

        switch response.actionIdentifier {
        case NotificationIdentifiers.snoozeAction:
            NotificationService.shared.scheduleSnooze(
                originalIdentifier: originalID,
                snoozeMinutes: snoozeMinutes
            )
        case NotificationIdentifiers.dismissAction,
             UNNotificationDefaultActionIdentifier:
            break   // Nothing extra needed — iOS removes the notification automatically
        default:
            break
        }

        completionHandler()
    }
}
