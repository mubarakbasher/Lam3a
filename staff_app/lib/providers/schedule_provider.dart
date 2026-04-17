import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/schedule_model.dart';
import 'providers.dart';

final weekScheduleProvider = FutureProvider<List<ScheduleModel>>((ref) async {
  final now = DateTime.now();
  final startOfWeek = now.subtract(Duration(days: now.weekday - 1));
  final endOfWeek = startOfWeek.add(const Duration(days: 6));
  return ref.read(scheduleApiProvider).getMySchedule(
        from: startOfWeek,
        to: endOfWeek,
      );
});

final timeOffRequestsProvider =
    FutureProvider<List<TimeOffRequest>>((ref) async {
  return ref.read(scheduleApiProvider).getTimeOffRequests();
});
