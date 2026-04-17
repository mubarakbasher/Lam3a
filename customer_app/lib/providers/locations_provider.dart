import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/location_model.dart';
import 'providers.dart';

final locationsProvider = FutureProvider<List<LocationModel>>((ref) async {
  return ref.watch(locationsApiProvider).getLocations();
});
