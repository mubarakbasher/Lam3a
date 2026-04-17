import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../models/staff_model.dart';
import '../utils/constants.dart';
import 'api_client.dart';

class AuthService {
  final ApiClient _api;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  AuthService(this._api);

  Future<StaffModel> login({
    required String email,
    required String password,
  }) async {
    final response = await _api.post('/auth/login', data: {
      'email': email,
      'password': password,
    });
    final data = response.data as Map<String, dynamic>;
    await _storeTokens(data);
    return StaffModel.fromJson(data['user'] as Map<String, dynamic>);
  }

  Future<StaffModel> pinLogin({required String pin}) async {
    final email = await _storage.read(key: AppConstants.lastUserEmailKey);
    if (email == null) throw Exception('No saved email for PIN login');

    final response = await _api.post('/auth/staff/pin-login', data: {
      'email': email,
      'pin': pin,
    });
    final data = response.data as Map<String, dynamic>;
    await _storeTokens(data);
    return StaffModel.fromJson(data['user'] as Map<String, dynamic>);
  }

  Future<void> setPin(String pin) async {
    await _api.post('/auth/staff/set-pin', data: {'pin': pin});
    await _storage.write(key: AppConstants.pinKey, value: pin);
  }

  Future<bool> hasSavedPin() async {
    final pin = await _storage.read(key: AppConstants.pinKey);
    final email = await _storage.read(key: AppConstants.lastUserEmailKey);
    return pin != null && email != null;
  }

  Future<StaffModel?> getCurrentUser() async {
    final token = await _storage.read(key: AppConstants.tokenKey);
    if (token == null) return null;
    try {
      final response = await _api.get('/auth/me');
      return StaffModel.fromJson(response.data as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  Future<void> logout() async {
    try {
      await _api.post('/auth/logout');
    } catch (_) {}
    await _storage.delete(key: AppConstants.tokenKey);
    await _storage.delete(key: AppConstants.refreshTokenKey);
  }

  Future<void> _storeTokens(Map<String, dynamic> data) async {
    await _storage.write(
      key: AppConstants.tokenKey,
      value: data['accessToken'] as String,
    );
    if (data['refreshToken'] != null) {
      await _storage.write(
        key: AppConstants.refreshTokenKey,
        value: data['refreshToken'] as String,
      );
    }
    // Save email for PIN login
    final user = data['user'] as Map<String, dynamic>?;
    if (user != null && user['email'] != null) {
      await _storage.write(
        key: AppConstants.lastUserEmailKey,
        value: user['email'] as String,
      );
    }
  }
}
