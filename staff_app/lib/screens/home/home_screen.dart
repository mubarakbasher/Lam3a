import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../models/job_model.dart';
import '../../providers/auth_provider.dart';
import '../../providers/jobs_provider.dart';
import '../../providers/attendance_provider.dart';
import '../../providers/notifications_provider.dart';
import '../../theme/app_theme.dart';
import '../../utils/date_helpers.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authProvider).user;
    final todayJobs = ref.watch(todayJobsProvider);
    final attendance = ref.watch(todayAttendanceProvider);
    final unreadCount = ref.watch(unreadCountProvider);

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Hello, ${user?.firstName ?? ""}',
              style:
                  const TextStyle(fontSize: 14, fontWeight: FontWeight.normal),
            ),
            const Text(
              'لمعة Staff',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: AppTheme.primaryOrange,
              ),
            ),
          ],
        ),
        actions: [
          Stack(
            children: [
              IconButton(
                icon: const Icon(Icons.notifications_outlined),
                onPressed: () => context.push('/notifications'),
              ),
              unreadCount.when(
                data: (count) => count > 0
                    ? Positioned(
                        right: 8,
                        top: 8,
                        child: Container(
                          width: 16,
                          height: 16,
                          decoration: const BoxDecoration(
                            color: AppTheme.errorRed,
                            shape: BoxShape.circle,
                          ),
                          child: Center(
                            child: Text(
                              count > 9 ? '9+' : '$count',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 9,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ),
                      )
                    : const SizedBox.shrink(),
                loading: () => const SizedBox.shrink(),
                error: (_, __) => const SizedBox.shrink(),
              ),
            ],
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(todayJobsProvider);
          ref.invalidate(todayAttendanceProvider);
          ref.invalidate(unreadCountProvider);
        },
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Clock in/out card
              attendance.when(
                data: (att) => _ClockCard(attendance: att),
                loading: () => const Card(
                  child: Padding(
                    padding: EdgeInsets.all(24),
                    child: Center(child: CircularProgressIndicator()),
                  ),
                ),
                error: (_, __) => const SizedBox.shrink(),
              ),
              const SizedBox(height: 16),
              // Quick actions
              Row(
                children: [
                  _QuickAction(
                    icon: Icons.queue,
                    label: 'Queue',
                    color: AppTheme.accentBlue,
                    onTap: () => context.push('/queue'),
                  ),
                  const SizedBox(width: 12),
                  _QuickAction(
                    icon: Icons.work_outline,
                    label: 'My Jobs',
                    color: AppTheme.primaryOrange,
                    onTap: () => context.push('/jobs'),
                  ),
                  const SizedBox(width: 12),
                  _QuickAction(
                    icon: Icons.calendar_today,
                    label: 'Schedule',
                    color: AppTheme.successGreen,
                    onTap: () => context.push('/schedule'),
                  ),
                  const SizedBox(width: 12),
                  _QuickAction(
                    icon: Icons.attach_money,
                    label: 'Earnings',
                    color: Color(0xFF7E57C2),
                    onTap: () => context.push('/earnings'),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              // Today's stats
              todayJobs.when(
                data: (jobs) => _TodayStats(jobs: jobs),
                loading: () => const SizedBox.shrink(),
                error: (_, __) => const SizedBox.shrink(),
              ),
              const SizedBox(height: 24),
              // Today's jobs
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    "Today's Jobs",
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                  ),
                  TextButton(
                    onPressed: () => context.push('/queue'),
                    child: const Text('View All'),
                  ),
                ],
              ),
              todayJobs.when(
                loading: () =>
                    const Center(child: CircularProgressIndicator()),
                error: (_, __) => const Text('Failed to load jobs'),
                data: (jobs) {
                  if (jobs.isEmpty) {
                    return Card(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(
                          children: [
                            Icon(Icons.event_available,
                                size: 48, color: Colors.grey[400]),
                            const SizedBox(height: 8),
                            const Text('No jobs scheduled for today'),
                          ],
                        ),
                      ),
                    );
                  }
                  return Column(
                    children: jobs.take(5).map((job) {
                      return _JobCard(job: job);
                    }).toList(),
                  );
                },
              ),
            ],
          ),
        ),
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: 0,
        onTap: (i) {
          switch (i) {
            case 0:
              break;
            case 1:
              context.push('/queue');
              break;
            case 2:
              context.push('/jobs');
              break;
            case 3:
              context.push('/schedule');
              break;
          }
        },
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.queue), label: 'Queue'),
          BottomNavigationBarItem(
              icon: Icon(Icons.work_outline), label: 'Jobs'),
          BottomNavigationBarItem(
              icon: Icon(Icons.calendar_today), label: 'Schedule'),
        ],
      ),
    );
  }
}

