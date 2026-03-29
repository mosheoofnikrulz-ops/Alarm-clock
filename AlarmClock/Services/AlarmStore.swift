import Foundation

// MARK: - Protocol

protocol AlarmStoring {
    func load() -> [Alarm]
    func save(_ alarms: [Alarm])
}

// MARK: - UserDefaults implementation

final class AlarmStore: AlarmStoring {
    static let shared = AlarmStore()

    private let key = "com.alarmclock.alarms"
    private let encoder = JSONEncoder()
    private let decoder = JSONDecoder()

    private init() {
        encoder.dateEncodingStrategy = .iso8601
        decoder.dateDecodingStrategy = .iso8601
    }

    func load() -> [Alarm] {
        guard let data = UserDefaults.standard.data(forKey: key) else { return [] }
        return (try? decoder.decode([Alarm].self, from: data)) ?? []
    }

    func save(_ alarms: [Alarm]) {
        guard let data = try? encoder.encode(alarms) else { return }
        UserDefaults.standard.set(data, forKey: key)
    }
}
