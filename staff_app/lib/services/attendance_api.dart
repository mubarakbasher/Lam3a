import '../models/attendance_model.dart';
import 'api_client.dart';

class AttendanceApi {
  final ApiClient _api;

  AttendanceApi(this._api);

  Future<AttendanceModel?> getTodayAttendance() async {
    try {
      final response = await _api.get('/staff/attendance/today');
      if (response.data == null) return null;
      return AttendanceModel.fromJson(response.data as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  Future<AttendanceModel> clockIn() async {
    final response = await _api.post('/staff/attendance/clock-in');
    return AttendanceModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<AttendanceModel> clockOut() async {
    final response = await _api.post('/staff/attendance/clock-out');
    return AttendanceModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<List<AttendanceModel>> getAttendanceHistory({
    DateTime? from,
    DateTime? to,
  }) async {
    final response = await _api.get('/staff/attendance', queryParameters: {
      if (from != null) 'from': from.toIso8601String().split('T')[0],
      if (to != null) 'to': to.toIso8601String().split('T')[0],
    });
    final list = response.data as List<dynamic>;
    return list
        .map((e) => AttendanceModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
