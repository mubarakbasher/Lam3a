import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/api_client.dart';
import '../services/auth_service.dart';
import '../services/jobs_api.dart';
import '../services/attendance_api.dart';
import '../services/schedule_api.dart';
import '../services/earnings_api.dart';
import '../services/notifications_api.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

final authServiceProvider = Provider<AuthService>(
  (ref) => AuthService(ref.watch(apiClientProvider)),
);

final jobsApiProvider = Provider<JobsApi>(
  (ref) => JobsApi(ref.watch(apiClientProvider)),
);

final attendanceApiProvider = Provider<AttendanceApi>(
  (ref) => AttendanceApi(ref.watch(apiClientProvider)),
);

final scheduleApiProvider = Provider<ScheduleApi>(
  (ref) => ScheduleApi(ref.watch(apiClientProvider)),
);

final earningsApiProvider = Provider<EarningsApi>(
  (ref) => EarningsApi(ref.watch(apiClientProvider)),
);

final notificationsApiProvider = Provider<NotificationsApi>(
  (ref) => NotificationsApi(ref.watch(apiClientProvider)),
);
