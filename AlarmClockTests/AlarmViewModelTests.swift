import XCTest
@testable import AlarmClockCore

// MARK: - Mock Store

final class MockAlarmStore: AlarmStoring {
    var savedAlarms: [Alarm] = []
    var loadCalled = false
    var saveCalled = false

    func load() -> [Alarm] {
        loadCalled = true
        return savedAlarms
    }

    func save(_ alarms: [Alarm]) {
        saveCalled = true
        savedAlarms = alarms
    }
}

// MARK: - Mock Notification Service

final class MockNotificationService: NotificationScheduling {
    var scheduledAlarms: [UUID] = []
    var cancelledAlarms: [UUID] = []
    var rescheduleAllCalled = false
    var authorizationGranted = true

    func requestAuthorization(completion: @escaping (Bool) -> Void) {
        completion(authorizationGranted)
    }

    func scheduleNotifications(for alarm: Alarm) {
        scheduledAlarms.append(alarm.id)
    }

    func cancelNotifications(for alarm: Alarm) {
        cancelledAlarms.append(alarm.id)
    }

    func rescheduleAll(_ alarms: [Alarm]) {
        rescheduleAllCalled = true
    }

    func scheduleSnooze(originalIdentifier: String, snoozeMinutes: Int) {}
}

// MARK: - AlarmViewModel Tests

@MainActor
final class AlarmViewModelTests: XCTestCase {

    private var store:         MockAlarmStore!
    private var notifications: MockNotificationService!
    private var viewModel:     AlarmViewModel!

    override func setUp() {
        super.setUp()
        store         = MockAlarmStore()
        notifications = MockNotificationService()
        viewModel     = AlarmViewModel(store: store, notifications: notifications)
    }

    // MARK: - Load

    func testLoadAlarmsPopulatesFromStore() {
        let alarm = Alarm(label: "Test")
        store.savedAlarms = [alarm]

        viewModel.loadAlarms()

        XCTAssertEqual(viewModel.alarms.count, 1)
        XCTAssertEqual(viewModel.alarms.first?.label, "Test")
        XCTAssertTrue(store.loadCalled)
    }

    func testLoadAlarmsReschedulesNotifications() {
        store.savedAlarms = [Alarm()]
        viewModel.loadAlarms()

        // Give async completion a chance to run
        let exp = expectation(description: "rescheduleAll called")
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            XCTAssertTrue(self.notifications.rescheduleAllCalled)
            exp.fulfill()
        }
        wait(for: [exp], timeout: 1.0)
    }

    // MARK: - Add

    func testAddAlarmAppearsInList() {
        let alarm = Alarm(label: "Morning")
        viewModel.addAlarm(alarm)

        XCTAssertEqual(viewModel.alarms.count, 1)
        XCTAssertEqual(viewModel.alarms.first?.label, "Morning")
    }

    func testAddAlarmPersists() {
        viewModel.addAlarm(Alarm())
        XCTAssertTrue(store.saveCalled)
        XCTAssertEqual(store.savedAlarms.count, 1)
    }

    func testAddEnabledAlarmSchedulesNotification() {
        let alarm = Alarm(isEnabled: true)
        viewModel.addAlarm(alarm)
        XCTAssertTrue(notifications.scheduledAlarms.contains(alarm.id))
    }

    func testAddDisabledAlarmDoesNotScheduleNotification() {
        let alarm = Alarm(isEnabled: false)
        viewModel.addAlarm(alarm)
        XCTAssertFalse(notifications.scheduledAlarms.contains(alarm.id))
    }

    // MARK: - Delete

    func testDeleteAlarmRemovesFromList() {
        let alarm = Alarm()
        viewModel.addAlarm(alarm)
        XCTAssertEqual(viewModel.alarms.count, 1)

        viewModel.deleteAlarm(alarm)
        XCTAssertTrue(viewModel.alarms.isEmpty)
    }

    func testDeleteAlarmCancelsNotification() {
        let alarm = Alarm(isEnabled: true)
        viewModel.addAlarm(alarm)
        notifications.cancelledAlarms.removeAll()

        viewModel.deleteAlarm(alarm)
        XCTAssertTrue(notifications.cancelledAlarms.contains(alarm.id))
    }

    func testDeleteAlarmsAtOffsets() {
        let a1 = Alarm(label: "A1")
        let a2 = Alarm(label: "A2")
        viewModel.addAlarm(a1)
        viewModel.addAlarm(a2)

        viewModel.deleteAlarms(at: IndexSet(integer: 0))
        XCTAssertEqual(viewModel.alarms.count, 1)
        XCTAssertEqual(viewModel.alarms.first?.label, "A2")
    }

    // MARK: - Toggle

    func testToggleAlarmFlipsIsEnabled() {
        let alarm = Alarm(isEnabled: true)
        viewModel.addAlarm(alarm)

        viewModel.toggleAlarm(alarm)
        XCTAssertFalse(viewModel.alarms.first!.isEnabled)

        viewModel.toggleAlarm(viewModel.alarms.first!)
        XCTAssertTrue(viewModel.alarms.first!.isEnabled)
    }

    func testToggleOffCancelsNotification() {
        let alarm = Alarm(isEnabled: true)
        viewModel.addAlarm(alarm)
        notifications.cancelledAlarms.removeAll()

        viewModel.toggleAlarm(alarm)
        XCTAssertTrue(notifications.cancelledAlarms.contains(alarm.id))
    }

    func testToggleOnSchedulesNotification() {
        let alarm = Alarm(isEnabled: false)
        viewModel.addAlarm(alarm)
        notifications.scheduledAlarms.removeAll()

        viewModel.toggleAlarm(alarm)
        XCTAssertTrue(notifications.scheduledAlarms.contains(alarm.id))
    }

    // MARK: - Update

    func testUpdateAlarmReplacesExisting() {
        let alarm   = Alarm(label: "Old")
        viewModel.addAlarm(alarm)

        let updated = Alarm(id: alarm.id, label: "New")
        viewModel.updateAlarm(updated)

        XCTAssertEqual(viewModel.alarms.count, 1)
        XCTAssertEqual(viewModel.alarms.first?.label, "New")
    }

    func testUpdateAlarmReschedulesNotification() {
        let alarm = Alarm(isEnabled: true)
        viewModel.addAlarm(alarm)
        notifications.scheduledAlarms.removeAll()

        let updated = Alarm(id: alarm.id, isEnabled: true)
        viewModel.updateAlarm(updated)

        XCTAssertTrue(notifications.scheduledAlarms.contains(alarm.id))
        XCTAssertTrue(notifications.cancelledAlarms.contains(alarm.id))
    }
}