class _ClockCard extends ConsumerWidget {
  final dynamic attendance;

  const _ClockCard({this.attendance});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isClockedIn = attendance != null && attendance.isClockedIn;
    final actionState = ref.watch(attendanceNotifierProvider);
    final isLoading = actionState is AsyncLoading;

    return Card(
      color: isClockedIn ? AppTheme.successGreen : AppTheme.primaryOrange,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    isClockedIn ? 'You are clocked in' : 'Not clocked in',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  if (isClockedIn)
                    Text(
                      'Since ${DateHelpers.formatTime(attendance.clockIn)}',
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: 0.9),
                      ),
                    )
                  else
                    Text(
                      'Tap to start your shift',
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: 0.9),
                      ),
                    ),
                ],
              ),
            ),
            ElevatedButton(
              onPressed: isLoading
                  ? null
                  : () async {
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
                backgroundColor: Colors.white,
                foregroundColor:
                    isClockedIn ? AppTheme.errorRed : AppTheme.successGreen,
                minimumSize: const Size(100, 44),
              ),
              child: isLoading
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : Text(isClockedIn ? 'Clock Out' : 'Clock In'),
            ),
          ],
        ),
      ),
    );
  }
}

class _TodayStats extends StatelessWidget {
  final List<JobModel> jobs;

  const _TodayStats({required this.jobs});

  @override
  Widget build(BuildContext context) {
    final pending = jobs.where((j) => j.status == JobStatus.pending).length;
    final inProgress =
        jobs.where((j) => j.status == JobStatus.inProgress).length;
    final completed =
        jobs.where((j) => j.status == JobStatus.completed).length;

    return Row(
      children: [
        _StatCard(
          label: 'Pending',
          count: pending,
          color: AppTheme.statusPending,
        ),
        const SizedBox(width: 8),
        _StatCard(
          label: 'In Progress',
          count: inProgress,
          color: AppTheme.statusInProgress,
        ),
        const SizedBox(width: 8),
        _StatCard(
          label: 'Completed',
          count: completed,
          color: AppTheme.statusCompleted,
        ),
      ],
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label;
  final int count;
  final Color color;

  const _StatCard({
    required this.label,
    required this.count,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            children: [
              Text(
                '$count',
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: color,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 12,
                  color: AppTheme.textSecondary,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _JobCard extends StatelessWidget {
  final JobModel job;

  const _JobCard({required this.job});

  Color get _statusColor {
    switch (job.status) {
      case JobStatus.pending:
        return AppTheme.statusPending;
      case JobStatus.inProgress:
        return AppTheme.statusInProgress;
      case JobStatus.completed:
        return AppTheme.statusCompleted;
      case JobStatus.cancelled:
        return AppTheme.statusCancelled;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: _statusColor.withValues(alpha: 0.15),
          child: Icon(
            job.isWalkIn ? Icons.directions_walk : Icons.local_car_wash,
            color: _statusColor,
          ),
        ),
        title: Text(job.serviceName),
        subtitle: Text(
          '${job.customerName} • ${job.vehiclePlateDisplay} • ${job.timeSlot}',
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
        trailing: Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
          decoration: BoxDecoration(
            color: _statusColor.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text(
            job.status.displayName,
            style: TextStyle(
              fontSize: 12,
              color: _statusColor,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        onTap: () => context.push('/jobs/${job.id}'),
      ),
    );
  }
}

class _QuickAction extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _QuickAction({
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Card(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 16),
            child: Column(
              children: [
                Icon(icon, color: color),
                const SizedBox(height: 4),
                Text(label, style: const TextStyle(fontSize: 12)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
