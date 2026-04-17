import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../models/job_model.dart';
import '../../providers/jobs_provider.dart';
import '../../theme/app_theme.dart';

class QueueScreen extends ConsumerWidget {
  const QueueScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final todayJobs = ref.watch(todayJobsProvider);

    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text("Today's Queue"),
          bottom: const TabBar(
            labelColor: AppTheme.primaryOrange,
            indicatorColor: AppTheme.primaryOrange,
            tabs: [
              Tab(text: 'All'),
              Tab(text: 'Pending'),
              Tab(text: 'In Progress'),
            ],
          ),
        ),
        body: todayJobs.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (e, _) => Center(child: Text('Error: $e')),
          data: (jobs) {
            final pending =
                jobs.where((j) => j.status == JobStatus.pending).toList();
            final inProgress =
                jobs.where((j) => j.status == JobStatus.inProgress).toList();

            return TabBarView(
              children: [
                _JobList(jobs: jobs, ref: ref),
                _JobList(jobs: pending, ref: ref, emptyMessage: 'No pending jobs'),
                _JobList(
                    jobs: inProgress,
                    ref: ref,
                    emptyMessage: 'No jobs in progress'),
              ],
            );
          },
        ),
        floatingActionButton: FloatingActionButton.extended(
          onPressed: () => context.push('/walk-in'),
          icon: const Icon(Icons.person_add),
          label: const Text('Walk-in'),
        ),
      ),
    );
  }
}

class _JobList extends StatelessWidget {
  final List<JobModel> jobs;
  final WidgetRef ref;
  final String emptyMessage;

  const _JobList({
    required this.jobs,
    required this.ref,
    this.emptyMessage = 'No jobs found',
  });

  @override
  Widget build(BuildContext context) {
    if (jobs.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.inbox, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(emptyMessage, style: const TextStyle(color: AppTheme.textSecondary)),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () async => ref.invalidate(todayJobsProvider),
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: jobs.length,
        itemBuilder: (context, index) {
          final job = jobs[index];
          return _QueueJobCard(job: job);
        },
      ),
    );
  }
}

class _QueueJobCard extends ConsumerWidget {
  final JobModel job;

  const _QueueJobCard({required this.job});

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
  Widget build(BuildContext context, WidgetRef ref) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: () => context.push('/jobs/${job.id}'),
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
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
                  if (job.isWalkIn) ...[
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppTheme.accentBlue.withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Text(
                        'Walk-in',
                        style: TextStyle(
                          fontSize: 12,
                          color: AppTheme.accentBlue,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                  const Spacer(),
                  Text(
                    job.timeSlot,
                    style: const TextStyle(
                      fontWeight: FontWeight.w600,
                      color: AppTheme.textSecondary,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                job.serviceName,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  const Icon(Icons.person_outline,
                      size: 16, color: AppTheme.textSecondary),
                  const SizedBox(width: 4),
                  Text(job.customerName,
                      style: const TextStyle(color: AppTheme.textSecondary)),
                  const SizedBox(width: 16),
                  const Icon(Icons.directions_car,
                      size: 16, color: AppTheme.textSecondary),
                  const SizedBox(width: 4),
                  Text(job.vehiclePlateDisplay,
                      style: const TextStyle(color: AppTheme.textSecondary)),
                ],
              ),
              if (job.staffId == null && job.status == JobStatus.pending) ...[
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton(
                    onPressed: () async {
                      await ref
                          .read(jobActionProvider.notifier)
                          .assignToSelf(job.id);
                    },
                    child: const Text('Assign to me'),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
