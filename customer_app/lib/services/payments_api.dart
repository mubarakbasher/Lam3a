import '../models/payment_model.dart';
import 'api_client.dart';

class PaymentsApi {
  final ApiClient _api;

  PaymentsApi(this._api);

  Future<Map<String, dynamic>> initiatePayment({
    required String bookingId,
    required String method,
    required double amount,
  }) async {
    final response = await _api.post('/payments', data: {
      'bookingId': bookingId,
      'method': method,
      'amount': amount,
    });
    return response.data as Map<String, dynamic>;
  }

  Future<PaymentModel> getPaymentStatus(String paymentId) async {
    final response = await _api.get('/payments/$paymentId');
    return PaymentModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<List<PaymentModel>> getPaymentHistory({
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get('/payments/history', queryParameters: {
      'page': page,
      'limit': limit,
    });
    final list = (response.data as Map<String, dynamic>)['data'] as List<dynamic>;
    return list
        .map((e) => PaymentModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<PaymentMethodModel>> getSavedMethods() async {
    final response = await _api.get('/payments/methods');
    final list = response.data as List<dynamic>;
    return list
        .map((e) => PaymentMethodModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<PaymentMethodModel> savePaymentMethod(
      Map<String, dynamic> data) async {
    final response = await _api.post('/payments/methods', data: data);
    return PaymentMethodModel.fromJson(
        response.data as Map<String, dynamic>);
  }

  Future<void> deletePaymentMethod(String id) async {
    await _api.delete('/payments/methods/$id');
  }
}
