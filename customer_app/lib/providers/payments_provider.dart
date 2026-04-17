import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/payment_model.dart';
import 'providers.dart';

final paymentHistoryProvider =
    FutureProvider<List<PaymentModel>>((ref) async {
  return ref.watch(paymentsApiProvider).getPaymentHistory();
});

final savedPaymentMethodsProvider =
    FutureProvider<List<PaymentMethodModel>>((ref) async {
  return ref.watch(paymentsApiProvider).getSavedMethods();
});
