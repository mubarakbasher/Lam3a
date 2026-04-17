import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/attendance_provider.dart';
import '../../providers/providers.dart';
import '../../providers/schedule_provider.dart';
import '../../theme/app_theme.dart';
import '../../utils/date_helpers.dart';

class ScheduleScreen extends ConsumerWidget {
  const ScheduleScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Schedule'),
          bottom: const TabBar(
            labelColor: AppTheme.primaryOrange,
            indicatorColor: AppTheme.primaryOrange,
            tabs: [
              Tab(text: 'This Week'),
              Tab(text: 'Attendance'),
              Tab(text: 'Time Off'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            _WeekScheduleTab(),
            _AttendanceTab(),
            _TimeOffTab(),
          ],
        ),
      ),
    );
  }
}

class _WeekScheduleTab extends ConsumerWidget {
  const _WeekScheduleTab();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final scheduleAsync = ref.watch(weekScheduleProvider);

    return scheduleAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (e, _) => Center(child: Text('Error: $e')),
      data: (schedules) {
        if (schedules.isEmpty) {
          return const Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.calendar_today, size: 64, color: AppTheme.dividerColor),
                SizedBox(height: 16),
                Text('No schedule set for this week',
                    style: TextStyle(color: AppTheme.textSecondary)),
              ],
            ),
          );
        }

        return ListView.builder(
          padding: const EdgeInsets.all(16),
          itemCount: schedules.length,
          itemBuilder: (_, i) {
            final s = schedules[i];
            return Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                leading: CircleAvatar(
                  backgroundColor: s.isOff
                      ? AppTheme.errorRed.withValues(alpha: 0.1)
                      : AppTheme.successGreen.withValues(alpha: 0.1),
                  child: Icon(
                    s.isOff ? Icons.event_busy : Icons.event_available,
                    color:
                        s.isOff ? AppTheme.errorRed : AppTheme.successGreen,
                  ),
                ),
                title: Text(
                  DateHelpers.relativeDay(s.date),
                  style: const TextStyle(fontWeight: FontWeight.w600),
                ),
                subtitle: s.isOff
                    ? const Text('Day Off')
                    : Text('${s.startTime} - ${s.endTime}'
                        '${s.locationName != null ? ' • ${s.locationName}' : ''}'),
                trailing: s.note != null
                    ? Tooltip(
                        message: s.note!,
                        child: const Icon(Icons.info_outline,
                            color: AppTheme.textSecondary),
                      )
                    : null,
              ),
            );
          },
        );
      },
    );
  }
}

class _AttendanceTab extends ConsumerWidget {
  const _AttendanceTab();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final todayAttendance = ref.watch(todayAttendanceProvider);

    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Today's clock card
          todayAttendance.when(
            data: (att) {
              final isClockedIn = att != null && att.isClockedIn;
              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    children: [
                      Icon(
                        isClockedIn
                            ? Icons.timer
                            : Icons.timer_off_outlined,
                        size: 48,
                        color: isClockedIn
                            ? AppTheme.successGreen
                            : AppTheme.textSecondary,
                      ),
                      const SizedBox(height: 12),
                      Text(
                        isClockedIn ? 'Clocked In' : 'Not Clocked In',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          color: isClockedIn
                              ? AppTheme.successGreen
                              : AppTheme.textSecondary,
                        ),
                      ),
                      if (att != null) ...[
                        const SizedBox(height: 8),
                        Text(
                          'Clock in: ${DateHelpers.formatTime(att.clockIn)}',
                          style: const TextStyle(color: AppTheme.textSecondary),
                        ),
                        if (att.clockOut != null)
                          Text(
                            'Clock out: ${DateHelpers.formatTime(att.clockOut!)}',
                            style:
                                const TextStyle(color: AppTheme.textSecondary),
                          ),
                        const SizedBox(height: 4),
                        Text(
                          'Worked: ${DateHelpers.formatDuration(att.workedDuration)}',
                          style: const TextStyle(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: () async {
                          if (isClockedIn) {
                            await ref
                                .read(attendanceNotifierProvider.notifier)
                                .clockOut();
                          } else {
                            await ref
                                .read(attendanceNotifierProvider.notifier)
                                .clockIn();
                          }
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: isClockedIn
                              ? AppTheme.errorRed
                              : AppTheme.successGreen,
                        ),
                        child:
                            Text(isClockedIn ? 'Clock Out' : 'Clock In'),
                      ),
                    ],
                  ),
                ),
              );
            },
            loading: () =>
                const Center(child: CircularProgressIndicator()),
            error: (_, __) =>
                const Text('Failed to load attendance'),
          ),
        ],
      ),
    );
  }
}

class _TimeOffTab extends ConsumerStatefulWidget {
  const _TimeOffTab();

  @override
  ConsumerState<_TimeOffTab> createState() => _TimeOffTabState();
}

class _TimeOffTabState extends ConsumerState<_TimeOffTab> {
  Future<void> _requestTimeOff() async {
    DateTimeRange? range = await showDateRangePicker(
      context: context,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );
    if (range == null || !mounted) return;

    final reasonCtrl = TextEditingController();
    final reason = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Reason for Time Off'),
        content: TextField(
          controller: reasonCtrl,
          maxLines: 2,
          decoration: const InputDecoration(hintText: 'Enter reason...'),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, reasonCtrl.text),
            child: const Text('Submit'),
          ),
        ],
      ),
    );

    if (reason == null || reason.trim().isEmpty) return;

    try {
      await ref.read(scheduleApiProvider).requestTimeOff(
            startDate: range.start,
            endDate: range.end,
            reason: reason.trim(),
          );
      ref.invalidate(timeOffRequestsProvider);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Time off request submitted')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed: $e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final requestsAsync = ref.watch(timeOffRequestsProvider);

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: OutlinedButton.icon(
            onPressed: _requestTimeOff,
            icon: const Icon(Icons.add),
            label: const Text('Request Time Off'),
          ),
        ),
        Expanded(
          child: requestsAsync.when(
            loading: () =>
                const Center(child: CircularProgressIndicator()),
            error: (e, _) => Center(child: Text('Error: $e')),
            data: (requests) {
              if (requests.isEmpty) {
                return const Center(
                  child: Text('No time off requests',
                      style: TextStyle(color: AppTheme.textSecondary)),
                );
              }
              return ListView.builder(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: requests.length,
                itemBuilder: (_, i) {
                  final req = requests[i];
                  Color statusColor;
                  switch (req.status) {
                    case 'approved':
                      statusColor = AppTheme.successGreen;
                    case 'rejected':
                      statusColor = AppTheme.errorRed;
                    default:
                      statusColor = AppTheme.statusPending;
                  }
                  return Card(
                    margin: const EdgeInsets.only(bottom: 8),
                    child: ListTile(
                      title: Text(
                        '${DateHelpers.formatDate(req.startDate)} - ${DateHelpers.formatDate(req.endDate)}',
                      ),
                      subtitle: Text(req.reason),
                      trailing: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: statusColor.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          req.status.toUpperCase(),
                          style: TextStyle(
                            fontSize: 12,
                            color: statusColor,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                  );
                },
              );
            },
          ),
        ),
      ],
    );
  }
}
