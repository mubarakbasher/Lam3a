import '../models/booking_model.dart';
import 'api_client.dart';

class BookingsApi {
  final ApiClient _api;

  BookingsApi(this._api);

  Future<List<BookingModel>> getBookings({
    String? status,
    int page = 1,
    int limit = 20,
  }) async {
    final response = await _api.get('/bookings', queryParameters: {
      'page': page,
      'limit': limit,
      if (status != null) 'status': status,
    });
    final list = (response.data as Map<String, dynamic>)['data'] as List<dynamic>;
    return list
        .map((e) => BookingModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<BookingModel> getBooking(String id) async {
    final response = await _api.get('/bookings/$id');
    return BookingModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<BookingModel> createBooking(BookingModel booking) async {
    final response = await _api.post(
      '/bookings',
      data: booking.toCreateJson(),
    );
    return BookingModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<BookingModel> reschedule(
    String id, {
    required String date,
    required String timeSlot,
  }) async {
    final response = await _api.patch('/bookings/$id/reschedule', data: {
      'date': date,
      'timeSlot': timeSlot,
    });
    return BookingModel.fromJson(response.data as Map<String, dynamic>);
  }

  Future<void> cancelBooking(String id, {String? reason}) async {
    await _api.patch('/bookings/$id/cancel', data: {
      if (reason != null) 'reason': reason,
    });
  }

  Future<List<String>> getAvailableSlots({
    required String locationId,
    required String date,
    required String serviceId,
  }) async {
    final response = await _api.get('/bookings/availability', queryParameters: {
      'locationId': locationId,
      'date': date,
      'serviceId': serviceId,
    });
    final list = response.data as List<dynamic>;
    return list.map((e) => e as String).toList();
  }
}
