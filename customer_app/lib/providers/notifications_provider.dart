import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/notification_model.dart';
import 'providers.dart';

final notificationsProvider =
    FutureProvider<List<NotificationModel>>((ref) async {
  return ref.watch(notificationsApiProvider).getNotifications();
});

final unreadCountProvider = FutureProvider<int>((ref) async {
  return ref.watch(notificationsApiProvider).getUnreadCount();
});
