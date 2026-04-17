import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../models/user_model.dart';
import '../utils/constants.dart';
import 'api_client.dart';

class AuthService {
  final ApiClient _api;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  AuthService(this._api);

  Future<UserModel> login({
    required String email,
    required String password,
  }) async {
    final response = await _api.post('/auth/login', data: {
      'email': email,
      'password': password,
    });
    final data = response.data as Map<String, dynamic>;
    await _storeTokens(data);
    return UserModel.fromJson(data['user'] as Map<String, dynamic>);
  }

  Future<UserModel> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
    String? phone,
  }) async {
    final response = await _api.post('/auth/register', data: {
      'email': email,
      'password': password,
      'firstName': firstName,
      'lastName': lastName,
      if (phone != null) 'phone': phone,
      'role': 'customer',
    });
    final data = response.data as Map<String, dynamic>;
    await _storeTokens(data);
    return UserModel.fromJson(data['user'] as Map<String, dynamic>);
  }

  Future<void> sendOtp({required String phone}) async {
    await _api.post('/auth/otp/send', data: {'phone': phone});
  }

  Future<UserModel> verifyOtp({
    required String phone,
    required String code,
  }) async {
    final response = await _api.post('/auth/otp/verify', data: {
      'phone': phone,
      'code': code,
    });
    final data = response.data as Map<String, dynamic>;
    await _storeTokens(data);
    return UserModel.fromJson(data['user'] as Map<String, dynamic>);
  }

  Future<UserModel?> getCurrentUser() async {
    final token = await _storage.read(key: AppConstants.tokenKey);
    if (token == null) return null;
    try {
      final response = await _api.get('/auth/me');
      return UserModel.fromJson(response.data as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  Future<void> logout() async {
    try {
      await _api.post('/auth/logout');
    } catch (_) {}
    await _storage.deleteAll();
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
  }
}
