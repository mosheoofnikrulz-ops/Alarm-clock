import SwiftUI

struct AlarmListView: View {
    @EnvironmentObject private var viewModel: AlarmViewModel

    @State private var showAddAlarm  = false
    @State private var alarmToEdit: Alarm? = nil

    var body: some View {
        NavigationStack {
            Group {
                if viewModel.alarms.isEmpty {
                    emptyState
                } else {
                    alarmList
                }
            }
            .navigationTitle("Alarms")
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button {
                        showAddAlarm = true
                    } label: {
                        Image(systemName: "plus")
                            .fontWeight(.semibold)
                    }
                }
            }
            .sheet(isPresented: $showAddAlarm) {
                AddEditAlarmView(mode: .add)
            }
            .sheet(item: $alarmToEdit) { alarm in
                AddEditAlarmView(mode: .edit(alarm))
            }
            .alert("Notifications Disabled",
                   isPresented: notificationsAlert,
                   actions: {
                Button("Settings") {
                    if let url = URL(string: UIApplication.openSettingsURLString) {
                        UIApplication.shared.open(url)
                    }
                }
                Button("Cancel", role: .cancel) {}
            }, message: {
                Text("Enable notifications in Settings so alarms can ring.")
            })
        }
    }

    // MARK: - Subviews

    private var alarmList: some View {
        List {
            ForEach(viewModel.alarms) { alarm in
                AlarmRowView(alarm: alarm) {
                    alarmToEdit = alarm
                }
                .swipeActions(edge: .trailing, allowsFullSwipe: true) {
                    Button(role: .destructive) {
                        viewModel.deleteAlarm(alarm)
                    } label: {
                        Label("Delete", systemImage: "trash")
                    }
                }
            }
            .onDelete(perform: viewModel.deleteAlarms)
        }
        .listStyle(.insetGrouped)
    }

    private var emptyState: some View {
        VStack(spacing: 16) {
            Image(systemName: "alarm")
                .font(.system(size: 64, weight: .thin))
                .foregroundStyle(.secondary)
            Text("No Alarms")
                .font(.title2)
                .fontWeight(.semibold)
            Text("Tap + to add your first alarm.")
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(.systemGroupedBackground))
    }

    // Show the alert only after the view has been fully loaded and
    // notifications have been explicitly denied (not just "not determined").
    private var notificationsAlert: Binding<Bool> {
        Binding(
            get: {
                // We only surface this after loadAlarms() has been called
                // and the user explicitly denied notifications.
                false   // Managed externally via NotificationService; placeholder.
            },
            set: { _ in }
        )
    }
}

#Preview {
    AlarmListView()
        .environmentObject({
            let vm = AlarmViewModel()
            vm.alarms = [
                Alarm(time: Calendar.current.date(bySettingHour: 6, minute: 30, second: 0, of: Date())!,
                      label: "Wake up", repeatDays: [.monday, .tuesday, .wednesday, .thursday, .friday]),
                Alarm(time: Calendar.current.date(bySettingHour: 8, minute: 0, second: 0, of: Date())!,
                      label: "Breakfast", repeatDays: [], isEnabled: false),
            ]
            return vm
        }())
}
