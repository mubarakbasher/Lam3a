import '../models/service_model.dart';
import 'api_client.dart';

class ServicesApi {
  final ApiClient _api;

  ServicesApi(this._api);

  Future<List<ServiceModel>> getServices({String? locationId}) async {
    final response = await _api.get('/services', queryParameters: {
      if (locationId != null) 'locationId': locationId,
    });
    final list = response.data as List<dynamic>;
    return list
        .map((e) => ServiceModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<ServiceModel> getService(String id) async {
    final response = await _api.get('/services/$id');
    return ServiceModel.fromJson(response.data as Map<String, dynamic>);
  }
}
