import '../models/notification_model.dart';
import 'api_client.dart';

class NotificationsApi {
  final ApiClient _api;

  NotificationsApi(this._api);

  Future<List<NotificationModel>> getNotifications({
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get('/notifications', queryParameters: {
      'page': page,
      'limit': limit,
    });
    final list =
        (response.data as Map<String, dynamic>)['data'] as List<dynamic>;
    return list
        .map((e) => NotificationModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<void> markAsRead(String id) async {
    await _api.patch('/notifications/$id/read');
  }

  Future<void> markAllAsRead() async {
    await _api.patch('/notifications/read-all');
  }

  Future<int> getUnreadCount() async {
    final response = await _api.get('/notifications/unread-count');
    return (response.data as Map<String, dynamic>)['count'] as int;
  }
}
