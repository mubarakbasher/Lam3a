import '../models/location_model.dart';
import 'api_client.dart';

class LocationsApi {
  final ApiClient _api;

  LocationsApi(this._api);

  Future<List<LocationModel>> getLocations() async {
    final response = await _api.get('/locations');
    final list = response.data as List<dynamic>;
    return list
        .map((e) => LocationModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<LocationModel> getLocation(String id) async {
    final response = await _api.get('/locations/$id');
    return LocationModel.fromJson(response.data as Map<String, dynamic>);
  }
}
