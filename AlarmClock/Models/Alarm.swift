import Foundation

/// The core alarm value type. Stored as JSON in UserDefaults.
struct Alarm: Codable, Identifiable, Equatable, Hashable {
    var id: UUID
    /// Only hour and minute components are meaningful; the date portion is ignored.
    var time: Date
    var label: String
    /// Empty set means one-time alarm (fires on next occurrence of hour:minute).
    var repeatDays: Set<Weekday>
    var isEnabled: Bool
    /// Number of minutes to snooze when the snooze action is tapped.
    var snoozeMinutes: Int
    /// Name of a bundled notification sound, or "default" for the system default.
    var soundName: String

    init(
        id: UUID = UUID(),
        time: Date = Date(),
        label: String = "Alarm",
        repeatDays: Set<Weekday> = [],
        isEnabled: Bool = true,
        snoozeMinutes: Int = 9,
        soundName: String = "default"
    ) {
        self.id = id
        self.time = time
        self.label = label
        self.repeatDays = repeatDays
        self.isEnabled = isEnabled
        self.snoozeMinutes = snoozeMinutes
        self.soundName = soundName
    }

    // MARK: - Codable with defaults for forward-compatibility

    enum CodingKeys: String, CodingKey {
        case id, time, label, repeatDays, isEnabled, snoozeMinutes, soundName
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id            = try c.decode(UUID.self,         forKey: .id)
        time          = try c.decode(Date.self,         forKey: .time)
        label         = try c.decodeIfPresent(String.self,      forKey: .label)         ?? "Alarm"
        repeatDays    = try c.decodeIfPresent(Set<Weekday>.self, forKey: .repeatDays)   ?? []
        isEnabled     = try c.decodeIfPresent(Bool.self,        forKey: .isEnabled)     ?? true
        snoozeMinutes = try c.decodeIfPresent(Int.self,         forKey: .snoozeMinutes) ?? 9
        soundName     = try c.decodeIfPresent(String.self,      forKey: .soundName)     ?? "default"
    }
}

// MARK: - Helpers

extension Alarm {
    /// Human-readable repeat summary used in the alarm row.
    var repeatSummary: String {
        if repeatDays.isEmpty {
            // Determine if the alarm fires today or tomorrow
            let now = Date()
            let cal = Calendar.current
            var components = cal.dateComponents([.hour, .minute], from: time)
            components.second = 0
            let todayFire = cal.nextDate(after: now.addingTimeInterval(-1),
                                         matching: components,
                                         matchingPolicy: .nextTime) ?? now
            if cal.isDateInToday(todayFire) {
                return "Today"
            } else {
                return "Tomorrow"
            }
        }

        let weekdays: Set<Weekday> = [.monday, .tuesday, .wednesday, .thursday, .friday]
        let weekend:  Set<Weekday> = [.saturday, .sunday]

        if repeatDays == weekdays { return "Weekdays" }
        if repeatDays == weekend  { return "Weekends" }
        if repeatDays.count == 7  { return "Every Day" }

        // Comma-joined short names in calendar order
        return Weekday.allCases
            .filter { repeatDays.contains($0) }
            .map(\.shortName)
            .joined(separator: ", ")
    }
}
