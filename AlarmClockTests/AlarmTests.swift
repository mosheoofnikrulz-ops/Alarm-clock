import XCTest
@testable import AlarmClockCore

final class AlarmTests: XCTestCase {

    // MARK: - Default values

    func testAlarmDefaultValues() {
        let alarm = Alarm()
        XCTAssertEqual(alarm.label, "Alarm")
        XCTAssertTrue(alarm.repeatDays.isEmpty)
        XCTAssertTrue(alarm.isEnabled)
        XCTAssertEqual(alarm.snoozeMinutes, 9)
        XCTAssertEqual(alarm.soundName, "default")
    }

    // MARK: - Codable round-trip

    func testAlarmCodableRoundTrip() throws {
        let original = Alarm(
            id: UUID(),
            time: Date(timeIntervalSince1970: 0),
            label: "Morning",
            repeatDays: [.monday, .wednesday, .friday],
            isEnabled: true,
            snoozeMinutes: 5,
            soundName: "Bell"
        )

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601

        let data    = try encoder.encode(original)
        let decoded = try decoder.decode(Alarm.self, from: data)

        XCTAssertEqual(original, decoded)
    }

    // MARK: - Repeat days encoding

    func testRepeatDaysEncoding() throws {
        let alarm = Alarm(repeatDays: [.saturday, .sunday])

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601

        let data    = try encoder.encode(alarm)
        let decoded = try decoder.decode(Alarm.self, from: data)

        XCTAssertEqual(decoded.repeatDays, [.saturday, .sunday])
    }

    // MARK: - repeatSummary

    func testRepeatSummaryWeekdays() {
        let alarm = Alarm(repeatDays: [.monday, .tuesday, .wednesday, .thursday, .friday])
        XCTAssertEqual(alarm.repeatSummary, "Weekdays")
    }

    func testRepeatSummaryWeekends() {
        let alarm = Alarm(repeatDays: [.saturday, .sunday])
        XCTAssertEqual(alarm.repeatSummary, "Weekends")
    }

    func testRepeatSummaryEveryDay() {
        let alarm = Alarm(repeatDays: Set(Weekday.allCases))
        XCTAssertEqual(alarm.repeatSummary, "Every Day")
    }

    func testRepeatSummaryCustomDays() {
        let alarm = Alarm(repeatDays: [.monday, .wednesday])
        let summary = alarm.repeatSummary
        XCTAssertTrue(summary.contains("Mon"))
        XCTAssertTrue(summary.contains("Wed"))
    }

    // MARK: - Identifiable

    func testAlarmIdentifiable() {
        let id    = UUID()
        let alarm = Alarm(id: id)
        XCTAssertEqual(alarm.id, id)
    }

    // MARK: - Equatable

    func testAlarmsWithSameIdAreEqual() {
        let id = UUID()
        let a1 = Alarm(id: id, label: "A")
        let a2 = Alarm(id: id, label: "A")
        XCTAssertEqual(a1, a2)
    }

    func testAlarmsWithDifferentIdsAreNotEqual() {
        let a1 = Alarm(label: "A")
        let a2 = Alarm(label: "A")
        XCTAssertNotEqual(a1, a2)
    }
}
