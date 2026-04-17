import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../models/notification_model.dart';
import '../../providers/notifications_provider.dart';
import '../../theme/app_theme.dart';

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final notificationsAsync = ref.watch(notificationsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: notificationsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (notifications) {
          if (notifications.isEmpty) {
            return Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.notifications_none,
                      size: 64, color: Colors.grey[400]),
                  const SizedBox(height: 16),
                  const Text('No notifications yet'),
                ],
              ),
            );
          }
          return ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: notifications.length,
            itemBuilder: (context, index) {
              final n = notifications[index];
              return Card(
                margin: const EdgeInsets.only(bottom: 8),
                color: n.isRead ? null : AppTheme.primaryBlue.withValues(alpha: 0.04),
                child: ListTile(
                  leading: CircleAvatar(
                    backgroundColor: _typeColor(n.type).withValues(alpha: 0.15),
                    child: Icon(_typeIcon(n.type),
                        color: _typeColor(n.type), size: 20),
                  ),
                  title: Text(
                    n.title,
                    style: TextStyle(
                      fontWeight: n.isRead ? FontWeight.normal : FontWeight.w600,
                    ),
                  ),
                  subtitle: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(n.body, maxLines: 2, overflow: TextOverflow.ellipsis),
                      const SizedBox(height: 4),
                      Text(
                        DateFormat('MMM d, h:mm a').format(n.createdAt),
                        style: TextStyle(
                          fontSize: 11,
                          color: AppTheme.textSecondary,
                        ),
                      ),
                    ],
                  ),
                  isThreeLine: true,
                ),
              );
            },
          );
        },
      ),
    );
  }

  IconData _typeIcon(NotificationType type) {
    switch (type) {
      case NotificationType.booking:
        return Icons.event;
      case NotificationType.wash:
        return Icons.local_car_wash;
      case NotificationType.promotion:
        return Icons.local_offer;
      case NotificationType.loyalty:
        return Icons.stars;
      case NotificationType.system:
        return Icons.info;
    }
  }

  Color _typeColor(NotificationType type) {
    switch (type) {
      case NotificationType.booking:
        return AppTheme.primaryBlue;
      case NotificationType.wash:
        return AppTheme.accentGreen;
      case NotificationType.promotion:
        return AppTheme.warningOrange;
      case NotificationType.loyalty:
        return Colors.purple;
      case NotificationType.system:
        return AppTheme.textSecondary;
    }
  }
}
