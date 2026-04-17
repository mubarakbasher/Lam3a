import '../models/vehicle_model.dart';
import 'api_client.dart';

class VehicleService {
  final ApiClient _api;

  VehicleService(this._api);

  Future<List<VehicleModel>> getVehicles() async {
    final response = await _api.get('/customers/vehicles');
    final list = response.data as List<dynamic>;
    return list
        .map((e) => VehicleModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<VehicleModel> addVehicle(VehicleModel vehicle) async {
    final response = await _api.post(
      '/customers/vehicles',
      data: vehicle.toJson(),
    );
    return VehicleModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<VehicleModel> updateVehicle(String id, VehicleModel vehicle) async {
    final response = await _api.put(
      '/customers/vehicles/$id',
      data: vehicle.toJson(),
    );
    return VehicleModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<void> deleteVehicle(String id) async {
    await _api.delete('/customers/vehicles/$id');
  }

  Future<void> setDefault(String id) async {
    await _api.patch('/customers/vehicles/$id/default');
  }
}
