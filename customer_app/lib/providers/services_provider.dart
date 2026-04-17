import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/service_model.dart';
import 'providers.dart';

final servicesProvider =
    FutureProvider.family<List<ServiceModel>, String?>((ref, locationId) async {
  return ref.watch(servicesApiProvider).getServices(locationId: locationId);
});

final serviceDetailProvider =
    FutureProvider.family<ServiceModel, String>((ref, serviceId) async {
  return ref.watch(servicesApiProvider).getService(serviceId);
});
