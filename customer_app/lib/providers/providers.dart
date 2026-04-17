import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/api_client.dart';
import '../services/auth_service.dart';
import '../services/profile_service.dart';
import '../services/vehicle_service.dart';
import '../services/services_api.dart';
import '../services/bookings_api.dart';
import '../services/payments_api.dart';
import '../services/locations_api.dart';
import '../services/notifications_api.dart';
import '../services/loyalty_api.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

final authServiceProvider = Provider<AuthService>(
  (ref) => AuthService(ref.watch(apiClientProvider)),
);

final profileServiceProvider = Provider<ProfileService>(
  (ref) => ProfileService(ref.watch(apiClientProvider)),
);

final vehicleServiceProvider = Provider<VehicleService>(
  (ref) => VehicleService(ref.watch(apiClientProvider)),
);

final servicesApiProvider = Provider<ServicesApi>(
  (ref) => ServicesApi(ref.watch(apiClientProvider)),
);

final bookingsApiProvider = Provider<BookingsApi>(
  (ref) => BookingsApi(ref.watch(apiClientProvider)),
);

final paymentsApiProvider = Provider<PaymentsApi>(
  (ref) => PaymentsApi(ref.watch(apiClientProvider)),
);

final locationsApiProvider = Provider<LocationsApi>(
  (ref) => LocationsApi(ref.watch(apiClientProvider)),
);

final notificationsApiProvider = Provider<NotificationsApi>(
  (ref) => NotificationsApi(ref.watch(apiClientProvider)),
);

final loyaltyApiProvider = Provider<LoyaltyApi>(
  (ref) => LoyaltyApi(ref.watch(apiClientProvider)),
);
