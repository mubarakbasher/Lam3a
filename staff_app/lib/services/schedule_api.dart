import '../models/schedule_model.dart';
import 'api_client.dart';

class ScheduleApi {
  final ApiClient _api;

  ScheduleApi(this._api);

  Future<List<ScheduleModel>> getMySchedule({
    DateTime? from,
    DateTime? to,
  }) async {
    final response = await _api.get('/staff/schedule', queryParameters: {
      if (from != null) 'from': from.toIso8601String().split('T')[0],
      if (to != null) 'to': to.toIso8601String().split('T')[0],
    });
    final list = response.data as List<dynamic>;
    return list
        .map((e) => ScheduleModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<TimeOffRequest> requestTimeOff({
    required DateTime startDate,
    required DateTime endDate,
    required String reason,
  }) async {
    final response = await _api.post('/staff/time-off', data: {
      'startDate': startDate.toIso8601String().split('T')[0],
      'endDate': endDate.toIso8601String().split('T')[0],
      'reason': reason,
    });
    return TimeOffRequest.fromJson(response.data as Map<String, dynamic>);
  }

  Future<List<TimeOffRequest>> getTimeOffRequests() async {
    final response = await _api.get('/staff/time-off');
    final list = response.data as List<dynamic>;
    return list
        .map((e) => TimeOffRequest.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
