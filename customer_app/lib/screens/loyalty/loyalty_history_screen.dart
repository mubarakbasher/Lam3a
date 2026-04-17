import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/loyalty_provider.dart';
import '../../theme/app_theme.dart';

class LoyaltyHistoryScreen extends ConsumerWidget {
  const LoyaltyHistoryScreen({super.key});

  IconData _iconForType(String type) {
    switch (type) {
      case 'earn':
        return Icons.arrow_upward;
      case 'redeem':
        return Icons.arrow_downward;
      case 'bonus':
        return Icons.star;
      case 'adjust':
        return Icons.tune;
      case 'expire':
        return Icons.timer_off;
      default:
        return Icons.swap_horiz;
    }
  }

  Color _colorForType(String type) {
    switch (type) {
      case 'earn':
      case 'bonus':
        return AppTheme.accentGreen;
      case 'redeem':
      case 'expire':
        return AppTheme.errorRed;
      case 'adjust':
        return AppTheme.warningOrange;
      default:
        return AppTheme.textSecondary;
    }
  }

  String _labelForType(String type) {
    switch (type) {
      case 'earn':
        return 'Earned';
      case 'redeem':
        return 'Redeemed';
      case 'bonus':
        return 'Bonus';
      case 'adjust':
        return 'Adjustment';
      case 'expire':
        return 'Expired';
      default:
        return type;
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final transactionsAsync = ref.watch(loyaltyTransactionsProvider(1));

    return Scaffold(
      appBar: AppBar(title: const Text('Points History')),
      body: transactionsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.error_outline, size: 48, color: AppTheme.errorRed),
              const SizedBox(height: 8),
              const Text('Failed to load history'),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => ref.invalidate(loyaltyTransactionsProvider(1)),
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
        data: (transactions) {
          if (transactions.isEmpty) {
            return Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.history, size: 64, color: Colors.grey[400]),
                  const SizedBox(height: 16),
                  const Text('No transactions yet',
                      style: TextStyle(fontSize: 16, color: Colors.grey)),
                  const SizedBox(height: 8),
                  Text('Book a wash to start earning points!',
                      style: TextStyle(color: AppTheme.textSecondary)),
                ],
              ),
            );
          }

          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: transactions.length,
            separatorBuilder: (_, __) => const SizedBox(height: 4),
            itemBuilder: (context, index) {
              final tx = transactions[index];
              final color = _colorForType(tx.type);
              final isPositive = tx.points > 0;

              return Card(
                child: ListTile(
                  leading: CircleAvatar(
                    backgroundColor: color.withValues(alpha: 0.1),
                    child: Icon(_iconForType(tx.type), color: color, size: 20),
                  ),
                  title: Text(
                    tx.description ?? _labelForType(tx.type),
                    style: const TextStyle(fontSize: 14),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  subtitle: Text(
                    DateFormat('MMM d, yyyy • h:mm a').format(tx.createdAt),
                    style: TextStyle(
                        color: AppTheme.textSecondary, fontSize: 12),
                  ),
                  trailing: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        '${isPositive ? '+' : ''}${tx.points}',
                        style: TextStyle(
                          color: color,
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                      Text(
                        'Bal: ${tx.balanceAfter}',
                        style: TextStyle(
                            color: AppTheme.textSecondary, fontSize: 11),
                      ),
                    ],
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}
