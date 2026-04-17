import '../models/notification_model.dart';
import 'api_client.dart';

class NotificationsApi {
  final ApiClient _api;

  NotificationsApi(this._api);

  Future<List<NotificationModel>> getNotifications({int? limit}) async {
    final response = await _api.get('/notifications', queryParameters: {
      if (limit != null) 'limit': limit,
    });
    final list = response.data as List<dynamic>;
    return list
        .map((e) => NotificationModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<int> getUnreadCount() async {
    final response = await _api.get('/notifications/unread-count');
    return response.data['count'] as int;
  }

  Future<void> markAsRead(String id) async {
    await _api.patch('/notifications/$id/read');
  }

  Future<void> markAllAsRead() async {
    await _api.patch('/notifications/read-all');
  }
}
