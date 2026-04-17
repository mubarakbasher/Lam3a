import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/loyalty_model.dart';
import 'providers.dart';

final customerLoyaltyProvider = FutureProvider<CustomerLoyalty>((ref) async {
  return ref.watch(loyaltyApiProvider).getMyLoyalty();
});

final loyaltyTransactionsProvider =
    FutureProvider.family<List<LoyaltyTransaction>, int>((ref, page) async {
  return ref.watch(loyaltyApiProvider).getTransactions(page: page);
});

final availableRewardsProvider =
    FutureProvider<List<AvailableReward>>((ref) async {
  return ref.watch(loyaltyApiProvider).getAvailableRewards();
});
