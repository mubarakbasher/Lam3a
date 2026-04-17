class AppConstants {
  static const String appName = 'Lam3a Staff';
  static const String appNameAr = 'لمعة - الموظفين';

  static const String tokenKey = 'auth_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';
  static const String tenantIdKey = 'tenant_id';
  static const String pinKey = 'staff_pin';
  static const String lastUserEmailKey = 'last_user_email';

  static const Duration requestTimeout = Duration(seconds: 30);
  static const Duration tokenRefreshThreshold = Duration(minutes: 5);

  static const int paginationLimit = 20;
  static const int pinLength = 4;
}
