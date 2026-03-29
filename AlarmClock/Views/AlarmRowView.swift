import SwiftUI

struct AlarmRowView: View {
    let alarm: Alarm
    let onTap: () -> Void

    @EnvironmentObject private var viewModel: AlarmViewModel

    private var timeString: String {
        let f = DateFormatter()
        f.timeStyle = .short
        f.dateStyle = .none
        return f.string(from: alarm.time)
    }

    private var isEnabledBinding: Binding<Bool> {
        Binding(
            get: { alarm.isEnabled },
            set: { _ in viewModel.toggleAlarm(alarm) }
        )
    }

    var body: some View {
        HStack(alignment: .center) {
            Button(action: onTap) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(timeString)
                        .font(.system(size: 48, weight: .thin, design: .rounded))
                        .foregroundStyle(alarm.isEnabled ? .primary : .secondary)

                    if !alarm.label.isEmpty && alarm.label != "Alarm" {
                        Text(alarm.label)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    Text(alarm.repeatSummary)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
            .buttonStyle(.plain)

            Spacer()

            Toggle("", isOn: isEnabledBinding)
                .labelsHidden()
                .tint(.orange)
        }
        .padding(.vertical, 4)
        .contentShape(Rectangle())
    }
}

#Preview {
    List {
        AlarmRowView(alarm: Alarm(time: Date(), label: "Wake up",
                                  repeatDays: [.monday, .wednesday, .friday]),
                     onTap: {})
        AlarmRowView(alarm: Alarm(time: Date(), label: "Alarm",
                                  repeatDays: [], isEnabled: false),
                     onTap: {})
    }
    .listStyle(.insetGrouped)
    .environmentObject(AlarmViewModel())
}
