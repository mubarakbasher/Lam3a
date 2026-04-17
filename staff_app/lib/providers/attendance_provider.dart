import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/attendance_model.dart';
import 'providers.dart';

final todayAttendanceProvider = FutureProvider<AttendanceModel?>((ref) async {
  return ref.read(attendanceApiProvider).getTodayAttendance();
});

class AttendanceNotifier extends StateNotifier<AsyncValue<AttendanceModel?>> {
  final Ref _ref;

  AttendanceNotifier(this._ref) : super(const AsyncData(null));

  Future<void> clockIn() async {
    state = const AsyncLoading();
    try {
      final attendance = await _ref.read(attendanceApiProvider).clockIn();
      state = AsyncData(attendance);
      _ref.invalidate(todayAttendanceProvider);
    } catch (e, st) {
      state = AsyncError(e, st);
    }
  }

  Future<void> clockOut() async {
    state = const AsyncLoading();
    try {
      final attendance = await _ref.read(attendanceApiProvider).clockOut();
      state = AsyncData(attendance);
      _ref.invalidate(todayAttendanceProvider);
    } catch (e, st) {
      state = AsyncError(e, st);
    }
  }
}

final attendanceNotifierProvider =
    StateNotifierProvider<AttendanceNotifier, AsyncValue<AttendanceModel?>>(
  (ref) => AttendanceNotifier(ref),
);
