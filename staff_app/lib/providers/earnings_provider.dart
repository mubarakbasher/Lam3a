import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/earnings_model.dart';
import 'providers.dart';

final earningsProvider =
    FutureProvider.family<EarningsModel, String>((ref, period) async {
  return ref.read(earningsApiProvider).getEarnings(period: period);
});

final tipsProvider = FutureProvider<List<TipModel>>((ref) async {
  return ref.read(earningsApiProvider).getTips(limit: 50);
});
