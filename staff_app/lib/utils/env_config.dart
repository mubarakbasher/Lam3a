enum Environment { dev, staging, prod }

class EnvConfig {
  static Environment _current = Environment.dev;

  static Environment get current => _current;

  static void setEnvironment(Environment env) {
    _current = env;
  }

  static String get apiBaseUrl {
    switch (_current) {
      case Environment.dev:
        return 'http://localhost:3000/api';
      case Environment.staging:
        return 'https://staging-api.lam3a.com/api';
      case Environment.prod:
        return 'https://api.lam3a.com/api';
    }
  }

  static String get appName {
    switch (_current) {
      case Environment.dev:
        return 'Lam3a Staff Dev';
      case Environment.staging:
        return 'Lam3a Staff Staging';
      case Environment.prod:
        return 'Lam3a Staff';
    }
  }
}
