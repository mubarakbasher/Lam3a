class AppConstants {
  static const String appName = 'Lam3a';
  static const String appNameAr = 'لمعة';

  static const String tokenKey = 'auth_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';
  static const String tenantIdKey = 'tenant_id';

  static const Duration requestTimeout = Duration(seconds: 30);
  static const Duration tokenRefreshThreshold = Duration(minutes: 5);

  static const int paginationLimit = 20;
}
