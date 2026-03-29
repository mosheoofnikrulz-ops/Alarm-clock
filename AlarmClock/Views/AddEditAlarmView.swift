import SwiftUI

struct AddEditAlarmView: View {
    enum Mode {
        case add
        case edit(Alarm)

        var title: String {
            switch self {
            case .add:  return "Add Alarm"
            case .edit: return "Edit Alarm"
            }
        }

        var existingAlarm: Alarm? {
            switch self {
            case .add:            return nil
            case .edit(let alarm): return alarm
            }
        }
    }

    let mode: Mode

    @EnvironmentObject private var viewModel: AlarmViewModel
    @Environment(\.dismiss) private var dismiss

    // Local state mirrors the alarm being edited
    @State private var time: Date
    @State private var label: String
    @State private var repeatDays: Set<Weekday>
    @State private var snoozeMinutes: Int
    @State private var soundName: String
    @State private var isEnabled: Bool

    private let availableSounds: [(name: String, displayName: String)] = [
        ("default",  "Default"),
        ("Alarm",    "Alarm"),
        ("Bell",     "Bell"),
        ("Chime",    "Chime"),
    ]

    init(mode: Mode) {
        self.mode = mode
        let a = mode.existingAlarm
        _time         = State(initialValue: a?.time         ?? Date())
        _label        = State(initialValue: a?.label        ?? "Alarm")
        _repeatDays   = State(initialValue: a?.repeatDays   ?? [])
        _snoozeMinutes = State(initialValue: a?.snoozeMinutes ?? 9)
        _soundName    = State(initialValue: a?.soundName    ?? "default")
        _isEnabled    = State(initialValue: a?.isEnabled    ?? true)
    }

    var body: some View {
        NavigationStack {
            Form {
                // MARK: Time picker
                Section {
                    DatePicker("Time",
                               selection: $time,
                               displayedComponents: .hourAndMinute)
                        .datePickerStyle(.wheel)
                        .labelsHidden()
                        .frame(maxWidth: .infinity)
                }

                // MARK: Label
                Section("Label") {
                    TextField("Alarm", text: $label)
                        .autocorrectionDisabled()
                }

                // MARK: Repeat
                Section("Repeat") {
                    ForEach(Weekday.allCases) { day in
                        Toggle(day.longName, isOn: repeatBinding(for: day))
                    }
                }

                // MARK: Snooze
                Section("Snooze") {
                    Stepper("\(snoozeMinutes) minute\(snoozeMinutes == 1 ? "" : "s")",
                            value: $snoozeMinutes,
                            in: 1...30)
                }

                // MARK: Sound
                Section("Sound") {
                    Picker("Sound", selection: $soundName) {
                        ForEach(availableSounds, id: \.name) { s in
                            Text(s.displayName).tag(s.name)
                        }
                    }
                }

                // MARK: Enabled toggle (edit only)
                if case .edit = mode {
                    Section {
                        Toggle("Enabled", isOn: $isEnabled)
                            .tint(.orange)
                    }
                }
            }
            .navigationTitle(mode.title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { save() }
                        .fontWeight(.semibold)
                }
            }
        }
    }

    // MARK: - Helpers

    private func repeatBinding(for day: Weekday) -> Binding<Bool> {
        Binding(
            get: { repeatDays.contains(day) },
            set: { on in
                if on { repeatDays.insert(day) }
                else  { repeatDays.remove(day) }
            }
        )
    }

    private func save() {
        switch mode {
        case .add:
            let alarm = Alarm(time: time,
                              label: label,
                              repeatDays: repeatDays,
                              isEnabled: true,
                              snoozeMinutes: snoozeMinutes,
                              soundName: soundName)
            viewModel.addAlarm(alarm)

        case .edit(let existing):
            let updated = Alarm(id: existing.id,
                                time: time,
                                label: label,
                                repeatDays: repeatDays,
                                isEnabled: isEnabled,
                                snoozeMinutes: snoozeMinutes,
                                soundName: soundName)
            viewModel.updateAlarm(updated)
        }
        dismiss()
    }
}

#Preview {
    AddEditAlarmView(mode: .add)
        .environmentObject(AlarmViewModel())
}
