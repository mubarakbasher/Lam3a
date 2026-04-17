import '../models/earnings_model.dart';
import 'api_client.dart';

class EarningsApi {
  final ApiClient _api;

  EarningsApi(this._api);

  Future<EarningsModel> getEarnings({String period = 'daily'}) async {
    final response = await _api.get('/staff/earnings', queryParameters: {
      'period': period,
    });
    return EarningsModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<List<TipModel>> getTips({int? limit}) async {
    final response = await _api.get('/staff/tips', queryParameters: {
      if (limit != null) 'limit': limit,
    });
    final list = response.data as List<dynamic>;
    return list
        .map((e) => TipModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
