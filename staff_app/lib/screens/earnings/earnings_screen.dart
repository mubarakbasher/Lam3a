import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../models/earnings_model.dart';
import '../../providers/earnings_provider.dart';
import '../../theme/app_theme.dart';
import '../../utils/date_helpers.dart';

class EarningsScreen extends ConsumerStatefulWidget {
  const EarningsScreen({super.key});

  @override
  ConsumerState<EarningsScreen> createState() => _EarningsScreenState();
}

class _EarningsScreenState extends ConsumerState<EarningsScreen> {
  String _selectedPeriod = 'daily';

  @override
  Widget build(BuildContext context) {
    final earningsAsync = ref.watch(earningsProvider(_selectedPeriod));
    final tipsAsync = ref.watch(tipsProvider);

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Earnings'),
          bottom: const TabBar(
            labelColor: AppTheme.primaryOrange,
            indicatorColor: AppTheme.primaryOrange,
            tabs: [
              Tab(text: 'Summary'),
              Tab(text: 'Tips'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            // Summary tab
            SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Period selector
                  SegmentedButton<String>(
                    segments: const [
                      ButtonSegment(value: 'daily', label: Text('Daily')),
                      ButtonSegment(value: 'weekly', label: Text('Weekly')),
                      ButtonSegment(value: 'monthly', label: Text('Monthly')),
                    ],
                    selected: {_selectedPeriod},
                    onSelectionChanged: (v) {
                      setState(() => _selectedPeriod = v.first);
                    },
                    style: ButtonStyle(
                      foregroundColor:
                          WidgetStateProperty.resolveWith((states) {
                        if (states.contains(WidgetState.selected)) {
                          return Colors.white;
                        }
                        return AppTheme.textPrimary;
                      }),
                      backgroundColor:
                          WidgetStateProperty.resolveWith((states) {
                        if (states.contains(WidgetState.selected)) {
                          return AppTheme.primaryOrange;
                        }
                        return null;
                      }),
                    ),
                  ),
                  const SizedBox(height: 20),

                  earningsAsync.when(
                    loading: () =>
                        const Center(child: CircularProgressIndicator()),
                    error: (e, _) => Center(child: Text('Error: $e')),
                    data: (earnings) => _EarningsSummary(earnings: earnings),
                  ),
                ],
              ),
            ),

            // Tips tab
            tipsAsync.when(
              loading: () =>
                  const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Error: $e')),
              data: (tips) {
                if (tips.isEmpty) {
                  return const Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.monetization_on_outlined,
                            size: 64, color: AppTheme.dividerColor),
                        SizedBox(height: 16),
                        Text('No tips yet',
                            style: TextStyle(color: AppTheme.textSecondary)),
                      ],
                    ),
                  );
                }
                return ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: tips.length,
                  itemBuilder: (_, i) {
                    final tip = tips[i];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 8),
                      child: ListTile(
                        leading: const CircleAvatar(
                          backgroundColor: Color(0xFFFFF3E0),
                          child:
                              Icon(Icons.star, color: AppTheme.warningYellow),
                        ),
                        title: Text('EGP ${tip.amount.toStringAsFixed(2)}'),
                        subtitle: Text(tip.customerName),
                        trailing: Text(
                          DateHelpers.timeAgo(tip.date),
                          style: const TextStyle(
                            color: AppTheme.textSecondary,
                            fontSize: 12,
                          ),
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _EarningsSummary extends StatelessWidget {
  final EarningsModel earnings;

  const _EarningsSummary({required this.earnings});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Total earnings card
        Card(
          color: AppTheme.primaryOrange,
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              children: [
                const Text(
                  'Net Earnings',
                  style: TextStyle(color: Colors.white70, fontSize: 14),
                ),
                const SizedBox(height: 8),
                Text(
                  'EGP ${earnings.netEarnings.toStringAsFixed(2)}',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 32,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  '${earnings.jobsCompleted} jobs completed',
                  style: const TextStyle(color: Colors.white70),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),

        // Breakdown
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Breakdown',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                ),
                const SizedBox(height: 16),
                _BreakdownRow(
                  label: 'Base Salary',
                  amount: earnings.baseSalary,
                  color: AppTheme.textPrimary,
                ),
                _BreakdownRow(
                  label: 'Tips',
                  amount: earnings.tips,
                  color: AppTheme.successGreen,
                  prefix: '+',
                ),
                _BreakdownRow(
                  label: 'Bonuses',
                  amount: earnings.bonuses,
                  color: AppTheme.successGreen,
                  prefix: '+',
                ),
                _BreakdownRow(
                  label: 'Deductions',
                  amount: earnings.deductions,
                  color: AppTheme.errorRed,
                  prefix: '-',
                ),
                const Divider(),
                _BreakdownRow(
                  label: 'Total',
                  amount: earnings.netEarnings,
                  color: AppTheme.primaryOrange,
                  isBold: true,
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _BreakdownRow extends StatelessWidget {
  final String label;
  final double amount;
  final Color color;
  final String prefix;
  final bool isBold;

  const _BreakdownRow({
    required this.label,
    required this.amount,
    required this.color,
    this.prefix = '',
    this.isBold = false,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              fontWeight: isBold ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          Text(
            '$prefix EGP ${amount.toStringAsFixed(2)}',
            style: TextStyle(
              color: color,
              fontWeight: isBold ? FontWeight.bold : FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}
