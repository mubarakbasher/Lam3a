import '../models/loyalty_model.dart';
import 'api_client.dart';

class LoyaltyApi {
  final ApiClient _api;

  LoyaltyApi(this._api);

  Future<CustomerLoyalty> getMyLoyalty() async {
    final response = await _api.get('/loyalty/my');
    return CustomerLoyalty.fromJson(response.data as Map<String, dynamic>);
  }

  Future<List<LoyaltyTransaction>> getTransactions({
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get('/loyalty/my/transactions', queryParameters: {
      'page': page,
      'limit': limit,
    });
    final data = response.data as Map<String, dynamic>;
    final list = data['data'] as List<dynamic>;
    return list
        .map((e) => LoyaltyTransaction.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<AvailableReward>> getAvailableRewards() async {
    final response = await _api.get('/loyalty/my/rewards');
    final list = response.data as List<dynamic>;
    return list
        .map((e) => AvailableReward.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
