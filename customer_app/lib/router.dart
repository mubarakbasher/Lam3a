import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'providers/auth_provider.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/register_screen.dart';
import 'screens/auth/phone_login_screen.dart';
import 'screens/home/home_screen.dart';
import 'screens/profile/profile_screen.dart';
import 'screens/vehicles/vehicles_screen.dart';
import 'screens/vehicles/vehicle_form_screen.dart';
import 'screens/services/services_screen.dart';
import 'screens/services/service_detail_screen.dart';
import 'screens/booking/booking_flow_screen.dart';
import 'screens/booking/booking_confirmation_screen.dart';
import 'screens/bookings/bookings_history_screen.dart';
import 'screens/bookings/booking_detail_screen.dart';
import 'screens/payment/payment_screen.dart';
import 'screens/payment/payment_history_screen.dart';
import 'screens/notifications/notifications_screen.dart';
import 'screens/loyalty/loyalty_screen.dart';
import 'screens/loyalty/loyalty_history_screen.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authProvider);

  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      final isAuth = authState.status == AuthStatus.authenticated;
      final isAuthRoute = state.matchedLocation == '/login' ||
          state.matchedLocation == '/register' ||
          state.matchedLocation == '/login/phone';

      if (authState.status == AuthStatus.initial ||
          authState.status == AuthStatus.loading) {
        return null;
      }

      if (!isAuth && !isAuthRoute) return '/login';
      if (isAuth && isAuthRoute) return '/';
      return null;
    },
    routes: [
      GoRoute(path: '/', builder: (_, __) => const HomeScreen()),
      GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
      GoRoute(path: '/register', builder: (_, __) => const RegisterScreen()),
      GoRoute(
          path: '/login/phone',
          builder: (_, __) => const PhoneLoginScreen()),
      GoRoute(path: '/profile', builder: (_, __) => const ProfileScreen()),
      GoRoute(path: '/vehicles', builder: (_, __) => const VehiclesScreen()),
      GoRoute(
          path: '/vehicles/add',
          builder: (_, __) => const VehicleFormScreen()),
      GoRoute(
        path: '/vehicles/edit/:id',
        builder: (_, state) =>
            VehicleFormScreen(vehicleId: state.pathParameters['id']),
      ),
      GoRoute(path: '/services', builder: (_, __) => const ServicesScreen()),
      GoRoute(
        path: '/services/:id',
        builder: (_, state) =>
            ServiceDetailScreen(serviceId: state.pathParameters['id']!),
      ),
      GoRoute(
        path: '/book',
        builder: (_, state) => BookingFlowScreen(
          preselectedServiceId: state.uri.queryParameters['serviceId'],
        ),
      ),
      GoRoute(
        path: '/booking-confirmed/:id',
        builder: (_, state) =>
            BookingConfirmationScreen(bookingId: state.pathParameters['id']!),
      ),
      GoRoute(
          path: '/bookings',
          builder: (_, __) => const BookingsHistoryScreen()),
      GoRoute(
        path: '/bookings/:id',
        builder: (_, state) =>
            BookingDetailScreen(bookingId: state.pathParameters['id']!),
      ),
      GoRoute(
        path: '/pay',
        builder: (_, state) {
          final params = state.uri.queryParameters;
          return PaymentScreen(
            bookingId: params['bookingId'] ?? '',
            amount: double.tryParse(params['amount'] ?? '0') ?? 0,
          );
        },
      ),
      GoRoute(
          path: '/payment-history',
          builder: (_, __) => const PaymentHistoryScreen()),
      GoRoute(
          path: '/notifications',
          builder: (_, __) => const NotificationsScreen()),
      GoRoute(
          path: '/loyalty',
          builder: (_, __) => const LoyaltyScreen()),
      GoRoute(
          path: '/loyalty/history',
          builder: (_, __) => const LoyaltyHistoryScreen()),
    ],
    errorBuilder: (_, __) => const Scaffold(
      body: Center(child: Text('Page not found')),
    ),
  );
});
