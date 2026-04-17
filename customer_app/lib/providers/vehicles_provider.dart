import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/vehicle_model.dart';
import 'providers.dart';

class VehiclesNotifier extends StateNotifier<AsyncValue<List<VehicleModel>>> {
  final Ref _ref;

  VehiclesNotifier(this._ref) : super(const AsyncValue.loading()) {
    loadVehicles();
  }

  Future<void> loadVehicles() async {
    state = const AsyncValue.loading();
    try {
      final vehicles = await _ref.read(vehicleServiceProvider).getVehicles();
      state = AsyncValue.data(vehicles);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> addVehicle(VehicleModel vehicle) async {
    try {
      final newVehicle =
          await _ref.read(vehicleServiceProvider).addVehicle(vehicle);
      state = AsyncValue.data([...state.value ?? [], newVehicle]);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> updateVehicle(String id, VehicleModel vehicle) async {
    try {
      final updated =
          await _ref.read(vehicleServiceProvider).updateVehicle(id, vehicle);
      final list = state.value ?? [];
      state = AsyncValue.data(
        list.map((v) => v.id == id ? updated : v).toList(),
      );
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> deleteVehicle(String id) async {
    try {
      await _ref.read(vehicleServiceProvider).deleteVehicle(id);
      final list = state.value ?? [];
      state = AsyncValue.data(list.where((v) => v.id != id).toList());
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }
}

final vehiclesProvider =
    StateNotifierProvider<VehiclesNotifier, AsyncValue<List<VehicleModel>>>(
  (ref) => VehiclesNotifier(ref),
);
