import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/staff_model.dart';
import 'providers.dart';

enum AuthStatus { initial, authenticated, unauthenticated, loading }

class AuthState {
  final AuthStatus status;
  final StaffModel? user;
  final String? error;
  final bool hasSavedPin;

  const AuthState({
    this.status = AuthStatus.initial,
    this.user,
    this.error,
    this.hasSavedPin = false,
  });

  AuthState copyWith({
    AuthStatus? status,
    StaffModel? user,
    String? error,
    bool? hasSavedPin,
  }) {
    return AuthState(
      status: status ?? this.status,
      user: user ?? this.user,
      error: error,
      hasSavedPin: hasSavedPin ?? this.hasSavedPin,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final Ref _ref;

  AuthNotifier(this._ref) : super(const AuthState()) {
    checkAuth();
  }

  Future<void> checkAuth() async {
    state = state.copyWith(status: AuthStatus.loading);
    try {
      final authService = _ref.read(authServiceProvider);
      final hasSavedPin = await authService.hasSavedPin();
      final user = await authService.getCurrentUser();
      if (user != null) {
        state = AuthState(
          status: AuthStatus.authenticated,
          user: user,
          hasSavedPin: hasSavedPin,
        );
      } else {
        state = AuthState(
          status: AuthStatus.unauthenticated,
          hasSavedPin: hasSavedPin,
        );
      }
    } catch (_) {
      state = const AuthState(status: AuthStatus.unauthenticated);
    }
  }

  Future<void> login({
    required String email,
    required String password,
  }) async {
    state = state.copyWith(status: AuthStatus.loading, error: null);
    try {
      final user = await _ref.read(authServiceProvider).login(
            email: email,
            password: password,
          );
      state = AuthState(status: AuthStatus.authenticated, user: user);
    } catch (e) {
      state = AuthState(
        status: AuthStatus.unauthenticated,
        error: 'Invalid email or password',
      );
    }
  }

  Future<void> pinLogin({required String pin}) async {
    state = state.copyWith(status: AuthStatus.loading, error: null);
    try {
      final user = await _ref.read(authServiceProvider).pinLogin(pin: pin);
      state = AuthState(
        status: AuthStatus.authenticated,
        user: user,
        hasSavedPin: true,
      );
    } catch (e) {
      state = AuthState(
        status: AuthStatus.unauthenticated,
        error: 'Invalid PIN',
        hasSavedPin: true,
      );
    }
  }

  Future<void> setPin(String pin) async {
    await _ref.read(authServiceProvider).setPin(pin);
    state = state.copyWith(hasSavedPin: true);
  }

  Future<void> logout() async {
    await _ref.read(authServiceProvider).logout();
    state = AuthState(
      status: AuthStatus.unauthenticated,
      hasSavedPin: state.hasSavedPin,
    );
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>(
  (ref) => AuthNotifier(ref),
);
